using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartAttend.Database.Migrations
{
    /// <inheritdoc />
    public partial class AddTenantAwareForeignKeys : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_departments_departments_ParentDepartmentId",
                schema: "organization",
                table: "departments");

            migrationBuilder.DropForeignKey(
                name: "FK_employees_branches_BranchId",
                schema: "organization",
                table: "employees");

            migrationBuilder.DropForeignKey(
                name: "FK_employees_departments_DepartmentId",
                schema: "organization",
                table: "employees");

            migrationBuilder.DropForeignKey(
                name: "FK_employees_designations_DesignationId",
                schema: "organization",
                table: "employees");

            migrationBuilder.DropForeignKey(
                name: "FK_employees_employees_ManagerId",
                schema: "organization",
                table: "employees");

            migrationBuilder.DropIndex(
                name: "IX_payroll_runs_tenant_id_Id",
                schema: "payroll",
                table: "payroll_runs");

            migrationBuilder.DropIndex(
                name: "IX_payroll_groups_tenant_id_Id",
                schema: "payroll",
                table: "payroll_groups");

            migrationBuilder.DropIndex(
                name: "IX_payroll_entries_tenant_id_Id",
                schema: "payroll",
                table: "payroll_entries");

            migrationBuilder.DropIndex(
                name: "IX_locations_tenant_id_Id",
                schema: "attendance",
                table: "locations");

            migrationBuilder.DropIndex(
                name: "IX_liveness_sessions_tenant_id_Id",
                schema: "biometric",
                table: "liveness_sessions");

            migrationBuilder.DropIndex(
                name: "IX_geofences_tenant_id_Id",
                schema: "attendance",
                table: "geofences");

            migrationBuilder.DropIndex(
                name: "IX_employees_BranchId",
                schema: "organization",
                table: "employees");

            migrationBuilder.DropIndex(
                name: "IX_employees_DepartmentId",
                schema: "organization",
                table: "employees");

            migrationBuilder.DropIndex(
                name: "IX_employees_DesignationId",
                schema: "organization",
                table: "employees");

            migrationBuilder.DropIndex(
                name: "IX_employees_ManagerId",
                schema: "organization",
                table: "employees");

            migrationBuilder.DropIndex(
                name: "IX_employees_tenant_id_Id",
                schema: "organization",
                table: "employees");

            migrationBuilder.DropIndex(
                name: "IX_employee_salary_structures_tenant_id_Id",
                schema: "payroll",
                table: "employee_salary_structures");

            migrationBuilder.DropIndex(
                name: "IX_devices_tenant_id_Id",
                schema: "device",
                table: "devices");

            migrationBuilder.DropIndex(
                name: "IX_designations_tenant_id_Id",
                schema: "organization",
                table: "designations");

            migrationBuilder.DropIndex(
                name: "IX_departments_ParentDepartmentId",
                schema: "organization",
                table: "departments");

            migrationBuilder.DropIndex(
                name: "IX_departments_tenant_id_Id",
                schema: "organization",
                table: "departments");

            migrationBuilder.DropIndex(
                name: "IX_branches_tenant_id_Id",
                schema: "organization",
                table: "branches");

            migrationBuilder.AddUniqueConstraint(
                name: "AK_salary_structures_tenant_id_Id",
                schema: "payroll",
                table: "salary_structures",
                columns: new[] { "tenant_id", "Id" });

            migrationBuilder.AddUniqueConstraint(
                name: "AK_payroll_runs_tenant_id_Id",
                schema: "payroll",
                table: "payroll_runs",
                columns: new[] { "tenant_id", "Id" });

            migrationBuilder.AddUniqueConstraint(
                name: "AK_payroll_groups_tenant_id_Id",
                schema: "payroll",
                table: "payroll_groups",
                columns: new[] { "tenant_id", "Id" });

            migrationBuilder.AddUniqueConstraint(
                name: "AK_payroll_entries_tenant_id_Id",
                schema: "payroll",
                table: "payroll_entries",
                columns: new[] { "tenant_id", "Id" });

            migrationBuilder.AddUniqueConstraint(
                name: "AK_locations_tenant_id_Id",
                schema: "attendance",
                table: "locations",
                columns: new[] { "tenant_id", "Id" });

            migrationBuilder.AddUniqueConstraint(
                name: "AK_liveness_sessions_tenant_id_Id",
                schema: "biometric",
                table: "liveness_sessions",
                columns: new[] { "tenant_id", "Id" });

            migrationBuilder.AddUniqueConstraint(
                name: "AK_geofences_tenant_id_Id",
                schema: "attendance",
                table: "geofences",
                columns: new[] { "tenant_id", "Id" });

            migrationBuilder.AddUniqueConstraint(
                name: "AK_employees_tenant_id_Id",
                schema: "organization",
                table: "employees",
                columns: new[] { "tenant_id", "Id" });

            migrationBuilder.AddUniqueConstraint(
                name: "AK_employee_salary_structures_tenant_id_Id",
                schema: "payroll",
                table: "employee_salary_structures",
                columns: new[] { "tenant_id", "Id" });

            migrationBuilder.AddUniqueConstraint(
                name: "AK_devices_tenant_id_Id",
                schema: "device",
                table: "devices",
                columns: new[] { "tenant_id", "Id" });

            migrationBuilder.AddUniqueConstraint(
                name: "AK_designations_tenant_id_Id",
                schema: "organization",
                table: "designations",
                columns: new[] { "tenant_id", "Id" });

            migrationBuilder.AddUniqueConstraint(
                name: "AK_departments_tenant_id_Id",
                schema: "organization",
                table: "departments",
                columns: new[] { "tenant_id", "Id" });

            migrationBuilder.AddUniqueConstraint(
                name: "AK_daily_attendances_tenant_id_Id",
                schema: "attendance",
                table: "daily_attendances",
                columns: new[] { "tenant_id", "Id" });

            migrationBuilder.AddUniqueConstraint(
                name: "AK_branches_tenant_id_Id",
                schema: "organization",
                table: "branches",
                columns: new[] { "tenant_id", "Id" });

            migrationBuilder.CreateIndex(
                name: "IX_payroll_entries_tenant_id_EmployeeId",
                schema: "payroll",
                table: "payroll_entries",
                columns: new[] { "tenant_id", "EmployeeId" });

            migrationBuilder.CreateIndex(
                name: "IX_payroll_entries_tenant_id_PayrollRunId",
                schema: "payroll",
                table: "payroll_entries",
                columns: new[] { "tenant_id", "PayrollRunId" });

            migrationBuilder.CreateIndex(
                name: "IX_locations_tenant_id_BranchId",
                schema: "attendance",
                table: "locations",
                columns: new[] { "tenant_id", "BranchId" });

            migrationBuilder.CreateIndex(
                name: "IX_liveness_sessions_tenant_id_DeviceId",
                schema: "biometric",
                table: "liveness_sessions",
                columns: new[] { "tenant_id", "DeviceId" });

            migrationBuilder.CreateIndex(
                name: "IX_liveness_sessions_tenant_id_EmployeeId",
                schema: "biometric",
                table: "liveness_sessions",
                columns: new[] { "tenant_id", "EmployeeId" });

            migrationBuilder.CreateIndex(
                name: "IX_geofences_tenant_id_LocationId",
                schema: "attendance",
                table: "geofences",
                columns: new[] { "tenant_id", "LocationId" });

            migrationBuilder.CreateIndex(
                name: "IX_employees_tenant_id_BranchId",
                schema: "organization",
                table: "employees",
                columns: new[] { "tenant_id", "BranchId" });

            migrationBuilder.CreateIndex(
                name: "IX_employees_tenant_id_DepartmentId",
                schema: "organization",
                table: "employees",
                columns: new[] { "tenant_id", "DepartmentId" });

            migrationBuilder.CreateIndex(
                name: "IX_employees_tenant_id_DesignationId",
                schema: "organization",
                table: "employees",
                columns: new[] { "tenant_id", "DesignationId" });

            migrationBuilder.CreateIndex(
                name: "IX_employees_tenant_id_ManagerId",
                schema: "organization",
                table: "employees",
                columns: new[] { "tenant_id", "ManagerId" });

            migrationBuilder.CreateIndex(
                name: "IX_employee_salary_structures_tenant_id_EmployeeId",
                schema: "payroll",
                table: "employee_salary_structures",
                columns: new[] { "tenant_id", "EmployeeId" });

            migrationBuilder.CreateIndex(
                name: "IX_employee_salary_structures_tenant_id_SalaryStructureId",
                schema: "payroll",
                table: "employee_salary_structures",
                columns: new[] { "tenant_id", "SalaryStructureId" });

            migrationBuilder.CreateIndex(
                name: "IX_departments_tenant_id_ParentDepartmentId",
                schema: "organization",
                table: "departments",
                columns: new[] { "tenant_id", "ParentDepartmentId" });

            migrationBuilder.CreateIndex(
                name: "IX_biometric_profiles_tenant_id_EmployeeId",
                schema: "biometric",
                table: "biometric_profiles",
                columns: new[] { "tenant_id", "EmployeeId" });

            migrationBuilder.CreateIndex(
                name: "IX_attendance_events_tenant_id_DeviceId",
                schema: "attendance",
                table: "attendance_events",
                columns: new[] { "tenant_id", "DeviceId" });

            migrationBuilder.CreateIndex(
                name: "IX_attendance_events_tenant_id_GeofenceId",
                schema: "attendance",
                table: "attendance_events",
                columns: new[] { "tenant_id", "GeofenceId" });

            migrationBuilder.CreateIndex(
                name: "IX_attendance_events_tenant_id_LivenessSessionId",
                schema: "attendance",
                table: "attendance_events",
                columns: new[] { "tenant_id", "LivenessSessionId" });

            migrationBuilder.CreateIndex(
                name: "IX_attendance_events_tenant_id_LocationId",
                schema: "attendance",
                table: "attendance_events",
                columns: new[] { "tenant_id", "LocationId" });

            migrationBuilder.AddForeignKey(
                name: "FK_attendance_events_devices_tenant_id_DeviceId",
                schema: "attendance",
                table: "attendance_events",
                columns: new[] { "tenant_id", "DeviceId" },
                principalSchema: "device",
                principalTable: "devices",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_attendance_events_employees_tenant_id_EmployeeId",
                schema: "attendance",
                table: "attendance_events",
                columns: new[] { "tenant_id", "EmployeeId" },
                principalSchema: "organization",
                principalTable: "employees",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_attendance_events_geofences_tenant_id_GeofenceId",
                schema: "attendance",
                table: "attendance_events",
                columns: new[] { "tenant_id", "GeofenceId" },
                principalSchema: "attendance",
                principalTable: "geofences",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_attendance_events_liveness_sessions_tenant_id_LivenessSessi~",
                schema: "attendance",
                table: "attendance_events",
                columns: new[] { "tenant_id", "LivenessSessionId" },
                principalSchema: "biometric",
                principalTable: "liveness_sessions",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_attendance_events_locations_tenant_id_LocationId",
                schema: "attendance",
                table: "attendance_events",
                columns: new[] { "tenant_id", "LocationId" },
                principalSchema: "attendance",
                principalTable: "locations",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_biometric_profiles_employees_tenant_id_EmployeeId",
                schema: "biometric",
                table: "biometric_profiles",
                columns: new[] { "tenant_id", "EmployeeId" },
                principalSchema: "organization",
                principalTable: "employees",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_daily_attendances_employees_tenant_id_EmployeeId",
                schema: "attendance",
                table: "daily_attendances",
                columns: new[] { "tenant_id", "EmployeeId" },
                principalSchema: "organization",
                principalTable: "employees",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_departments_departments_tenant_id_ParentDepartmentId",
                schema: "organization",
                table: "departments",
                columns: new[] { "tenant_id", "ParentDepartmentId" },
                principalSchema: "organization",
                principalTable: "departments",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_employee_salary_structures_employees_tenant_id_EmployeeId",
                schema: "payroll",
                table: "employee_salary_structures",
                columns: new[] { "tenant_id", "EmployeeId" },
                principalSchema: "organization",
                principalTable: "employees",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_employee_salary_structures_salary_structures_tenant_id_Sala~",
                schema: "payroll",
                table: "employee_salary_structures",
                columns: new[] { "tenant_id", "SalaryStructureId" },
                principalSchema: "payroll",
                principalTable: "salary_structures",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_employees_branches_tenant_id_BranchId",
                schema: "organization",
                table: "employees",
                columns: new[] { "tenant_id", "BranchId" },
                principalSchema: "organization",
                principalTable: "branches",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_employees_departments_tenant_id_DepartmentId",
                schema: "organization",
                table: "employees",
                columns: new[] { "tenant_id", "DepartmentId" },
                principalSchema: "organization",
                principalTable: "departments",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_employees_designations_tenant_id_DesignationId",
                schema: "organization",
                table: "employees",
                columns: new[] { "tenant_id", "DesignationId" },
                principalSchema: "organization",
                principalTable: "designations",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_employees_employees_tenant_id_ManagerId",
                schema: "organization",
                table: "employees",
                columns: new[] { "tenant_id", "ManagerId" },
                principalSchema: "organization",
                principalTable: "employees",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_geofences_locations_tenant_id_LocationId",
                schema: "attendance",
                table: "geofences",
                columns: new[] { "tenant_id", "LocationId" },
                principalSchema: "attendance",
                principalTable: "locations",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_liveness_sessions_devices_tenant_id_DeviceId",
                schema: "biometric",
                table: "liveness_sessions",
                columns: new[] { "tenant_id", "DeviceId" },
                principalSchema: "device",
                principalTable: "devices",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_liveness_sessions_employees_tenant_id_EmployeeId",
                schema: "biometric",
                table: "liveness_sessions",
                columns: new[] { "tenant_id", "EmployeeId" },
                principalSchema: "organization",
                principalTable: "employees",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_locations_branches_tenant_id_BranchId",
                schema: "attendance",
                table: "locations",
                columns: new[] { "tenant_id", "BranchId" },
                principalSchema: "organization",
                principalTable: "branches",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_payroll_entries_employees_tenant_id_EmployeeId",
                schema: "payroll",
                table: "payroll_entries",
                columns: new[] { "tenant_id", "EmployeeId" },
                principalSchema: "organization",
                principalTable: "employees",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_payroll_entries_payroll_runs_tenant_id_PayrollRunId",
                schema: "payroll",
                table: "payroll_entries",
                columns: new[] { "tenant_id", "PayrollRunId" },
                principalSchema: "payroll",
                principalTable: "payroll_runs",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_payroll_runs_payroll_groups_tenant_id_PayrollGroupId",
                schema: "payroll",
                table: "payroll_runs",
                columns: new[] { "tenant_id", "PayrollGroupId" },
                principalSchema: "payroll",
                principalTable: "payroll_groups",
                principalColumns: new[] { "tenant_id", "Id" },
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_attendance_events_devices_tenant_id_DeviceId",
                schema: "attendance",
                table: "attendance_events");

            migrationBuilder.DropForeignKey(
                name: "FK_attendance_events_employees_tenant_id_EmployeeId",
                schema: "attendance",
                table: "attendance_events");

            migrationBuilder.DropForeignKey(
                name: "FK_attendance_events_geofences_tenant_id_GeofenceId",
                schema: "attendance",
                table: "attendance_events");

            migrationBuilder.DropForeignKey(
                name: "FK_attendance_events_liveness_sessions_tenant_id_LivenessSessi~",
                schema: "attendance",
                table: "attendance_events");

            migrationBuilder.DropForeignKey(
                name: "FK_attendance_events_locations_tenant_id_LocationId",
                schema: "attendance",
                table: "attendance_events");

            migrationBuilder.DropForeignKey(
                name: "FK_biometric_profiles_employees_tenant_id_EmployeeId",
                schema: "biometric",
                table: "biometric_profiles");

            migrationBuilder.DropForeignKey(
                name: "FK_daily_attendances_employees_tenant_id_EmployeeId",
                schema: "attendance",
                table: "daily_attendances");

            migrationBuilder.DropForeignKey(
                name: "FK_departments_departments_tenant_id_ParentDepartmentId",
                schema: "organization",
                table: "departments");

            migrationBuilder.DropForeignKey(
                name: "FK_employee_salary_structures_employees_tenant_id_EmployeeId",
                schema: "payroll",
                table: "employee_salary_structures");

            migrationBuilder.DropForeignKey(
                name: "FK_employee_salary_structures_salary_structures_tenant_id_Sala~",
                schema: "payroll",
                table: "employee_salary_structures");

            migrationBuilder.DropForeignKey(
                name: "FK_employees_branches_tenant_id_BranchId",
                schema: "organization",
                table: "employees");

            migrationBuilder.DropForeignKey(
                name: "FK_employees_departments_tenant_id_DepartmentId",
                schema: "organization",
                table: "employees");

            migrationBuilder.DropForeignKey(
                name: "FK_employees_designations_tenant_id_DesignationId",
                schema: "organization",
                table: "employees");

            migrationBuilder.DropForeignKey(
                name: "FK_employees_employees_tenant_id_ManagerId",
                schema: "organization",
                table: "employees");

            migrationBuilder.DropForeignKey(
                name: "FK_geofences_locations_tenant_id_LocationId",
                schema: "attendance",
                table: "geofences");

            migrationBuilder.DropForeignKey(
                name: "FK_liveness_sessions_devices_tenant_id_DeviceId",
                schema: "biometric",
                table: "liveness_sessions");

            migrationBuilder.DropForeignKey(
                name: "FK_liveness_sessions_employees_tenant_id_EmployeeId",
                schema: "biometric",
                table: "liveness_sessions");

            migrationBuilder.DropForeignKey(
                name: "FK_locations_branches_tenant_id_BranchId",
                schema: "attendance",
                table: "locations");

            migrationBuilder.DropForeignKey(
                name: "FK_payroll_entries_employees_tenant_id_EmployeeId",
                schema: "payroll",
                table: "payroll_entries");

            migrationBuilder.DropForeignKey(
                name: "FK_payroll_entries_payroll_runs_tenant_id_PayrollRunId",
                schema: "payroll",
                table: "payroll_entries");

            migrationBuilder.DropForeignKey(
                name: "FK_payroll_runs_payroll_groups_tenant_id_PayrollGroupId",
                schema: "payroll",
                table: "payroll_runs");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_salary_structures_tenant_id_Id",
                schema: "payroll",
                table: "salary_structures");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_payroll_runs_tenant_id_Id",
                schema: "payroll",
                table: "payroll_runs");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_payroll_groups_tenant_id_Id",
                schema: "payroll",
                table: "payroll_groups");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_payroll_entries_tenant_id_Id",
                schema: "payroll",
                table: "payroll_entries");

            migrationBuilder.DropIndex(
                name: "IX_payroll_entries_tenant_id_EmployeeId",
                schema: "payroll",
                table: "payroll_entries");

            migrationBuilder.DropIndex(
                name: "IX_payroll_entries_tenant_id_PayrollRunId",
                schema: "payroll",
                table: "payroll_entries");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_locations_tenant_id_Id",
                schema: "attendance",
                table: "locations");

            migrationBuilder.DropIndex(
                name: "IX_locations_tenant_id_BranchId",
                schema: "attendance",
                table: "locations");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_liveness_sessions_tenant_id_Id",
                schema: "biometric",
                table: "liveness_sessions");

            migrationBuilder.DropIndex(
                name: "IX_liveness_sessions_tenant_id_DeviceId",
                schema: "biometric",
                table: "liveness_sessions");

            migrationBuilder.DropIndex(
                name: "IX_liveness_sessions_tenant_id_EmployeeId",
                schema: "biometric",
                table: "liveness_sessions");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_geofences_tenant_id_Id",
                schema: "attendance",
                table: "geofences");

            migrationBuilder.DropIndex(
                name: "IX_geofences_tenant_id_LocationId",
                schema: "attendance",
                table: "geofences");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_employees_tenant_id_Id",
                schema: "organization",
                table: "employees");

            migrationBuilder.DropIndex(
                name: "IX_employees_tenant_id_BranchId",
                schema: "organization",
                table: "employees");

            migrationBuilder.DropIndex(
                name: "IX_employees_tenant_id_DepartmentId",
                schema: "organization",
                table: "employees");

            migrationBuilder.DropIndex(
                name: "IX_employees_tenant_id_DesignationId",
                schema: "organization",
                table: "employees");

            migrationBuilder.DropIndex(
                name: "IX_employees_tenant_id_ManagerId",
                schema: "organization",
                table: "employees");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_employee_salary_structures_tenant_id_Id",
                schema: "payroll",
                table: "employee_salary_structures");

            migrationBuilder.DropIndex(
                name: "IX_employee_salary_structures_tenant_id_EmployeeId",
                schema: "payroll",
                table: "employee_salary_structures");

            migrationBuilder.DropIndex(
                name: "IX_employee_salary_structures_tenant_id_SalaryStructureId",
                schema: "payroll",
                table: "employee_salary_structures");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_devices_tenant_id_Id",
                schema: "device",
                table: "devices");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_designations_tenant_id_Id",
                schema: "organization",
                table: "designations");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_departments_tenant_id_Id",
                schema: "organization",
                table: "departments");

            migrationBuilder.DropIndex(
                name: "IX_departments_tenant_id_ParentDepartmentId",
                schema: "organization",
                table: "departments");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_daily_attendances_tenant_id_Id",
                schema: "attendance",
                table: "daily_attendances");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_branches_tenant_id_Id",
                schema: "organization",
                table: "branches");

            migrationBuilder.DropIndex(
                name: "IX_biometric_profiles_tenant_id_EmployeeId",
                schema: "biometric",
                table: "biometric_profiles");

            migrationBuilder.DropIndex(
                name: "IX_attendance_events_tenant_id_DeviceId",
                schema: "attendance",
                table: "attendance_events");

            migrationBuilder.DropIndex(
                name: "IX_attendance_events_tenant_id_GeofenceId",
                schema: "attendance",
                table: "attendance_events");

            migrationBuilder.DropIndex(
                name: "IX_attendance_events_tenant_id_LivenessSessionId",
                schema: "attendance",
                table: "attendance_events");

            migrationBuilder.DropIndex(
                name: "IX_attendance_events_tenant_id_LocationId",
                schema: "attendance",
                table: "attendance_events");

            migrationBuilder.CreateIndex(
                name: "IX_payroll_runs_tenant_id_Id",
                schema: "payroll",
                table: "payroll_runs",
                columns: new[] { "tenant_id", "Id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_payroll_groups_tenant_id_Id",
                schema: "payroll",
                table: "payroll_groups",
                columns: new[] { "tenant_id", "Id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_payroll_entries_tenant_id_Id",
                schema: "payroll",
                table: "payroll_entries",
                columns: new[] { "tenant_id", "Id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_locations_tenant_id_Id",
                schema: "attendance",
                table: "locations",
                columns: new[] { "tenant_id", "Id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_liveness_sessions_tenant_id_Id",
                schema: "biometric",
                table: "liveness_sessions",
                columns: new[] { "tenant_id", "Id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_geofences_tenant_id_Id",
                schema: "attendance",
                table: "geofences",
                columns: new[] { "tenant_id", "Id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_employees_BranchId",
                schema: "organization",
                table: "employees",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_employees_DepartmentId",
                schema: "organization",
                table: "employees",
                column: "DepartmentId");

            migrationBuilder.CreateIndex(
                name: "IX_employees_DesignationId",
                schema: "organization",
                table: "employees",
                column: "DesignationId");

            migrationBuilder.CreateIndex(
                name: "IX_employees_ManagerId",
                schema: "organization",
                table: "employees",
                column: "ManagerId");

            migrationBuilder.CreateIndex(
                name: "IX_employees_tenant_id_Id",
                schema: "organization",
                table: "employees",
                columns: new[] { "tenant_id", "Id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_employee_salary_structures_tenant_id_Id",
                schema: "payroll",
                table: "employee_salary_structures",
                columns: new[] { "tenant_id", "Id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_devices_tenant_id_Id",
                schema: "device",
                table: "devices",
                columns: new[] { "tenant_id", "Id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_designations_tenant_id_Id",
                schema: "organization",
                table: "designations",
                columns: new[] { "tenant_id", "Id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_departments_ParentDepartmentId",
                schema: "organization",
                table: "departments",
                column: "ParentDepartmentId");

            migrationBuilder.CreateIndex(
                name: "IX_departments_tenant_id_Id",
                schema: "organization",
                table: "departments",
                columns: new[] { "tenant_id", "Id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_branches_tenant_id_Id",
                schema: "organization",
                table: "branches",
                columns: new[] { "tenant_id", "Id" },
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_departments_departments_ParentDepartmentId",
                schema: "organization",
                table: "departments",
                column: "ParentDepartmentId",
                principalSchema: "organization",
                principalTable: "departments",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_employees_branches_BranchId",
                schema: "organization",
                table: "employees",
                column: "BranchId",
                principalSchema: "organization",
                principalTable: "branches",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_employees_departments_DepartmentId",
                schema: "organization",
                table: "employees",
                column: "DepartmentId",
                principalSchema: "organization",
                principalTable: "departments",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_employees_designations_DesignationId",
                schema: "organization",
                table: "employees",
                column: "DesignationId",
                principalSchema: "organization",
                principalTable: "designations",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_employees_employees_ManagerId",
                schema: "organization",
                table: "employees",
                column: "ManagerId",
                principalSchema: "organization",
                principalTable: "employees",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }
    }
}
