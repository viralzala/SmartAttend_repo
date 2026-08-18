import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import Layout from './components/Layout'
import DashboardPage from './pages/DashboardPage'
import EmployeesPage from './pages/EmployeesPage'
import EmployeeDetailPage from './pages/EmployeeDetailPage'
import AttendancePage from './pages/AttendancePage'
import DevicesPage from './pages/DevicesPage'
import OrganizationPage from './pages/OrganizationPage'
import PayrollPage from './pages/PayrollPage'
import SettingsPage from './pages/SettingsPage'
import LeavePage from './pages/LeavePage'
import PayrollRunsPage from './pages/PayrollRunsPage'
import ReportsPage from './pages/ReportsPage'
import UsersPage from './pages/UsersPage'
import RolesPage from './pages/RolesPage'
import LocationsPage from './pages/LocationsPage'
import BiometricPage from './pages/BiometricPage'
import DepartmentsPage from './pages/DepartmentsPage'
import DesignationsPage from './pages/DesignationsPage'
import LeaveTypesPage from './pages/LeaveTypesPage'
import { isAuthenticated } from './api/auth'

function Protected({ children }: { children: React.ReactNode }) {
  return isAuthenticated() ? <>{children}</> : <Navigate to="/login" replace />
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <Protected>
            <Layout />
          </Protected>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="employees" element={<EmployeesPage />} />
        <Route path="employees/:id" element={<EmployeeDetailPage />} />
        <Route path="employees/:id/edit" element={<EmployeesPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="devices" element={<DevicesPage />} />
        <Route path="organization" element={<OrganizationPage />} />
        <Route path="payroll" element={<PayrollPage />} />
        <Route path="payroll/runs" element={<PayrollRunsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="leave" element={<LeavePage />} />
        <Route path="leave-types" element={<LeaveTypesPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="roles" element={<RolesPage />} />
        <Route path="locations" element={<LocationsPage />} />
        <Route path="biometric" element={<BiometricPage />} />
        <Route path="departments" element={<DepartmentsPage />} />
        <Route path="designations" element={<DesignationsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default App
