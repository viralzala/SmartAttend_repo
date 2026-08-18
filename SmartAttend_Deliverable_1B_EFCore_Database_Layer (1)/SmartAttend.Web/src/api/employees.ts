import api from './client'
import { getBranches } from './organization'

export type EmploymentStatus = 'Active' | 'Inactive' | 'Suspended' | 'Resigned' | 'Terminated' | 'Retired'

export interface EmployeeSummary {
  total: number
  active: number
  inactive: number
  newThisMonth: number
}

export interface EmployeeListItem {
  id: string
  employeeCode: string
  firstName: string
  middleName?: string
  lastName?: string
  displayName?: string
  email?: string
  phone?: string
  joiningDate: string
  status: EmploymentStatus
  departmentId?: string
  designationId?: string
  branchId?: string
  managerId?: string
  payrollGroupId?: string
  departmentName?: string
  designationName?: string
  branchName?: string
  managerName?: string
}

export interface EmployeeDetail extends EmployeeListItem {
  tenantId: string
}

export interface PagedResponse<T> {
  items: T[]
  page: number
  pageSize: number
  total: number
}

export interface CreateEmployeeInput {
  employeeCode: string
  firstName: string
  middleName?: string
  lastName?: string
  displayName?: string
  email?: string
  phone?: string
  joiningDate: string
  status: EmploymentStatus
  departmentId?: string
  designationId?: string
  branchId?: string
  managerId?: string
  payrollGroupId?: string
}

export interface UpdateEmployeeInput {
  employeeCode?: string
  firstName?: string
  middleName?: string
  lastName?: string
  displayName?: string
  email?: string
  phone?: string
  joiningDate?: string
  status?: EmploymentStatus
  departmentId?: string
  designationId?: string
  branchId?: string
  managerId?: string
  payrollGroupId?: string
}

export function getEmployees(page = 1, pageSize = 20, search = ''): Promise<PagedResponse<EmployeeListItem>> {
  const q = `?page=${page}&pageSize=${pageSize}&search=${encodeURIComponent(search ?? '')}`
  return api.get(`/api/Employees${q}`).then(r => r.data as PagedResponse<EmployeeListItem>)
}

export function getEmployeeSummary(): Promise<EmployeeSummary> {
  return api.get('/api/Employees/summary').then(r => r.data as EmployeeSummary)
}

export function getEmployeeById(id: string): Promise<EmployeeDetail> {
  return api.get(`/api/Employees/${id}`).then(r => r.data as EmployeeDetail)
}

export function createEmployee(input: CreateEmployeeInput): Promise<EmployeeDetail> {
  return api.post('/api/Employees', input).then(r => r.data as EmployeeDetail)
}

export function updateEmployee(id: string, input: UpdateEmployeeInput): Promise<EmployeeDetail> {
  return api.put(`/api/Employees/${id}`, input).then(r => r.data as EmployeeDetail)
}

export function deleteEmployee(id: string): Promise<void> {
  return api.delete(`/api/Employees/${id}`).then(() => undefined)
}
