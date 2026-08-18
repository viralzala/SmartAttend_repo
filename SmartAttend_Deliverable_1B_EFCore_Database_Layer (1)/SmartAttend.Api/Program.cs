using System.Text;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Microsoft.EntityFrameworkCore;
using SmartAttend.Database.Data;
using SmartAttend.Database.Infrastructure;
using SmartAttend.Database.Constants;

var builder = WebApplication.CreateBuilder(args);

// Configuration
var configuration = builder.Configuration;
var services = builder.Services;

services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });
services.AddEndpointsApiExplorer();
services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "SmartAttend API", Version = "v1" });
    var jwtScheme = new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "JWT Authorization header using the Bearer scheme."
    };
    c.AddSecurityDefinition("Bearer", jwtScheme);
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        { jwtScheme, Array.Empty<string>() }
    });
});

// CORS
services.AddCors(options => options.AddDefaultPolicy(p =>
    p.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod()));

// JWT
var jwtKey = configuration.GetValue<string>("Jwt:Key") ?? "dev-secret-key-change-me";
var jwtIssuer = configuration.GetValue<string>("Jwt:Issuer") ?? "SmartAttend";
var key = Encoding.UTF8.GetBytes(jwtKey);
services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
}).AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false;
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = false,
        ValidateAudience = false,
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(key)
    };
});

// HttpContext accessor + tenant
services.AddHttpContextAccessor();
services.AddScoped<ITenantContext, SmartAttend.Database.Infrastructure.TenantContext>();
services.AddScoped<TenantSaveChangesInterceptor>();

// DbContext
var conn = configuration.GetConnectionString("SmartAttend") ?? configuration["ConnectionStrings:SmartAttend"] ?? "Host=localhost;Port=1992;Database=smartattend;Username=postgres;Password=2244;";
services.AddDbContext<SmartAttendDbContext>((sp, options) =>
{
    options.UseNpgsql(conn);
    var interceptor = sp.GetService<TenantSaveChangesInterceptor>();
    if (interceptor != null) options.AddInterceptors(interceptor);
});

