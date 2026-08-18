-- Safe RLS provisioning script for tenant-owned tables
-- This script enables row-level security and creates policies using the session variable app.current_tenant.
-- Run as a privileged user to create policies, but ensure application DB role does NOT have BYPASSRLS.

DO $$
BEGIN
  -- Example for organization.employees
  IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'employees' AND n.nspname = 'organization') THEN
    EXECUTE 'ALTER TABLE organization.employees ENABLE ROW LEVEL SECURITY';

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='organization' AND tablename='employees' AND policyname='tenant_select') THEN
      EXECUTE $$
        CREATE POLICY tenant_select ON organization.employees
          FOR SELECT
          USING (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='organization' AND tablename='employees' AND policyname='tenant_insert') THEN
      EXECUTE $$
        CREATE POLICY tenant_insert ON organization.employees
          FOR INSERT
          WITH CHECK (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='organization' AND tablename='employees' AND policyname='tenant_update') THEN
      EXECUTE $$
        CREATE POLICY tenant_update ON organization.employees
          FOR UPDATE
          USING (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''))
          WITH CHECK (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='organization' AND tablename='employees' AND policyname='tenant_delete') THEN
      EXECUTE $$
        CREATE POLICY tenant_delete ON organization.employees
          FOR DELETE
          USING (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
  END IF;

  -- Repeat the above pattern for other tenant-owned tables. Add additional blocks below.
  -- organization.branches
  IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'branches' AND n.nspname = 'organization') THEN
    EXECUTE 'ALTER TABLE organization.branches ENABLE ROW LEVEL SECURITY';
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='organization' AND tablename='branches' AND policyname='tenant_select') THEN
      EXECUTE $$
        CREATE POLICY tenant_select ON organization.branches
          FOR SELECT
          USING (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='organization' AND tablename='branches' AND policyname='tenant_insert') THEN
      EXECUTE $$
        CREATE POLICY tenant_insert ON organization.branches
          FOR INSERT
          WITH CHECK (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='organization' AND tablename='branches' AND policyname='tenant_update') THEN
      EXECUTE $$
        CREATE POLICY tenant_update ON organization.branches
          FOR UPDATE
          USING (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''))
          WITH CHECK (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
  END IF;

  -- device.devices
  IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'devices' AND n.nspname = 'device') THEN
    EXECUTE 'ALTER TABLE device.devices ENABLE ROW LEVEL SECURITY';
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='device' AND tablename='devices' AND policyname='tenant_select') THEN
      EXECUTE $$
        CREATE POLICY tenant_select ON device.devices
          FOR SELECT
          USING (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='device' AND tablename='devices' AND policyname='tenant_insert') THEN
      EXECUTE $$
        CREATE POLICY tenant_insert ON device.devices
          FOR INSERT
          WITH CHECK (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='device' AND tablename='devices' AND policyname='tenant_update') THEN
      EXECUTE $$
        CREATE POLICY tenant_update ON device.devices
          FOR UPDATE
          USING (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''))
          WITH CHECK (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
  END IF;

  -- biometric.liveness_sessions
  IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'liveness_sessions' AND n.nspname = 'biometric') THEN
    EXECUTE 'ALTER TABLE biometric.liveness_sessions ENABLE ROW LEVEL SECURITY';
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='biometric' AND tablename='liveness_sessions' AND policyname='tenant_select') THEN
      EXECUTE $$
        CREATE POLICY tenant_select ON biometric.liveness_sessions
          FOR SELECT
          USING (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='biometric' AND tablename='liveness_sessions' AND policyname='tenant_insert') THEN
      EXECUTE $$
        CREATE POLICY tenant_insert ON biometric.liveness_sessions
          FOR INSERT
          WITH CHECK (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='biometric' AND tablename='liveness_sessions' AND policyname='tenant_update') THEN
      EXECUTE $$
        CREATE POLICY tenant_update ON biometric.liveness_sessions
          FOR UPDATE
          USING (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''))
          WITH CHECK (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
  END IF;

  -- biometric.biometric_profiles
  IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'biometric_profiles' AND n.nspname = 'biometric') THEN
    EXECUTE 'ALTER TABLE biometric.biometric_profiles ENABLE ROW LEVEL SECURITY';
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='biometric' AND tablename='biometric_profiles' AND policyname='tenant_select') THEN
      EXECUTE $$
        CREATE POLICY tenant_select ON biometric.biometric_profiles
          FOR SELECT
          USING (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='biometric' AND tablename='biometric_profiles' AND policyname='tenant_insert') THEN
      EXECUTE $$
        CREATE POLICY tenant_insert ON biometric.biometric_profiles
          FOR INSERT
          WITH CHECK (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
  END IF;

  -- attendance.attendance_events
  IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'attendance_events' AND n.nspname = 'attendance') THEN
    EXECUTE 'ALTER TABLE attendance.attendance_events ENABLE ROW LEVEL SECURITY';
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='attendance' AND tablename='attendance_events' AND policyname='tenant_select') THEN
      EXECUTE $$
        CREATE POLICY tenant_select ON attendance.attendance_events
          FOR SELECT
          USING (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='attendance' AND tablename='attendance_events' AND policyname='tenant_insert') THEN
      EXECUTE $$
        CREATE POLICY tenant_insert ON attendance.attendance_events
          FOR INSERT
          WITH CHECK (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='attendance' AND tablename='attendance_events' AND policyname='tenant_update') THEN
      EXECUTE $$
        CREATE POLICY tenant_update ON attendance.attendance_events
          FOR UPDATE
          USING (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''))
          WITH CHECK (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
  END IF;

  -- attendance.daily_attendances
  IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'daily_attendances' AND n.nspname = 'attendance') THEN
    EXECUTE 'ALTER TABLE attendance.daily_attendances ENABLE ROW LEVEL SECURITY';
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='attendance' AND tablename='daily_attendances' AND policyname='tenant_select') THEN
      EXECUTE $$
        CREATE POLICY tenant_select ON attendance.daily_attendances
          FOR SELECT
          USING (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='attendance' AND tablename='daily_attendances' AND policyname='tenant_insert') THEN
      EXECUTE $$
        CREATE POLICY tenant_insert ON attendance.daily_attendances
          FOR INSERT
          WITH CHECK (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
  END IF;

  -- payroll.payroll_groups
  IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'payroll_groups' AND n.nspname = 'payroll') THEN
    EXECUTE 'ALTER TABLE payroll.payroll_groups ENABLE ROW LEVEL SECURITY';
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='payroll' AND tablename='payroll_groups' AND policyname='tenant_select') THEN
      EXECUTE $$
        CREATE POLICY tenant_select ON payroll.payroll_groups
          FOR SELECT
          USING (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='payroll' AND tablename='payroll_groups' AND policyname='tenant_insert') THEN
      EXECUTE $$
        CREATE POLICY tenant_insert ON payroll.payroll_groups
          FOR INSERT
          WITH CHECK (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
  END IF;

  -- payroll.salary_components
  IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'salary_components' AND n.nspname = 'payroll') THEN
    EXECUTE 'ALTER TABLE payroll.salary_components ENABLE ROW LEVEL SECURITY';
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='payroll' AND tablename='salary_components' AND policyname='tenant_select') THEN
      EXECUTE $$
        CREATE POLICY tenant_select ON payroll.salary_components
          FOR SELECT
          USING (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='payroll' AND tablename='salary_components' AND policyname='tenant_insert') THEN
      EXECUTE $$
        CREATE POLICY tenant_insert ON payroll.salary_components
          FOR INSERT
          WITH CHECK (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
  END IF;

  -- payroll.salary_structures
  IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'salary_structures' AND n.nspname = 'payroll') THEN
    EXECUTE 'ALTER TABLE payroll.salary_structures ENABLE ROW LEVEL SECURITY';
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='payroll' AND tablename='salary_structures' AND policyname='tenant_select') THEN
      EXECUTE $$
        CREATE POLICY tenant_select ON payroll.salary_structures
          FOR SELECT
          USING (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='payroll' AND tablename='salary_structures' AND policyname='tenant_insert') THEN
      EXECUTE $$
        CREATE POLICY tenant_insert ON payroll.salary_structures
          FOR INSERT
          WITH CHECK (current_setting(''app.current_tenant'', true) IS NOT NULL AND tenant_id::text = current_setting(''app.current_tenant''));
      $$;
    END IF;
  END IF;

EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'RLS provisioning encountered an error: %', SQLERRM;
END$$;

-- NOTES:
-- 1. The application must set the session parameter `app.current_tenant` to the tenant GUID (text) on each DB connection, e.g.:
--      SET app.current_tenant = '00000000-0000-0000-0000-000000000000';
--    The provided C# `TenantConnectionInterceptor` sets this on connection open.
-- 2. The script is safe to run multiple times; it checks existing policies before creating them.
-- 3. You must run analogous blocks for each tenant-owned table (employees, branches, attendance.attendance_events, attendance.daily_attendances, device.devices, etc.).
-- 4. Do NOT grant BYPASSRLS to the application DB role. Use a privileged role only for provisioning.
