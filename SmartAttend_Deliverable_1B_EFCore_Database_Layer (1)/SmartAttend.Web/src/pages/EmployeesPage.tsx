import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { SkeletonTable, SkeletonCard } from '../components/Skeletons'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/ToastContext'
import ConfirmDialog from '../components/ConfirmDialog'
import EmployeeForm from '../components/EmployeeForm'
import {
  getEmployees,
  getEmployeeSummary,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  type CreateEmployeeInput,
  type EmploymentStatus,
  type EmployeeListItem,
  type UpdateEmployeeInput,
} from '../api/employees'
import { getDepartments, getDesignations, getBranches } from '../api/organization'

type SortDir = 'asc' | 'desc'
type ColumnKey = 'profile' | 'employeeCode' | 'name' | 'email' | 'phone' | 'department' | 'designation' | 'branch' | 'manager' | 'payrollGroup' | 'joiningDate' | 'status' | 'actions'

const ALL_COLUMNS: { key: ColumnKey; label: string }[] = [
  { key: 'profile', label: 'Profile' },
  { key: 'employeeCode', label: 'Employee Code' },
  { key: 'name', label: 'Employee Name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'department', label: 'Department' },
  { key: 'designation', label: 'Designation' },
  { key: 'branch', label: 'Branch' },
  { key: 'manager', label: 'Reporting Manager' },
  { key: 'payrollGroup', label: 'Payroll Group' },
  { key: 'joiningDate', label: 'Joining Date' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Actions' },
]

const STATUS_STYLES: Record<EmploymentStatus, string> = {
  Active: 'bg-green-50 text-green-700 border-green-200',
  Inactive: 'bg-gray-100 text-gray-600 border-gray-200',
  Suspended: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  Resigned: 'bg-orange-50 text-orange-700 border-orange-200',
  Terminated: 'bg-red-50 text-red-700 border-red-200',
  Retired: 'bg-blue-50 text-blue-700 border-blue-200',
}

export default function EmployeesPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState<EmployeeListItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<string>('employeeCode')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [loading, setLoading] = useState(false)
  const [summary, setSummary] = useState<{ total: number; active: number; inactive: number; newThisMonth: number } | null>(null)
  const [error, setError] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerMode, setDrawerMode] = useState<'create' | 'edit'>('create')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingData, setEditingData] = useState<UpdateEmployeeInput | null>(null)
  const [saving, setSaving] = useState(false)
  const [visibleColumns, setVisibleColumns] = useState<ColumnKey[]>(() => ALL_COLUMNS.map(c => c.key))
  const [filters, setFilters] = useState({ status: '', department: '', designation: '' })
  const [departments, setDepartments] = useState<{ id: string; code: string; name: string }[]>([])
  const [designations, setDesignations] = useState<{ id: string; code: string; name: string }[]>([])
  const [branches, setBranches] = useState<{ id: string; code: string; name: string }[]>([])
  const [managerOptions, setManagerOptions] = useState<{ id: string; name: string }[]>([])
  const [refreshKey, setRefreshKey] = useState(0)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleteName, setDeleteName] = useState('')
  const [columnsOpen, setColumnsOpen] = useState(false)
  const columnsRef = useRef<HTMLDivElement>(null)
  const toast = useToast()

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (columnsRef.current && !columnsRef.current.contains(event.target as Node)) {
        setColumnsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    getDepartments().then(r => setDepartments(r as { id: string; code: string; name: string }[])).catch(() => setDepartments([]))
    getDesignations().then(r => setDesignations(r as { id: string; code: string; name: string }[])).catch(() => setDesignations([]))
    getBranches().then(r => setBranches(r as { id: string; code: string; name: string }[])).catch(() => setBranches([]))
    getEmployees(1, 200, '').then(r => {
      const list = r.items
      setManagerOptions(list.map((e) => ({ id: e.id, name: [e.firstName, e.lastName].filter(Boolean).join(' ') || e.employeeCode })))
    }).catch(() => setManagerOptions([]))
  }, [])

  const load = async () => {
  setLoading(true)
  setError('')

  try {
    const hasFilters =
      filters.status !== '' ||
      filters.department !== '' ||
      filters.designation !== ''

    const effectivePageSize = hasFilters ? 1000 : pageSize

    const [data, sum] = await Promise.all([
      getEmployees(page, effectivePageSize, search),
      getEmployeeSummary().catch(() => ({
        total: 0,
        active: 0,
        inactive: 0,
        newThisMonth: 0
      })),
    ])


    let filtered = data.items

    if (filters.status)
      filtered = filtered.filter(e => e.status === filters.status)

    if (filters.department)
      filtered = filtered.filter(e => e.departmentName === filters.department)

    if (filters.designation)
      filtered = filtered.filter(e => e.designationName === filters.designation)


    if (sortKey) {
      filtered = [...filtered].sort((a, b) => {
        const av = (a[sortKey as keyof EmployeeListItem] ?? '')
          .toString()
          .toLowerCase()

        const bv = (b[sortKey as keyof EmployeeListItem] ?? '')
          .toString()
          .toLowerCase()

        if (av < bv) return sortDir === 'asc' ? -1 : 1
        if (av > bv) return sortDir === 'asc' ? 1 : -1
        return 0
      })
    }


    setItems(filtered)
    setTotal(hasFilters ? filtered.length : data.total)
    setSummary(sum)

  } catch (e: any) {
    console.error('EMPLOYEE LOAD ERROR:', e)
    setError(e?.response?.data?.error || 'Unable to load employees.')
  } finally {
    setLoading(false)
  }
 }

  useEffect(() => {
    load()
  }, [page, pageSize, search, refreshKey, filters.status, filters.department, filters.designation, sortKey, sortDir])

  const openCreate = () => {
    setEditingId(null)
    setEditingData(null)
    setDrawerMode('create')
    setDrawerOpen(true)
  }

  const openEdit = async (id: string) => {
    setLoading(true)
    try {
      const detail = await getEmployeeById(id)
      setEditingId(id)
      setEditingData({
        employeeCode: detail.employeeCode,
        firstName: detail.firstName,
        middleName: detail.middleName,
        lastName: detail.lastName,
        displayName: detail.displayName,
        email: detail.email,
        phone: detail.phone,
        joiningDate: detail.joiningDate,
        status: detail.status,
        departmentId: detail.departmentId,
        designationId: detail.designationId,
        branchId: detail.branchId,
        managerId: detail.managerId,
        payrollGroupId: detail.payrollGroupId,
      })
      setDrawerMode('edit')
      setDrawerOpen(true)
    } catch (e) {
      toast.showToast('Unable to load employee details.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (data: CreateEmployeeInput | UpdateEmployeeInput) => {
    setSaving(true)
    try {
      if (drawerMode === 'create') {
        await createEmployee(data as CreateEmployeeInput)
        toast.showToast('Employee created successfully')
      } else if (editingId) {
        await updateEmployee(editingId, data as UpdateEmployeeInput)
        toast.showToast('Employee updated successfully')
      }
      setDrawerOpen(false)
      setRefreshKey(k => k + 1)
    } catch (e: any) {
      toast.showToast(e?.response?.data?.error || 'Save failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteId) return
    try {
      await deleteEmployee(deleteId)
      toast.showToast('Employee deleted successfully')
      setRefreshKey(k => k + 1)
    } catch {
      toast.showToast('Delete failed', 'error')
    } finally {
      setDeleteId(null)
      setDeleteName('')
    }
  }

  const toggleColumn = (key: ColumnKey) => {
    setVisibleColumns(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    )
  }

  const getInitials = (firstName?: string, lastName?: string) =>
    [firstName?.[0], lastName?.[0] ?? firstName?.[1] ?? ''].filter(Boolean).join('').toUpperCase().slice(0, 2) || 'U'

  const getFullName = (e: EmployeeListItem) =>
    [e.firstName, e.middleName, e.lastName].filter(Boolean).join(' ') || e.employeeCode

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  return (
    <div className="space-y-6">
      <PageHeader
          title="Employees"
          description="Manage employee records, organization details, payroll and attendance information."
          actions={
            <>
              <button onClick={openCreate} className="btn btn-primary">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Add Employee
              </button>
              <button onClick={() => toast.showToast('Import feature coming soon', 'info')} className="btn btn-secondary">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Import
              </button>
              <button onClick={() => toast.showToast('Export feature coming soon', 'info')} className="btn btn-secondary">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Export
              </button>
              <button onClick={() => setRefreshKey(k => k + 1)} disabled={loading} className="btn btn-secondary">
                <svg className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh
              </button>
            </>
          }
        />

        {summary && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Total Employees', value: summary.total },
              { label: 'Active Employees', value: summary.active },
              { label: 'Inactive Employees', value: summary.inactive },
              { label: 'New Employees', value: summary.newThisMonth },
            ].map(card => (
              <div key={card.label} className="card p-5">
                <p className="text-sm font-medium text-gray-500">{card.label}</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">{card.value}</p>
              </div>
            ))}
          </div>
        )}

        <div className="card">
          <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1) }}
                  placeholder="Search employees..."
                  className="w-64 rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <select
                value={filters.status}
                onChange={e => setFilters(prev => ({ ...prev, status: e.target.value }))}
                className="select py-2 pl-3 pr-8"
              >
                <option value="">All Status</option>
                {['Active', 'Inactive', 'Suspended', 'Resigned', 'Terminated', 'Retired'].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select
                value={filters.department}
                onChange={e => setFilters(prev => ({ ...prev, department: e.target.value }))}
                className="select py-2 pl-3 pr-8"
              >
                <option value="">All Departments</option>
                {departments.map(d => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
              <select
                value={filters.designation}
                onChange={e => setFilters(prev => ({ ...prev, designation: e.target.value }))}
                className="select py-2 pl-3 pr-8"
              >
                <option value="">All Designations</option>
                {designations.map(d => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
              {(filters.status || filters.department || filters.designation) && (
                <button
                  onClick={() => setFilters({ status: '', department: '', designation: '' })}
                  className="btn btn-ghost text-xs"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <div className="relative" ref={columnsRef}>
                <button
                  onClick={() => setColumnsOpen(v => !v)}
                  className="btn btn-secondary"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8v2m0 0v2m0-2h2m-2 0H8m10-6a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-2v-2" />
                  </svg>
                  Columns
                </button>
                {columnsOpen && (
                  <div className="absolute right-0 top-full z-20 mt-1 w-56 rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
                    {ALL_COLUMNS.map(col => (
                      <label key={col.key} className="flex items-center gap-2 rounded-lg px-2 py-2 hover:bg-gray-50">
                        <input
                          type="checkbox"
                          checked={visibleColumns.includes(col.key)}
                          onChange={() => toggleColumn(col.key)}
                          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">{col.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {loading && items.length === 0 ? (
            <SkeletonTable rows={6} />
          ) : error && items.length === 0 ? (
            <EmptyState
              icon={<svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg>}
              title="Unable to load employees"
              description={error}
              action={<button onClick={load} className="btn btn-primary">Retry</button>}
            />
          ) : items.length === 0 ? (
            <EmptyState
              icon={<svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
              title="No employees found"
              description="Start by adding your first employee to the system."
              action={<button onClick={openCreate} className="btn btn-primary">Add Employee</button>}
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-200 text-left text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      {visibleColumns.includes('profile') && <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 whitespace-nowrap">Profile</th>}
                      {visibleColumns.includes('employeeCode') && (
                        <th className="cursor-pointer select-none px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 hover:text-gray-700 whitespace-nowrap"
                          onClick={() => { setSortKey('employeeCode'); setSortDir(d => d === 'asc' ? 'desc' : 'asc') }}>
                          Employee Code {sortKey === 'employeeCode' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                        </th>
                      )}
                      {visibleColumns.includes('name') && (
                        <th className="cursor-pointer select-none px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 hover:text-gray-700 whitespace-nowrap"
                          onClick={() => { setSortKey('firstName'); setSortDir(d => d === 'asc' ? 'desc' : 'asc') }}>
                          Employee Name {sortKey === 'firstName' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                        </th>
                      )}
                      {visibleColumns.includes('email') && <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 whitespace-nowrap">Email</th>}
                      {visibleColumns.includes('phone') && <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 whitespace-nowrap">Phone</th>}
                      {visibleColumns.includes('department') && <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 whitespace-nowrap">Department</th>}
                      {visibleColumns.includes('designation') && <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 whitespace-nowrap">Designation</th>}
                      {visibleColumns.includes('branch') && <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 whitespace-nowrap">Branch</th>}
                      {visibleColumns.includes('manager') && <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 whitespace-nowrap">Reporting Manager</th>}
                      {visibleColumns.includes('payrollGroup') && <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 whitespace-nowrap">Payroll Group</th>}
                      {visibleColumns.includes('joiningDate') && (
                        <th className="cursor-pointer select-none px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 hover:text-gray-700 whitespace-nowrap"
                          onClick={() => { setSortKey('joiningDate'); setSortDir(d => d === 'asc' ? 'desc' : 'asc') }}>
                          Joining Date {sortKey === 'joiningDate' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                        </th>
                      )}
                      {visibleColumns.includes('status') && <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 whitespace-nowrap">Status</th>}
                      {visibleColumns.includes('actions') && <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 whitespace-nowrap">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {items.map((e) => (
                      <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                        {visibleColumns.includes('profile') && (
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-xs font-bold text-white">
                              {getInitials(e.firstName, e.lastName)}
                            </div>
                          </td>
                        )}
                        {visibleColumns.includes('employeeCode') && <td className="px-4 py-3 font-mono text-xs text-gray-900 whitespace-nowrap">{e.employeeCode || '-'}</td>}
                        {visibleColumns.includes('name') && (
                          <td className="px-4 py-3 whitespace-nowrap">
                            <p className="font-medium text-gray-900">{getFullName(e) || '-'}</p>
                          </td>
                        )}
                        {visibleColumns.includes('email') && <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{e.email || '-'}</td>}
                        {visibleColumns.includes('phone') && <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{e.phone || '-'}</td>}
                        {visibleColumns.includes('department') && <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{e.departmentName || '-'}</td>}
                        {visibleColumns.includes('designation') && <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{e.designationName || '-'}</td>}
                        {visibleColumns.includes('branch') && <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{e.branchName || '-'}</td>}
                        {visibleColumns.includes('manager') && <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{e.managerName || '-'}</td>}
                        {visibleColumns.includes('payrollGroup') && <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{e.payrollGroupId || '-'}</td>}
                        {visibleColumns.includes('joiningDate') && <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{e.joiningDate || '-'}</td>}
                        {visibleColumns.includes('status') && (
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className={`badge ${STATUS_STYLES[e.status] ?? 'bg-gray-100 text-gray-700'}`}>
                              {e.status || '-'}
                            </span>
                          </td>
                        )}
                        {visibleColumns.includes('actions') && (
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex items-center gap-1">
                              <button onClick={() => navigate(`/employees/${e.id}`)} className="btn btn-ghost p-2" title="View">
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                              </button>
                              <button onClick={() => openEdit(e.id)} className="btn btn-ghost p-2" title="Edit">
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>
                              <button onClick={() => { setDeleteId(e.id); setDeleteName(getFullName(e)) }} className="btn btn-ghost p-2 text-red-600 hover:bg-red-50" title="Delete">
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>Rows per page:</span>
                  <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1) }} className="select py-1.5 pl-2 pr-7">
                    {[10, 20, 50, 100].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <span className="ml-2 text-gray-500">
                    {((page - 1) * pageSize) + 1}-{Math.min(page * pageSize, total)} of {total}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1} className="btn btn-ghost px-3 py-1.5 text-sm">Previous</button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map(p => (
                    <button key={p} onClick={() => setPage(p)} className={`rounded-lg px-3 py-1.5 text-sm ${p === page ? 'bg-blue-600 text-white' : 'border border-gray-300 hover:bg-gray-50'}`}>
                      {p}
                    </button>
                  ))}
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="btn btn-ghost px-3 py-1.5 text-sm">Next</button>
                </div>
              </div>
            </>
          )}
        </div>

        <EmployeeForm
          open={drawerOpen}
          mode={drawerMode}
          initial={editingData ?? undefined}
          saving={saving}
          departments={departments}
          designations={designations}
          branches={branches}
          managerOptions={managerOptions}
          onClose={() => setDrawerOpen(false)}
          onSubmit={handleSubmit}
        />

        <ConfirmDialog
          open={!!deleteId}
          onClose={() => { setDeleteId(null); setDeleteName('') }}
          onConfirm={confirmDelete}
          title="Delete Employee"
          description={`Are you sure you want to delete ${deleteName || 'this employee'}? This action cannot be undone.`}
          confirmLabel="Delete"
          variant="danger"
        />
      </div>
  )
}