// Application services (minimal)
services.AddScoped<Services.IAuthService, Services.AuthService>();
services.AddScoped<Services.IDashboardService, Services.DashboardService>();
services.AddScoped<Services.IEmployeeService, Services.EmployeeService>();
// Allow CORS from Vite dev server
services.AddCors(options => options.AddPolicy("vite", p => p.WithOrigins("http://localhost:5173").AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

app.UseSwagger();
app.UseSwaggerUI();

app.UseHttpsRedirection();
app.UseCors("vite");
app.UseAuthentication();
app.UseMiddleware<SmartAttend.Api.Middleware.TenantMiddleware>();
app.UseAuthorization();

app.MapControllers();

app.Run();

namespace Services
{
    using System.IdentityModel.Tokens.Jwt;
    using System.Security.Claims;
    using Microsoft.IdentityModel.Tokens;
    using SmartAttend.Database.Data;
    using SmartAttend.Database.Entities;
    using Microsoft.EntityFrameworkCore;

    public interface IAuthService
    {
        Task<(string token, object user)> LoginAsync(string username, string password);
    }

    public class AuthService : IAuthService
    {
        private readonly IConfiguration _config;
        private readonly IServiceProvider _serviceProvider;
        public AuthService(IConfiguration config, IServiceProvider serviceProvider)
        {
            _config = config;
            _serviceProvider = serviceProvider;
        }

        public async Task<(string token, object user)> LoginAsync(string username, string password)
        {
            var tenantId = Guid.Parse(_config["Demo:TenantId"] ?? Guid.Empty.ToString());
            try
            {
                using var scope = _serviceProvider.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<SmartAttend.Database.Data.SmartAttendDbContext>();
                var demoTenant = await db.Tenants.FirstOrDefaultAsync(t => t.TenantCode == "DEMO");
                if (demoTenant != null)
                {
                    tenantId = demoTenant.Id;
                }
            }
            catch
            {
                // ignore tenant lookup failures in demo mode
            }

            var demoUser = new { Id = Guid.NewGuid(), Username = username, Role = "Admin", TenantId = tenantId };
            var key = Encoding.UTF8.GetBytes(_config.GetValue<string>("Jwt:Key") ?? "dev-secret-key-change-me");
            var tokenHandler = new JwtSecurityTokenHandler();
            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[]
                {
                    new Claim(JwtRegisteredClaimNames.Sub, demoUser.Id.ToString()),
                    new Claim("username", demoUser.Username),
                    new Claim("role", demoUser.Role),
                    new Claim("tenant_id", demoUser.TenantId.ToString())
                }),
                Expires = DateTime.UtcNow.AddHours(8),
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };
            var token = tokenHandler.CreateToken(tokenDescriptor);
            var tokenString = tokenHandler.WriteToken(token);
            return (tokenString, (object)demoUser);
        }
    }

    public interface IDashboardService
    {
        Task<object> GetTodayAsync(Guid? tenantId);
    }

    public class DashboardService : IDashboardService
    {
        private readonly SmartAttendDbContext _db;
        public DashboardService(SmartAttendDbContext db) => _db = db;

        public async Task<object> GetTodayAsync(Guid? tenantId)
        {
            var employees = await _db.Employees.CountAsync();
            var devices = await _db.Devices.CountAsync();
            var todayStart = new DateTimeOffset(DateTime.UtcNow.Date, TimeSpan.Zero);
            var tomorrowStart = todayStart.AddDays(1);
            var attendanceEvents = await _db.AttendanceEvents.CountAsync(a => a.EventTimeUtc >= todayStart && a.EventTimeUtc < tomorrowStart);
            return new
            {
                employees,
                presentToday = attendanceEvents,
                absentToday = 0,
                lateToday = 0,
                attendanceEvents,
                devices,
                activeDevices = devices
            };
        }
    }

    public interface IEmployeeService
    {
        Task<(IEnumerable<EmployeeDto> items, int total)> GetPagedAsync(int page, int pageSize, string? search);
        Task<EmployeeDto?> GetByIdAsync(Guid id);
        Task<EmployeeDto> CreateAsync(CreateEmployeeInput input);
        Task<EmployeeDto?> UpdateAsync(Guid id, UpdateEmployeeInput input);
        Task DeleteAsync(Guid id);
        Task<EmployeeSummary> GetSummaryAsync();
    }

    public sealed class EmployeeSummary
    {
        public int Total { get; set; }
        public int Active { get; set; }
        public int Inactive { get; set; }
        public int NewThisMonth { get; set; }
    }

    public sealed class EmployeeDto
    {
        public Guid Id { get; set; }
        public Guid TenantId { get; set; }
        public string EmployeeCode { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string? MiddleName { get; set; }
        public string? LastName { get; set; }
        public string? DisplayName { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public DateOnly JoiningDate { get; set; }
        public EmploymentStatus Status { get; set; }
        public Guid? DepartmentId { get; set; }
        public Guid? DesignationId { get; set; }
        public Guid? BranchId { get; set; }
        public Guid? ManagerId { get; set; }
        public Guid? PayrollGroupId { get; set; }
        public string? DepartmentName { get; set; }
        public string? DesignationName { get; set; }
        public string? BranchName { get; set; }
        public string? ManagerName { get; set; }
    }

    public sealed class CreateEmployeeInput
    {
        public string EmployeeCode { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string? MiddleName { get; set; }
        public string? LastName { get; set; }
        public string? DisplayName { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public DateOnly JoiningDate { get; set; }
        public EmploymentStatus Status { get; set; } = EmploymentStatus.Active;
        public Guid? DepartmentId { get; set; }
        public Guid? DesignationId { get; set; }
        public Guid? BranchId { get; set; }
        public Guid? ManagerId { get; set; }
        public Guid? PayrollGroupId { get; set; }
    }

    public sealed class UpdateEmployeeInput
    {
        public string? EmployeeCode { get; set; }
        public string? FirstName { get; set; }
        public string? MiddleName { get; set; }
        public string? LastName { get; set; }
        public string? DisplayName { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public DateOnly? JoiningDate { get; set; }
        public EmploymentStatus? Status { get; set; }
        public Guid? DepartmentId { get; set; }
        public Guid? DesignationId { get; set; }
        public Guid? BranchId { get; set; }
        public Guid? ManagerId { get; set; }
        public Guid? PayrollGroupId { get; set; }
    }

    public class EmployeeService : IEmployeeService
    {
        private readonly SmartAttendDbContext _db;
        public EmployeeService(SmartAttendDbContext db) => _db = db;

        public async Task<(IEnumerable<EmployeeDto> items, int total)> GetPagedAsync(int page, int pageSize, string? search)
        {
            var q = _db.Employees.AsNoTracking();
            if (!string.IsNullOrWhiteSpace(search))
            {
                var s = search.Trim();
                q = q.Where(e => e.EmployeeCode.Contains(s) || e.FirstName.Contains(s) || (e.LastName != null && e.LastName.Contains(s)));
            }
            var total = await q.CountAsync();
            var items = await q.OrderBy(e => e.EmployeeCode).Skip((page-1)*pageSize).Take(pageSize)
                .Select(x => new EmployeeDto
                {
                    Id = x.Id,
                    TenantId = x.TenantId,
                    EmployeeCode = x.EmployeeCode,
                    FirstName = x.FirstName,
                    MiddleName = x.MiddleName,
                    LastName = x.LastName,
                    DisplayName = x.DisplayName,
                    Email = x.Email,
                    Phone = x.Phone,
                    JoiningDate = x.JoiningDate,
                    Status = x.Status,
                    DepartmentId = x.DepartmentId,
                    DesignationId = x.DesignationId,
                    BranchId = x.BranchId,
                    ManagerId = x.ManagerId,
                    PayrollGroupId = x.PayrollGroupId,
                    DepartmentName = x.Department != null ? x.Department.Name : null,
                    DesignationName = x.Designation != null ? x.Designation.Name : null,
                    BranchName = x.Branch != null ? x.Branch.Name : null,
                    ManagerName = x.Manager != null ? x.Manager.FirstName + " " + (x.Manager.LastName ?? string.Empty) : null
                })
                .ToListAsync();
            return (items, total);
        }

        public async Task<EmployeeDto?> GetByIdAsync(Guid id)
        {
            var e = await _db.Employees.AsNoTracking()
                .Where(x => x.Id == id)
                .Select(x => new EmployeeDto
                {
                    Id = x.Id,
                    TenantId = x.TenantId,
                    EmployeeCode = x.EmployeeCode,
                    FirstName = x.FirstName,
                    MiddleName = x.MiddleName,
                    LastName = x.LastName,
                    DisplayName = x.DisplayName,
                    Email = x.Email,
                    Phone = x.Phone,
                    JoiningDate = x.JoiningDate,
                    Status = x.Status,
                    DepartmentId = x.DepartmentId,
                    DesignationId = x.DesignationId,
                    BranchId = x.BranchId,
                    ManagerId = x.ManagerId,
                    PayrollGroupId = x.PayrollGroupId,
                    DepartmentName = x.Department != null ? x.Department.Name : null,
                    DesignationName = x.Designation != null ? x.Designation.Name : null,
                    BranchName = x.Branch != null ? x.Branch.Name : null,
                    ManagerName = x.Manager != null ? x.Manager.FirstName + " " + (x.Manager.LastName ?? string.Empty) : null
                })
                .FirstOrDefaultAsync();
            return e;
        }

        public async Task<EmployeeDto> CreateAsync(CreateEmployeeInput input)
        {
            if (string.IsNullOrWhiteSpace(input.EmployeeCode))
                throw new ArgumentException("EmployeeCode is required");

            var tenantId = _db.CurrentTenantId ?? Guid.Empty;
            var demoTenant = await _db.Tenants.FirstOrDefaultAsync(t => t.TenantCode == "DEMO");
            if (demoTenant == null)
            {
                demoTenant = new SmartAttend.Database.Entities.Tenant
                {
                    Id = tenantId,
                    TenantCode = "DEMO",
                    CompanyName = "Demo Organization",
                    Status = SmartAttend.Database.Constants.TenantStatus.Active
                };
                _db.Tenants.Add(demoTenant);
                await _db.SaveChangesAsync();
            }
            else
            {
                tenantId = demoTenant.Id;
            }

            var exists = await _db.Employees.AnyAsync(e => e.TenantId == tenantId && e.EmployeeCode == input.EmployeeCode);
            if (exists)
                throw new InvalidOperationException("EmployeeCode already exists");

            var entity = new SmartAttend.Database.Entities.Employee
            {
                Id = Guid.NewGuid(),
                TenantId = tenantId,
                EmployeeCode = input.EmployeeCode.Trim(),
                FirstName = input.FirstName.Trim(),
                MiddleName = input.MiddleName?.Trim(),
                LastName = input.LastName?.Trim(),
                DisplayName = input.DisplayName?.Trim(),
                Email = input.Email?.Trim(),
                Phone = input.Phone?.Trim(),
                JoiningDate = input.JoiningDate,
                Status = input.Status,
                DepartmentId = input.DepartmentId,
                DesignationId = input.DesignationId,
                BranchId = input.BranchId,
                ManagerId = input.ManagerId,
                PayrollGroupId = input.PayrollGroupId
            };

            _db.Employees.Add(entity);
            await _db.SaveChangesAsync();

            return await GetByIdAsync(entity.Id) ?? new EmployeeDto
            {
                Id = entity.Id,
                TenantId = entity.TenantId,
                EmployeeCode = entity.EmployeeCode,
                FirstName = entity.FirstName,
                MiddleName = entity.MiddleName,
                LastName = entity.LastName,
                DisplayName = entity.DisplayName,
                Email = entity.Email,
                Phone = entity.Phone,
                JoiningDate = entity.JoiningDate,
                Status = entity.Status,
                DepartmentId = entity.DepartmentId,
                DesignationId = entity.DesignationId,
                BranchId = entity.BranchId,
                ManagerId = entity.ManagerId,
                PayrollGroupId = entity.PayrollGroupId
            };
        }

        public async Task<EmployeeDto?> UpdateAsync(Guid id, UpdateEmployeeInput input)
        {
            var entity = await _db.Employees.FirstOrDefaultAsync(e => e.Id == id);
            if (entity == null) return null;

            if (!string.IsNullOrWhiteSpace(input.EmployeeCode) && input.EmployeeCode != entity.EmployeeCode)
            {
                var exists = await _db.Employees.AnyAsync(e => e.TenantId == entity.TenantId && e.EmployeeCode == input.EmployeeCode && e.Id != id);
                if (exists)
                    throw new InvalidOperationException("EmployeeCode already exists");
                entity.EmployeeCode = input.EmployeeCode.Trim();
            }

            if (!string.IsNullOrWhiteSpace(input.FirstName)) entity.FirstName = input.FirstName.Trim();
            entity.MiddleName = input.MiddleName?.Trim();
            entity.LastName = input.LastName?.Trim();
            entity.DisplayName = input.DisplayName?.Trim();
            entity.Email = input.Email?.Trim();
            entity.Phone = input.Phone?.Trim();
            if (input.JoiningDate.HasValue) entity.JoiningDate = input.JoiningDate.Value;
            if (input.Status.HasValue) entity.Status = input.Status.Value;
            if (input.DepartmentId.HasValue) entity.DepartmentId = input.DepartmentId;
            else entity.DepartmentId = null;
            if (input.DesignationId.HasValue) entity.DesignationId = input.DesignationId;
            else entity.DesignationId = null;
            if (input.BranchId.HasValue) entity.BranchId = input.BranchId;
            else entity.BranchId = null;
            if (input.ManagerId.HasValue) entity.ManagerId = input.ManagerId;
            else entity.ManagerId = null;
            if (input.PayrollGroupId.HasValue) entity.PayrollGroupId = input.PayrollGroupId;
            else entity.PayrollGroupId = null;

            await _db.SaveChangesAsync();
            return await GetByIdAsync(entity.Id);
        }

        public async Task DeleteAsync(Guid id)
        {
            var entity = await _db.Employees.FirstOrDefaultAsync(e => e.Id == id);
            if (entity == null) return;
            _db.Employees.Remove(entity);
            await _db.SaveChangesAsync();
        }

        public async Task<EmployeeSummary> GetSummaryAsync()
        {
            var total = await _db.Employees.CountAsync();
            var active = await _db.Employees.CountAsync(e => e.Status == EmploymentStatus.Active);
            var inactive = await _db.Employees.CountAsync(e => e.Status == EmploymentStatus.Inactive);
            var now = DateOnly.FromDateTime(DateTime.UtcNow);
            var monthStart = new DateOnly(now.Year, now.Month, 1);
            var newThisMonth = await _db.Employees.CountAsync(e => e.JoiningDate >= monthStart);
            return new EmployeeSummary { Total = total, Active = active, Inactive = inactive, NewThisMonth = newThisMonth };
        }
    }
}


