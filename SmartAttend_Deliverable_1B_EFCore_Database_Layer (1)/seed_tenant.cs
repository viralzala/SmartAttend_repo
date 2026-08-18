using System;
using Microsoft.EntityFrameworkCore;
using SmartAttend.Database.Data;
using SmartAttend.Database.Entities;
using SmartAttend.Database.Constants;

var options = new DbContextOptionsBuilder<SmartAttendDbContext>()
    .UseNpgsql("Host=localhost;Port=1992;Database=smartattend;Username=postgres;Password=2244;")
    .Options;

using var db = new SmartAttendDbContext(options);
var tenantId = Guid.Parse("00000000-0000-0000-0000-000000000000");

if (!db.Tenants.Any(t => t.Id == tenantId))
{
    db.Tenants.Add(new Tenant
    {
        Id = tenantId,
        TenantCode = "DEMO",
        CompanyName = "Demo Company",
        LegalName = "Demo Company Pvt Ltd",
        DisplayName = "Demo Organization",
        Email = "demo@smartattend.com",
        Phone = "+1234567890",
        CountryCode = "IN",
        CurrencyCode = "INR",
        TimeZone = "Asia/Kolkata",
        Status = TenantStatus.Active
    });
    db.SaveChanges();
    Console.WriteLine("Tenant created successfully.");
}
else
{
    Console.WriteLine("Tenant already exists.");
}
