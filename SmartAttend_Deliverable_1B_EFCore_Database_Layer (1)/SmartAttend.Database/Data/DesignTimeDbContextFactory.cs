using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace SmartAttend.Database.Data;

public sealed class DesignTimeDbContextFactory : IDesignTimeDbContextFactory<SmartAttendDbContext>
{
    public SmartAttendDbContext CreateDbContext(string[] args)
    {
        var builder = new DbContextOptionsBuilder<SmartAttendDbContext>();
        // Prefer a full connection string via SMARTATTEND_CONNECTION.
        // If not provided, build from individual env vars and prefer SMARTATTEND_DB_PASSWORD or PGPASSWORD.
        var envCs = Environment.GetEnvironmentVariable("SMARTATTEND_CONNECTION");
        string cs;
        if (!string.IsNullOrWhiteSpace(envCs))
        {
            cs = envCs;
        }
        else
        {
            var host = Environment.GetEnvironmentVariable("SMARTATTEND_DB_HOST") ?? "localhost";
            var port = Environment.GetEnvironmentVariable("SMARTATTEND_DB_PORT") ?? "1992";
            var database = Environment.GetEnvironmentVariable("SMARTATTEND_DB_NAME") ?? "smartattend";
            var username = Environment.GetEnvironmentVariable("SMARTATTEND_DB_USER") ?? "postgres";
            var password = Environment.GetEnvironmentVariable("SMARTATTEND_DB_PASSWORD")
                           ?? Environment.GetEnvironmentVariable("PGPASSWORD");

            // Fallback to a common development password if nothing provided (convenience only).
            password ??= "2244";

            cs = $"Host={host};Port={port};Database={database};Username={username};Password={password}";
        }
        builder.UseNpgsql(cs, npgsql => npgsql.MigrationsHistoryTable("__EFMigrationsHistory", "system"));
        // Provide a simple design-time tenant context (no tenant) and no logger.
        var designTimeTenantContext = new DesignTimeTenantContext();
        return new SmartAttendDbContext(builder.Options, designTimeTenantContext, null);
    }

    private sealed class DesignTimeTenantContext : SmartAttend.Database.Infrastructure.ITenantContext
    {
        public Guid? TenantId => null;
        public bool IsSuperAdmin => false;
    }
}


