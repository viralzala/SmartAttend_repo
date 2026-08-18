import React, { useEffect, useState } from 'react'
import { CreateEmployeeInput, EmploymentStatus, UpdateEmployeeInput } from '../api/employees'

type Tab = 'personal' | 'employment' | 'contact' | 'organization'

interface Props {
  open: boolean
  mode: 'create' | 'edit'
  initial?: UpdateEmployeeInput
  saving?: boolean
  departments?: { id: string; code: string; name: string }[]
  designations?: { id: string; code: string; name: string }[]
  branches?: { id: string; code: string; name: string }[]
  managerOptions?: { id: string; name: string }[]
  onClose: () => void
  onSubmit: (data: CreateEmployeeInput | UpdateEmployeeInput) => void | Promise<void>
}

const statusOptions: EmploymentStatus[] = [
  'Active',
  'Inactive',
  'Suspended',
  'Resigned',
  'Terminated',
  'Retired',
]

export default function EmployeeForm({ open, mode, initial, saving, departments = [], designations = [], branches = [], managerOptions = [], onClose, onSubmit }: Props) {
  const [tab, setTab] = useState<Tab>('personal')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  const [form, setForm] = useState<CreateEmployeeInput>({
    employeeCode: '',
    firstName: '',
    middleName: '',
    lastName: '',
    displayName: '',
    email: '',
    phone: '',
    joiningDate: new Date().toISOString().split('T')[0],
    status: 'Active',
    departmentId: '',
    designationId: '',
    branchId: '',
    managerId: '',
    payrollGroupId: '',
  })

  useEffect(() => {
    if (!open) return
    if (mode === 'edit' && initial) {
      setForm({
        employeeCode: initial.employeeCode ?? '',
        firstName: initial.firstName ?? '',
        middleName: initial.middleName ?? '',
        lastName: initial.lastName ?? '',
        displayName: initial.displayName ?? '',
        email: initial.email ?? '',
        phone: initial.phone ?? '',
        joiningDate: initial.joiningDate ?? new Date().toISOString().split('T')[0],
        status: initial.status ?? 'Active',
        departmentId: initial.departmentId ?? '',
        designationId: initial.designationId ?? '',
        branchId: initial.branchId ?? '',
        managerId: initial.managerId ?? '',
        payrollGroupId: initial.payrollGroupId ?? '',
      })
    } else {
      setForm({
        employeeCode: '',
        firstName: '',
        middleName: '',
        lastName: '',
        displayName: '',
        email: '',
        phone: '',
        joiningDate: new Date().toISOString().split('T')[0],
        status: 'Active',
        departmentId: '',
        designationId: '',
        branchId: '',
        managerId: '',
        payrollGroupId: '',
      })
    }
    setErrors({})
    setTouched({})
    setTab('personal')
  }, [open, mode, initial])

  const set = (key: keyof CreateEmployeeInput, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }))
    setErrors(prev => {
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const touch = (key: string) => setTouched(prev => ({ ...prev, [key]: true }))

  const validate = (): boolean => {
    const errs: Record<string, string> = {}
    if (!form.employeeCode.trim()) errs.employeeCode = 'Employee Code is required'
    if (!form.firstName.trim()) errs.firstName = 'First Name is required'
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Please enter a valid email address'
    setErrors(errs)
    setTouched({ employeeCode: true, firstName: true, email: true })
    return Object.keys(errs).length === 0
  }

  const handleSubmit = () => {
    if (!validate()) return
    onSubmit(form)
  }

  const fieldClass = (name: string) =>
    `w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
      touched[name] && errors[name]
        ? 'border-red-300 bg-red-50 text-red-900'
        : 'border-gray-300 bg-white text-gray-900 hover:border-gray-400'
    }`

  const labelClass = 'block text-sm font-medium text-gray-700 mb-1'

  const tabs: { key: Tab; label: string }[] = [
    { key: 'personal', label: 'Personal' },
    { key: 'employment', label: 'Employment' },
    { key: 'contact', label: 'Contact' },
    { key: 'organization', label: 'Organization' },
  ]

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative ml-auto flex h-full w-full max-w-2xl flex-col overflow-hidden bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {mode === 'create' ? 'Add Employee' : 'Edit Employee'}
            </h2>
            <p className="text-sm text-gray-500">
              {mode === 'create' ? 'Fill in the details to create a new employee record.' : 'Update employee information below.'}
            </p>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex border-b bg-gray-50 px-6">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`relative px-4 py-3 text-sm font-medium transition-colors ${
                tab === t.key ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t.label}
              {tab === t.key && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {tab === 'personal' && (
            <div className="space-y-5">
              <div>
                <label className={labelClass}>Employee Code <span className="text-red-500">*</span></label>
                <input
                  className={fieldClass('employeeCode')}
                  value={form.employeeCode}
                  onChange={e => set('employeeCode', e.target.value)}
                  onBlur={() => touch('employeeCode')}
                  placeholder="e.g. EMP0001"
                />
                {touched.employeeCode && errors.employeeCode && (
                  <p className="mt-1 text-xs text-red-600">{errors.employeeCode}</p>
                )}
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>First Name <span className="text-red-500">*</span></label>
                  <input
                    className={fieldClass('firstName')}
                    value={form.firstName}
                    onChange={e => set('firstName', e.target.value)}
                    onBlur={() => touch('firstName')}
                    placeholder="First name"
                  />
                  {touched.firstName && errors.firstName && (
                    <p className="mt-1 text-xs text-red-600">{errors.firstName}</p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>Middle Name</label>
                  <input className={fieldClass('middleName')} value={form.middleName} onChange={e => set('middleName', e.target.value)} placeholder="Middle name" />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Last Name</label>
                  <input className={fieldClass('lastName')} value={form.lastName} onChange={e => set('lastName', e.target.value)} placeholder="Last name" />
                </div>
                <div>
                  <label className={labelClass}>Display Name</label>
                  <input className={fieldClass('displayName')} value={form.displayName} onChange={e => set('displayName', e.target.value)} placeholder="Display name" />
                </div>
              </div>
            </div>
          )}

          {tab === 'employment' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Joining Date</label>
                  <input type="date" className={fieldClass('joiningDate')} value={form.joiningDate} onChange={e => set('joiningDate', e.target.value)} />
                </div>
                <div>
                  <label className={labelClass}>Employment Status</label>
                  <select className={fieldClass('status')} value={form.status} onChange={e => set('status', e.target.value as EmploymentStatus)}>
                    {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Department</label>
                  <select className={fieldClass('departmentId')} value={form.departmentId} onChange={e => set('departmentId', e.target.value)}>
                    <option value="">Select department</option>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.code} - {d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Designation</label>
                  <select className={fieldClass('designationId')} value={form.designationId} onChange={e => set('designationId', e.target.value)}>
                    <option value="">Select designation</option>
                    {designations.map(d => <option key={d.id} value={d.id}>{d.code} - {d.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Branch</label>
                  <select className={fieldClass('branchId')} value={form.branchId} onChange={e => set('branchId', e.target.value)}>
                    <option value="">Select branch</option>
                    {branches.map(b => <option key={b.id} value={b.id}>{b.code} - {b.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Reporting Manager</label>
                  <select className={fieldClass('managerId')} value={form.managerId} onChange={e => set('managerId', e.target.value)}>
                    <option value="">Select manager</option>
                    {managerOptions.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                  </select>
                </div>
              </div>
            </div>
          )}

          {tab === 'contact' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Work Email</label>
                  <input type="email" className={fieldClass('email')} value={form.email} onChange={e => set('email', e.target.value)} onBlur={() => touch('email')} placeholder="name@company.com" />
                  {touched.email && errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>
                <div>
                  <label className={labelClass}>Phone</label>
                  <input className={fieldClass('phone')} value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+1 234 567 890" />
                </div>
              </div>
            </div>
          )}

          {tab === 'organization' && (
            <div className="space-y-5">
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                <div className="flex items-start">
                  <svg className="h-5 w-5 text-blue-400 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-blue-800">Tenant Isolation</h3>
                    <p className="mt-1 text-sm text-blue-700">The tenant/organization is automatically determined by your authenticated account and cannot be changed here.</p>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-500">This employee will be created under your current organization.</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t bg-white px-6 py-4">
          <button onClick={onClose} disabled={saving} className="btn btn-secondary">Cancel</button>
          <button onClick={handleSubmit} disabled={saving} className="btn btn-primary">
            {saving ? 'Saving...' : mode === 'create' ? 'Save Employee' : 'Update Employee'}
          </button>
        </div>
      </div>
    </div>
  )
}
