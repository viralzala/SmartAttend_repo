import React, { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import { SkeletonTable } from '../components/Skeletons'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/ToastContext'
import { getToday, type AttendanceEventDto, type AttendanceMethod, type AttendanceEventType, type VerificationResult } from '../api/attendance'
import { getEmployees } from '../api/employees'
import { getDepartments } from '../api/organization'

const EVENT_STYLES: Record<AttendanceEventType, string> = {
  CheckIn: 'bg-green-50 text-green-700 border-green-200',
  CheckOut: 'bg-gray-100 text-gray-700 border-gray-200',
  BreakIn: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  BreakOut: 'bg-orange-50 text-orange-700 border-orange-200',
}

const METHOD_STYLES: Record<AttendanceMethod, string> = {
  FaceLiveness: 'bg-purple-50 text-purple-700 border-purple-200',
  Face: 'bg-blue-50 text-blue-700 border-blue-200',
  Gps: 'bg-teal-50 text-teal-700 border-teal-200',
  Manual: 'bg-gray-100 text-gray-700 border-gray-200',
  Kiosk: 'bg-indigo-50 text-indigo-700 border-indigo-200',
}

const RESULT_STYLES: Record<VerificationResult, string> = {
  Pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  Success: 'bg-green-50 text-green-700 border-green-200',
  Failed: 'bg-red-50 text-red-700 border-red-200',
  Rejected: 'bg-orange-50 text-orange-700 border-orange-200',
  Review: 'bg-blue-50 text-blue-700 border-blue-200',
}

export default function AttendancePage() {
  const [data, setData] = useState<{ items: AttendanceEventDto[]; total: number }>({ items: [], total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [search, setSearch] = useState('')
  const [employees, setEmployees] = useState<{ id: string; employeeCode: string; firstName: string; lastName?: string }[]>([])
  const [departments, setDepartments] = useState<any[]>([])
  const toast = useToast()

  useEffect(() => {
    getEmployees(1, 200, '').then(r => setEmployees(r.items)).catch(() => setEmployees([]))
    getDepartments().then(r => setDepartments(r)).catch(() => setDepartments([]))
  }, [])

  useEffect(() => {
    setLoading(true)
    getToday(page, pageSize)
      .then(r => setData({ items: r.items, total: r.total }))
      .catch(() => { setError('Unable to load attendance data.'); toast.showToast('Failed to load attendance', 'error') })
      .finally(() => setLoading(false))
  }, [page, pageSize])

  const employeeMap = new Map(employees.map(e => [e.id, e]))
  const getEmployeeName = (id: string) => {
    const emp = employeeMap.get(id)
    if (!emp) return id.slice(0, 8)
    return `${emp.firstName} ${emp.lastName ?? ''} (${emp.employeeCode})`.trim()
  }

  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / pageSize))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance"
        description="Track and manage employee attendance records for today."
        actions={
          <button onClick={() => alert('Export feature coming soon')} className="btn btn-secondary">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            Export
          </button>
        }
      />

      <div className="card">
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search attendance..."
                className="w-64 rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select className="select py-2 pl-3 pr-8">
              <option value="">All Departments</option>
              {departments.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>Rows per page:</span>
            <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1) }} className="select py-1.5 pl-2 pr-7">
              {[10, 20, 50].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        {loading && data.items.length === 0 ? (
          <SkeletonTable rows={6} />
        ) : error && data.items.length === 0 ? (
          <EmptyState
            icon={<svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg>}
            title="Unable to load attendance"
            description={error}
            action={<button onClick={() => setPage(1)} className="btn btn-primary">Retry</button>}
          />
        ) : data.items.length === 0 ? (
          <EmptyState
            icon={<svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            title="No attendance records"
            description="There are no attendance records for today."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50/50">
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Employee</th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Event Type</th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Time (UTC)</th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Method</th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Result</th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Offline</th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Location</th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Device</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.items.map((a) => (
                    <tr key={a.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-xs font-bold text-gray-600">
                            {a.employeeId?.[0]?.toUpperCase() ?? 'U'}
                          </div>
                          <div>
                            <span className="block font-medium text-gray-900">{getEmployeeName(a.employeeId)}</span>
                            <span className="text-xs text-gray-500 font-mono">{a.employeeId.slice(0, 8)}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge ${EVENT_STYLES[a.eventType] ?? 'bg-gray-100 text-gray-700'}`}>
                          {a.eventType}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{new Date(a.eventTimeUtc).toLocaleTimeString()}</td>
                      <td className="px-4 py-3">
                        <span className={`badge ${METHOD_STYLES[a.attendanceMethod] ?? 'bg-gray-100 text-gray-700'}`}>
                          {a.attendanceMethod}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge ${RESULT_STYLES[a.result] ?? 'bg-gray-100 text-gray-700'}`}>
                          {a.result}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge ${a.offlineEvent ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
                          {a.offlineEvent ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{a.locationId ? a.locationId.slice(0, 8) : '-'}</td>
                      <td className="px-4 py-3 text-gray-600">{a.deviceId ? a.deviceId.slice(0, 8) : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
              <div className="text-sm text-gray-500">
                Showing {((page - 1) * pageSize) + 1}-{Math.min(page * pageSize, data.total)} of {data.total}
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
    </div>
  )
}
