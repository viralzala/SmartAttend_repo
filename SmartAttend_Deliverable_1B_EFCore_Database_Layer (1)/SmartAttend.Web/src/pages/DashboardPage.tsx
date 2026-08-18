import React, { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import { SkeletonCard, SkeletonTable } from '../components/Skeletons'
import EmptyState from '../components/EmptyState'
import { getToday } from '../api/dashboard'
import { getEmployeeSummary } from '../api/employees'

const statusIcon = (type: string) => {
  const base = 'h-6 w-6'
  if (type === 'employees') return <svg className={base} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.501 4.501 0 00-7.642-7.643 4.5 4.5 0 00-.952 4.121A9.38 9.38 0 0015 19.128zm0 0a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.501 4.501 0 00-7.642-7.643 4.5 4.5 0 00-.952 4.121A9.38 9.38 0 0015 19.128z" /></svg>
  if (type === 'present') return <svg className={base} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
  if (type === 'absent') return <svg className={base} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>
  if (type === 'devices') return <svg className={base} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v5.25a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 9v-5.25a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3v1.5m-3 0h3m-3 18.75h3" /></svg>
  if (type === 'late') return <svg className={base} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
  return null
}

export default function DashboardPage() {
  const [data, setData] = useState<any>(null)
  const [summary, setSummary] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    setLoading(true)
    Promise.all([
      getToday().catch(() => null),
      getEmployeeSummary().catch(() => null),
    ])
      .then(([dashboard, empSum]) => {
        if (!mounted) return
        setData(dashboard)
        setSummary(empSum)
      })
      .catch(() => { if (mounted) setError('Unable to load dashboard data.') })
      .finally(() => { if (mounted) setLoading(false) })
    return () => { mounted = false }
  }, [])

  const now = new Date()
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  const hour = now.getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting}, Admin`}
        description={`Here's what's happening in your organization today. ${dateStr}`}
      />

      {error && !loading && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard title="Total Employees" value={summary?.total ?? data?.employees ?? 0} color="blue" icon={statusIcon('employees')} />
            <StatCard title="Present Today" value={data?.presentToday ?? 0} color="green" icon={statusIcon('present')} />
            <StatCard title="Attendance Events" value={data?.attendanceEvents ?? 0} color="blue" icon={statusIcon('absent')} />
            <StatCard title="Active Devices" value={data?.activeDevices ?? data?.devices ?? 0} color="gray" icon={statusIcon('devices')} />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="card p-6">
            <h3 className="mb-4 text-base font-semibold text-gray-900">Attendance Overview</h3>
            {loading ? (
              <SkeletonTable rows={4} />
            ) : (
              <div className="space-y-4">
                {[
                  { label: 'Present', value: data?.presentToday ?? 0, color: 'bg-green-500' },
                  { label: 'Absent', value: data?.absentToday ?? 0, color: 'bg-red-500' },
                  { label: 'Late', value: data?.lateToday ?? 0, color: 'bg-yellow-500' },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-4">
                    <div className="w-24 text-sm font-medium text-gray-600">{item.label}</div>
                    <div className="flex-1 h-3 rounded-full bg-gray-100 overflow-hidden">
                      <div className={`h-full rounded-full ${item.color}`} style={{ width: `${Math.min(100, (item.value / Math.max(1, data?.employees ?? 1)) * 100)}%` }} />
                    </div>
                    <div className="w-12 text-right text-sm font-semibold text-gray-900">{item.value}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="card p-6">
            <h3 className="mb-4 text-base font-semibold text-gray-900">Employee Status</h3>
            {loading ? (
              <SkeletonTable rows={3} />
            ) : (
              <div className="space-y-3">
                {[
                  { label: 'Active', value: summary?.active ?? 0, color: 'text-green-600' },
                  { label: 'Inactive', value: summary?.inactive ?? 0, color: 'text-gray-600' },
                  { label: 'New This Month', value: summary?.newThisMonth ?? 0, color: 'text-blue-600' },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">{item.label}</span>
                    <span className={`text-sm font-semibold ${item.color}`}>{item.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
