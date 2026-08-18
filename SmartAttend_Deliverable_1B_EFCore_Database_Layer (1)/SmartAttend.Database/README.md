# Deliverable 1B - SmartAttend ASP.NET Core EF Core Database Layer

Target: .NET 8 / EF Core 8 / PostgreSQL.

## Add to an ASP.NET Core API

Reference this project from the API and call:

services.AddSmartAttendDatabase(
    builder.Configuration.GetConnectionString("DefaultConnection")!);

Example appsettings:
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=1992;Database=smartattend;Username=postgres;Password=2244"
  }
}

## EF migration

From the solution directory:

dotnet tool install --global dotnet-ef --version 8.*
dotnet ef migrations add InitialCreate --project SmartAttend.Database --startup-project SmartAttend.Api
dotnet ef database update --project SmartAttend.Database --startup-project SmartAttend.Api

For the existing hand-authored SQL database, do NOT blindly run InitialCreate against the populated database. Use this EF layer as the application mapping and create a baseline migration after validating the model against the SQL package.

## Security architecture

ASP.NET Core Identity should own password hashing, lockout, MFA and authentication tokens. The database's security.application_users table is the application authorization/profile layer.

The TenantContext reads the tenant_id claim. Every tenant-owned write must use that tenant. For production, also enforce tenant isolation at PostgreSQL level with Row Level Security (RLS) in a later hardening migration.

## Biometric note

Do not store raw face images or face embeddings in Employee. The biometric module stores provider references/metadata. The actual biometric service should use an approved liveness + face verification SDK/provider and store minimal evidence subject to consent, retention and applicable privacy requirements.

## RLS and Multi-tenant notes

- This project implements a tenant-aware DbContext. Tenant identity is read from the `tenant_id` claim via `ITenantContext`.
- Global query filters are applied automatically to all entities that expose a `TenantId` property. For nullable `TenantId` columns (system/global objects), global records (NULL tenant_id) are preserved.
- SuperAdmin controlled bypass: a SuperAdmin may explicitly call `EnableTenantFilterBypass(reason)` on the `SmartAttendDbContext` instance to temporarily disable tenant read filters for that DbContext instance; this action is logged and intended to be used sparingly and audited.
- PostgreSQL Row-Level Security (RLS) support: a provisioning script skeleton is provided at `Scripts/enable_rls_for_tenant_tables.sql`. It creates policies using the session parameter `app.current_tenant` and enables RLS on target tables. The application must set `app.current_tenant` per connection; a `TenantConnectionInterceptor` is included which sets this variable on connection open.
- **Important**: RLS provisioning must be executed with a privileged role and the application DB role must NOT have BYPASSRLS.
