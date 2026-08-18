import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { getEmployeeById, type EmployeeDetail } from '../api/employees'

const STATUS_STYLES: Record<string, string> = {
  Active: 'bg-green-50 text-green-700 border-green-200',
  Inactive: 'bg-gray-100 text-gray-600 border-gray-200',
  Suspended: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  Resigned: 'bg-orange-50 text-orange-700 border-orange-200',
  Terminated: 'bg-red-50 text-red-700 border-red-200',
  Retired: 'bg-blue-50 text-blue-700 border-blue-200',
}

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [employee, setEmployee] = useState<EmployeeDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setError('')
    getEmployeeById(id)
      .then(setEmployee)
      .catch((e: any) => setError(e?.response?.data?.error || 'Unable to load employee.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 w-64 rounded bg-gray-200" />
        <div className="h-96 rounded-2xl bg-gray-200" />
      </div>
    )
  }

  if (error || !employee) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
          <svg className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900">Unable to load employee</h3>
        <p className="mt-2 text-sm text-gray-500">{error || 'The employee record could not be found.'}</p>
        <div className="mt-6 flex gap-3">
          <button onClick={() => id && getEmployeeById(id).then(setEmployee).catch(() => {}).finally(() => setLoading(false))} className="btn btn-secondary">Retry</button>
          <button onClick={() => navigate('/employees')} className="btn btn-primary">Back to Employees</button>
        </div>
      </div>
    )
  }

  const initials = [employee.firstName?.[0], employee.lastName?.[0] ?? employee.firstName?.[1] ?? '']
    .filter(Boolean)
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const fullName = [employee.firstName, employee.middleName, employee.lastName].filter(Boolean).join(' ')

  return (
    <div className="space-y-6">
        <PageHeader
          title="Employee Details"
          breadcrumbs={[
            { label: 'Employees', href: '/employees' },
            { label: employee.employeeCode },
          ]}
          actions={
            <button onClick={() => navigate(`/employees/${id}/edit`)} className="btn btn-primary">
              Edit Employee
            </button>
          }
        />

        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-bold text-white shadow-lg">
              {initials}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{fullName}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-500">
                <span>{employee.employeeCode}</span>
                {employee.designationName && <span className="text-gray-300">|</span>}
                {employee.designationName && <span>{employee.designationName}</span>}
                {employee.departmentName && <span className="text-gray-300">|</span>}
                {employee.departmentName && <span>{employee.departmentName}</span>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`badge ${STATUS_STYLES[employee.status] ?? 'bg-gray-100 text-gray-700'}`}>{employee.status}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-6">
              <h3 className="mb-4 text-base font-semibold text-gray-900">Personal Information</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  ['Employee Code', employee.employeeCode],
                  ['First Name', employee.firstName],
                  ['Middle Name', employee.middleName],
                  ['Last Name', employee.lastName],
                  ['Display Name', employee.displayName],
                ].map(([label, value]) => (
                  <div key={label as string}>
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-400">{label}</p>
                    <p className="mt-1 text-sm text-gray-900">{value ?? '-'}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6">
              <h3 className="mb-4 text-base font-semibold text-gray-900">Contact Information</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  ['Email', employee.email],
                  ['Phone', employee.phone],
                ].map(([label, value]) => (
                  <div key={label as string}>
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-400">{label}</p>
                    <p className="mt-1 text-sm text-gray-900">{value ?? '-'}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6">
              <h3 className="mb-4 text-base font-semibold text-gray-900">Employment Information</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  ['Joining Date', employee.joiningDate],
                  ['Status', employee.status],
                  ['Department', employee.departmentName],
                  ['Designation', employee.designationName],
                  ['Branch', employee.branchName],
                  ['Manager', employee.managerName],
                ].map(([label, value]) => (
                  <div key={label as string}>
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-400">{label}</p>
                    <p className="mt-1 text-sm text-gray-900">{value ?? '-'}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="mb-4 text-base font-semibold text-gray-900">Quick Actions</h3>
              <div className="space-y-2">
                <button onClick={() => navigate(`/employees/${id}/edit`)} className="flex w-full items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                  <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Edit Employee
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
  )
}
