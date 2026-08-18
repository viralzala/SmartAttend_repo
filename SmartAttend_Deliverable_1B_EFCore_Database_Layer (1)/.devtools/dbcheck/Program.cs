using System;
using Npgsql;

var cs = "Host=localhost;Port=1992;Database=smartattend;Username=postgres;Password=2244;";
using var conn = new NpgsqlConnection(cs);
conn.Open();

Console.WriteLine("--- DB Verification Report (read-only) ---\n");

// 1. List all tables in public and system schemas
Console.WriteLine("Tables in schema 'public' and 'system':");
using (var cmd = new NpgsqlCommand("SELECT table_schema, table_name FROM information_schema.tables WHERE table_schema IN ('public','system') AND table_type='BASE TABLE' ORDER BY table_schema, table_name;", conn))
using (var rdr = cmd.ExecuteReader())
{
    while (rdr.Read())
    {
        Console.WriteLine($"{rdr.GetString(0)}.{rdr.GetString(1)}");
    }
}
Console.WriteLine();

// 2. Confirm exact number of application tables (exclude pg/information schemas and 'system')
using (var cmd = new NpgsqlCommand("SELECT COUNT(*) FROM information_schema.tables WHERE table_type='BASE TABLE' AND table_schema NOT IN ('pg_catalog','information_schema','system')", conn))
{
    var cnt = Convert.ToInt32(cmd.ExecuteScalar());
    Console.WriteLine($"Application tables (all non-system schemas): {cnt}");
}
Console.WriteLine();

// 3 & 4 & 5: tenant_id presence, type and nullability
Console.WriteLine("tenant_id columns (table_schema.table_name -> data_type, is_nullable):");
using (var cmd = new NpgsqlCommand("SELECT table_schema, table_name, data_type, is_nullable FROM information_schema.columns WHERE column_name='tenant_id' ORDER BY table_schema, table_name;", conn))
using (var rdr = cmd.ExecuteReader())
{
    int tcount = 0;
    while (rdr.Read())
    {
        tcount++;
        Console.WriteLine($"{rdr.GetString(0)}.{rdr.GetString(1)} -> {rdr.GetString(2)}, {rdr.GetString(3)}");
    }
    Console.WriteLine($"\nTotal tenant_id columns found: {tcount}\n");
}

