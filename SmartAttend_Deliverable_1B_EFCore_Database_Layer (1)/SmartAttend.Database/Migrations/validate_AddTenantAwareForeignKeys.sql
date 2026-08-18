-- Validation script for AddTenantAwareForeignKeys (DO NOT EXECUTE)
-- Checks: missing referenced rows, cross-tenant references, nullable mismatch
-- For each check, rows (up to 50 samples) are returned for inspection.

-- Departments -> ParentDepartment
SELECT 'departments_missing_parent' as check, d.*
FROM organization.departments d
WHERE d."ParentDepartmentId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM organization.departments p WHERE p.tenant_id = d.tenant_id AND p."Id" = d."ParentDepartmentId")
LIMIT 50;

SELECT 'departments_cross_tenant_parent' as check, d.*
FROM organization.departments d
WHERE d."ParentDepartmentId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM organization.departments p WHERE p."Id" = d."ParentDepartmentId" AND p.tenant_id <> d.tenant_id)
LIMIT 50;

-- Employees -> Branch, Department, Designation, Manager
SELECT 'employees_missing_branch' as check, e.*
FROM organization.employees e
WHERE e."BranchId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM organization.branches b WHERE b.tenant_id = e.tenant_id AND b."Id" = e."BranchId")
LIMIT 50;

SELECT 'employees_cross_tenant_branch' as check, e.*
FROM organization.employees e
WHERE e."BranchId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM organization.branches b WHERE b."Id" = e."BranchId" AND b.tenant_id <> e.tenant_id)
LIMIT 50;

SELECT 'employees_missing_department' as check, e.*
FROM organization.employees e
WHERE e."DepartmentId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM organization.departments d WHERE d.tenant_id = e.tenant_id AND d."Id" = e."DepartmentId")
LIMIT 50;

SELECT 'employees_cross_tenant_department' as check, e.*
FROM organization.employees e
WHERE e."DepartmentId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM organization.departments d WHERE d."Id" = e."DepartmentId" AND d.tenant_id <> e.tenant_id)
LIMIT 50;

SELECT 'employees_missing_designation' as check, e.*
FROM organization.employees e
WHERE e."DesignationId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM organization.designations s WHERE s.tenant_id = e.tenant_id AND s."Id" = e."DesignationId")
LIMIT 50;

SELECT 'employees_cross_tenant_designation' as check, e.*
FROM organization.employees e
WHERE e."DesignationId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM organization.designations s WHERE s."Id" = e."DesignationId" AND s.tenant_id <> e.tenant_id)
LIMIT 50;

SELECT 'employees_missing_manager' as check, e.*
FROM organization.employees e
WHERE e."ManagerId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM organization.employees m WHERE m.tenant_id = e.tenant_id AND m."Id" = e."ManagerId")
LIMIT 50;

SELECT 'employees_cross_tenant_manager' as check, e.*
FROM organization.employees e
WHERE e."ManagerId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM organization.employees m WHERE m."Id" = e."ManagerId" AND m.tenant_id <> e.tenant_id)
LIMIT 50;

-- Biometric profiles -> Employee
SELECT 'biometric_missing_employee' as check, bp.*
FROM biometric.biometric_profiles bp
WHERE bp."EmployeeId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM organization.employees e WHERE e.tenant_id = bp.tenant_id AND e."Id" = bp."EmployeeId")
LIMIT 50;

SELECT 'biometric_cross_tenant_employee' as check, bp.*
FROM biometric.biometric_profiles bp
WHERE bp."EmployeeId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM organization.employees e WHERE e."Id" = bp."EmployeeId" AND e.tenant_id <> bp.tenant_id)
LIMIT 50;

-- Liveness sessions -> Employee, Device
SELECT 'liveness_missing_employee' as check, ls.*
FROM biometric.liveness_sessions ls
WHERE ls."EmployeeId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM organization.employees e WHERE e.tenant_id = ls.tenant_id AND e."Id" = ls."EmployeeId")
LIMIT 50;

SELECT 'liveness_cross_tenant_employee' as check, ls.*
FROM biometric.liveness_sessions ls
WHERE ls."EmployeeId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM organization.employees e WHERE e."Id" = ls."EmployeeId" AND e.tenant_id <> ls.tenant_id)
LIMIT 50;

