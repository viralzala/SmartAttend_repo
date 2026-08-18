using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using SmartAttend.Database.Data;
using SmartAttend.Database.Infrastructure;

namespace SmartAttend.Database.Extensions;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddSmartAttendDatabase(
        this IServiceCollection services,
        string connectionString)
    {
        services.AddHttpContextAccessor();
        services.AddScoped<ITenantContext, TenantContext>();
        services.AddScoped<TenantConnectionInterceptor>();
        services.AddScoped<TenantSaveChangesInterceptor>();

        services.AddDbContext<SmartAttendDbContext>((sp, options) =>
        {
            options.UseNpgsql(connectionString, npgsql =>
                npgsql.MigrationsHistoryTable("__EFMigrationsHistory", "system"));
            options.EnableDetailedErrors();
            options.EnableSensitiveDataLogging(false);
            options.AddInterceptors(
                sp.GetRequiredService<TenantSaveChangesInterceptor>(),
                sp.GetRequiredService<TenantConnectionInterceptor>());
        });

        return services;
    }
}