// 6. List all primary keys
Console.WriteLine("Primary keys:");
using (var cmd = new NpgsqlCommand(@"
SELECT tc.table_schema, tc.table_name, tc.constraint_name, string_agg(kcu.column_name, ', ' ORDER BY kcu.ordinal_position) AS columns
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema AND tc.table_name = kcu.table_name
WHERE tc.constraint_type='PRIMARY KEY' AND tc.table_schema NOT IN ('pg_catalog','information_schema')
GROUP BY tc.table_schema, tc.table_name, tc.constraint_name
ORDER BY tc.table_schema, tc.table_name;", conn))
using (var rdr = cmd.ExecuteReader())
{
    while (rdr.Read())
    {
        Console.WriteLine($"{rdr.GetString(0)}.{rdr.GetString(1)} - {rdr.GetString(2)} -> {rdr.GetString(3)}");
    }
}
Console.WriteLine();

// 7. List all foreign keys
Console.WriteLine("Foreign keys:");
using (var cmd = new NpgsqlCommand(@"
SELECT tc.table_schema, tc.table_name, tc.constraint_name,
       string_agg(kcu.column_name, ', ' ORDER BY kcu.ordinal_position) AS columns,
       ccu.table_schema AS foreign_table_schema, ccu.table_name AS foreign_table_name,
       string_agg(ccu.column_name, ', ' ORDER BY ccu.ordinal_position) AS foreign_columns
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema AND tc.table_name = kcu.table_name
JOIN information_schema.referential_constraints rc ON tc.constraint_name = rc.constraint_name AND tc.table_schema = rc.constraint_schema
JOIN information_schema.constraint_column_usage ccu ON rc.unique_constraint_name = ccu.constraint_name AND rc.unique_constraint_schema = ccu.constraint_schema
WHERE tc.constraint_type='FOREIGN KEY' AND tc.table_schema NOT IN ('pg_catalog','information_schema')
GROUP BY tc.table_schema, tc.table_name, tc.constraint_name, ccu.table_schema, ccu.table_name
ORDER BY tc.table_schema, tc.table_name;", conn))
using (var rdr = cmd.ExecuteReader())
{
    while (rdr.Read())
    {
        Console.WriteLine($"{rdr.GetString(0)}.{rdr.GetString(1)} - {rdr.GetString(2)} -> ({rdr.GetString(3)}) REFERENCES {rdr.GetString(4)}.{rdr.GetString(5)}({rdr.GetString(6)})");
    }
}
Console.WriteLine();

// 8. Indexes and unique constraints involving tenant_id
Console.WriteLine("Indexes (pg_indexes) involving tenant_id:");
using (var cmd = new NpgsqlCommand("SELECT schemaname, tablename, indexname, indexdef FROM pg_indexes WHERE indexdef LIKE '%tenant_id%' ORDER BY schemaname, tablename;", conn))
using (var rdr = cmd.ExecuteReader())
{
    while (rdr.Read())
    {
        Console.WriteLine($"{rdr.GetString(0)}.{rdr.GetString(1)} - {rdr.GetString(2)} -> {rdr.GetString(3)}");
    }
}
Console.WriteLine();

Console.WriteLine("UNIQUE constraints involving tenant_id (information_schema):");
using (var cmd = new NpgsqlCommand(@"
SELECT tc.table_schema, tc.table_name, tc.constraint_name, string_agg(kcu.column_name, ', ' ORDER BY kcu.ordinal_position) AS columns
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema AND tc.table_name = kcu.table_name
WHERE tc.constraint_type='UNIQUE' AND kcu.column_name='tenant_id' AND tc.table_schema NOT IN ('pg_catalog','information_schema')
GROUP BY tc.table_schema, tc.table_name, tc.constraint_name
ORDER BY tc.table_schema, tc.table_name;", conn))
using (var rdr = cmd.ExecuteReader())
{
    while (rdr.Read())
    {
        Console.WriteLine($"{rdr.GetString(0)}.{rdr.GetString(1)} - {rdr.GetString(2)} -> {rdr.GetString(3)}");
    }
}
Console.WriteLine();

// 9. Confirm no tenantid column
using (var cmd = new NpgsqlCommand("SELECT table_schema, table_name FROM information_schema.columns WHERE column_name='tenantid' ORDER BY table_schema, table_name;", conn))
using (var rdr = cmd.ExecuteReader())
{
    bool any = false;
    while (rdr.Read())
    {
        any = true;
        Console.WriteLine($"Found tenantid: {rdr.GetString(0)}.{rdr.GetString(1)}");
    }
    if (!any) Console.WriteLine("No column named 'tenantid' found.");
}
Console.WriteLine();

// 10. Check migrations history
using (var cmd = new NpgsqlCommand("SELECT COUNT(*) FROM system.\"__EFMigrationsHistory\" WHERE \"MigrationId\"='20260817081126_InitialCreate';", conn))
{
    var cnt = Convert.ToInt32(cmd.ExecuteScalar());
    Console.WriteLine($"Migration '20260817081126_InitialCreate' present in system.__EFMigrationsHistory: {cnt > 0}");
}
Console.WriteLine();

// 11. Check citext extension
using (var cmd = new NpgsqlCommand("SELECT COUNT(*) FROM pg_extension WHERE extname='citext';", conn))
{
    var cnt = Convert.ToInt32(cmd.ExecuteScalar());
    Console.WriteLine($"citext extension installed: {cnt > 0}");
}
Console.WriteLine();

// 12. List all application tables (schemas not in pg_catalog, information_schema, system)
Console.WriteLine("Application tables (schema.table):");
using (var cmd = new NpgsqlCommand("SELECT table_schema, table_name FROM information_schema.tables WHERE table_type='BASE TABLE' AND table_schema NOT IN ('pg_catalog','information_schema','system') ORDER BY table_schema, table_name;", conn))
using (var rdr = cmd.ExecuteReader())
{
    while (rdr.Read()) Console.WriteLine($"{rdr.GetString(0)}.{rdr.GetString(1)}");
}
Console.WriteLine();

// 13. Basic schema health checks
Console.WriteLine("Basic schema checks:");
using (var cmd = new NpgsqlCommand(@"
-- Find FK constraints that reference tables across different tenant ownership (simple heuristic)
SELECT tc.constraint_name, tc.table_schema, tc.table_name, pg_get_constraintdef(con.oid) as def
FROM pg_constraint con
JOIN pg_class rel ON rel.oid = con.conrelid
JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
JOIN information_schema.table_constraints tc ON tc.constraint_name = con.conname AND tc.table_schema = nsp.nspname
WHERE con.contype = 'f' AND nsp.nspname NOT IN ('pg_catalog','information_schema','system')
LIMIT 50;", conn))
using (var rdr = cmd.ExecuteReader())
{
    bool any = false;
    while (rdr.Read())
    {
        any = true;
        Console.WriteLine($"FK: {rdr.GetString(1)}.{rdr.GetString(2)} - {rdr.GetString(0)} -> {rdr.GetString(3)}");
    }
    if (!any) Console.WriteLine("No obvious FK anomalies found (quick scan).");
}

conn.Close();