SELECT 'liveness_missing_device' as check, ls.*
FROM biometric.liveness_sessions ls
WHERE ls."DeviceId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM device.devices d WHERE d.tenant_id = ls.tenant_id AND d."Id" = ls."DeviceId")
LIMIT 50;

SELECT 'liveness_cross_tenant_device' as check, ls.*
FROM biometric.liveness_sessions ls
WHERE ls."DeviceId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM device.devices d WHERE d."Id" = ls."DeviceId" AND d.tenant_id <> ls.tenant_id)
LIMIT 50;

-- Locations -> Branch
SELECT 'locations_missing_branch' as check, l.*
FROM attendance.locations l
WHERE l."BranchId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM organization.branches b WHERE b.tenant_id = l.tenant_id AND b."Id" = l."BranchId")
LIMIT 50;

SELECT 'locations_cross_tenant_branch' as check, l.*
FROM attendance.locations l
WHERE l."BranchId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM organization.branches b WHERE b."Id" = l."BranchId" AND b.tenant_id <> l.tenant_id)
LIMIT 50;

-- Geofences -> Location
SELECT 'geofences_missing_location' as check, g.*
FROM attendance.geofences g
WHERE g."LocationId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM attendance.locations l WHERE l.tenant_id = g.tenant_id AND l."Id" = g."LocationId")
LIMIT 50;

SELECT 'geofences_cross_tenant_location' as check, g.*
FROM attendance.geofences g
WHERE g."LocationId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM attendance.locations l WHERE l."Id" = g."LocationId" AND l.tenant_id <> g.tenant_id)
LIMIT 50;

-- Attendance events -> Employee, Device, Location, Geofence, LivenessSession
SELECT 'attendance_events_missing_employee' as check, ae.*
FROM attendance.attendance_events ae
WHERE ae."EmployeeId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM organization.employees e WHERE e.tenant_id = ae.tenant_id AND e."Id" = ae."EmployeeId")
LIMIT 50;

SELECT 'attendance_events_cross_tenant_employee' as check, ae.*
FROM attendance.attendance_events ae
WHERE ae."EmployeeId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM organization.employees e WHERE e."Id" = ae."EmployeeId" AND e.tenant_id <> ae.tenant_id)
LIMIT 50;

SELECT 'attendance_events_missing_device' as check, ae.*
FROM attendance.attendance_events ae
WHERE ae."DeviceId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM device.devices d WHERE d.tenant_id = ae.tenant_id AND d."Id" = ae."DeviceId")
LIMIT 50;

SELECT 'attendance_events_cross_tenant_device' as check, ae.*
FROM attendance.attendance_events ae
WHERE ae."DeviceId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM device.devices d WHERE d."Id" = ae."DeviceId" AND d.tenant_id <> ae.tenant_id)
LIMIT 50;

SELECT 'attendance_events_missing_location' as check, ae.*
FROM attendance.attendance_events ae
WHERE ae."LocationId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM attendance.locations l WHERE l.tenant_id = ae.tenant_id AND l."Id" = ae."LocationId")
LIMIT 50;

SELECT 'attendance_events_cross_tenant_location' as check, ae.*
FROM attendance.attendance_events ae
WHERE ae."LocationId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM attendance.locations l WHERE l."Id" = ae."LocationId" AND l.tenant_id <> ae.tenant_id)
LIMIT 50;

SELECT 'attendance_events_missing_geofence' as check, ae.*
FROM attendance.attendance_events ae
WHERE ae."GeofenceId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM attendance.geofences g WHERE g.tenant_id = ae.tenant_id AND g."Id" = ae."GeofenceId")
LIMIT 50;

SELECT 'attendance_events_cross_tenant_geofence' as check, ae.*
FROM attendance.attendance_events ae
WHERE ae."GeofenceId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM attendance.geofences g WHERE g."Id" = ae."GeofenceId" AND g.tenant_id <> ae.tenant_id)
LIMIT 50;

SELECT 'attendance_events_missing_liveness' as check, ae.*
FROM attendance.attendance_events ae
WHERE ae."LivenessSessionId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM biometric.liveness_sessions ls WHERE ls.tenant_id = ae.tenant_id AND ls."Id" = ae."LivenessSessionId")
LIMIT 50;

SELECT 'attendance_events_cross_tenant_liveness' as check, ae.*
FROM attendance.attendance_events ae
WHERE ae."LivenessSessionId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM biometric.liveness_sessions ls WHERE ls."Id" = ae."LivenessSessionId" AND ls.tenant_id <> ae.tenant_id)
LIMIT 50;

-- Daily attendances -> Employee
SELECT 'daily_attendances_missing_employee' as check, da.*
FROM attendance.daily_attendances da
WHERE da."EmployeeId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM organization.employees e WHERE e.tenant_id = da.tenant_id AND e."Id" = da."EmployeeId")
LIMIT 50;

SELECT 'daily_attendances_cross_tenant_employee' as check, da.*
FROM attendance.daily_attendances da
WHERE da."EmployeeId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM organization.employees e WHERE e."Id" = da."EmployeeId" AND e.tenant_id <> da.tenant_id)
LIMIT 50;

-- Employee salary structures -> Employee, SalaryStructure
SELECT 'employee_salary_structures_missing_employee' as check, ess.*
FROM payroll.employee_salary_structures ess
WHERE ess."EmployeeId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM organization.employees e WHERE e.tenant_id = ess.tenant_id AND e."Id" = ess."EmployeeId")
LIMIT 50;

SELECT 'employee_salary_structures_cross_tenant_employee' as check, ess.*
FROM payroll.employee_salary_structures ess
WHERE ess."EmployeeId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM organization.employees e WHERE e."Id" = ess."EmployeeId" AND e.tenant_id <> ess.tenant_id)
LIMIT 50;

SELECT 'employee_salary_structures_missing_salarystructure' as check, ess.*
FROM payroll.employee_salary_structures ess
WHERE ess."SalaryStructureId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM payroll.salary_structures s WHERE s.tenant_id = ess.tenant_id AND s."Id" = ess."SalaryStructureId")
LIMIT 50;

SELECT 'employee_salary_structures_cross_tenant_salarystructure' as check, ess.*
FROM payroll.employee_salary_structures ess
WHERE ess."SalaryStructureId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM payroll.salary_structures s WHERE s."Id" = ess."SalaryStructureId" AND s.tenant_id <> ess.tenant_id)
LIMIT 50;

-- Payroll runs -> PayrollGroup
SELECT 'payroll_runs_missing_group' as check, pr.*
FROM payroll.payroll_runs pr
WHERE pr."PayrollGroupId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM payroll.payroll_groups pg WHERE pg.tenant_id = pr.tenant_id AND pg."Id" = pr."PayrollGroupId")
LIMIT 50;

SELECT 'payroll_runs_cross_tenant_group' as check, pr.*
FROM payroll.payroll_runs pr
WHERE pr."PayrollGroupId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM payroll.payroll_groups pg WHERE pg."Id" = pr."PayrollGroupId" AND pg.tenant_id <> pr.tenant_id)
LIMIT 50;

-- Payroll entries -> PayrollRun, Employee
SELECT 'payroll_entries_missing_run' as check, pe.*
FROM payroll.payroll_entries pe
WHERE pe."PayrollRunId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM payroll.payroll_runs pr WHERE pr.tenant_id = pe.tenant_id AND pr."Id" = pe."PayrollRunId")
LIMIT 50;

SELECT 'payroll_entries_cross_tenant_run' as check, pe.*
FROM payroll.payroll_entries pe
WHERE pe."PayrollRunId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM payroll.payroll_runs pr WHERE pr."Id" = pe."PayrollRunId" AND pr.tenant_id <> pe.tenant_id)
LIMIT 50;

SELECT 'payroll_entries_missing_employee' as check, pe.*
FROM payroll.payroll_entries pe
WHERE pe."EmployeeId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM organization.employees e WHERE e.tenant_id = pe.tenant_id AND e."Id" = pe."EmployeeId")
LIMIT 50;

SELECT 'payroll_entries_cross_tenant_employee' as check, pe.*
FROM payroll.payroll_entries pe
WHERE pe."EmployeeId" IS NOT NULL
  AND EXISTS (SELECT 1 FROM organization.employees e WHERE e."Id" = pe."EmployeeId" AND e.tenant_id <> pe.tenant_id)
LIMIT 50;

-- Summary counts (optional)
SELECT 'summary_orphan_count' as check, 
(
  (SELECT COUNT(*) FROM organization.departments d WHERE d."ParentDepartmentId" IS NOT NULL AND NOT EXISTS (SELECT 1 FROM organization.departments p WHERE p.tenant_id = d.tenant_id AND p."Id" = d."ParentDepartmentId"))
) as orphan_departments_parent;

-- End of script
