import React, { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import { SkeletonTable, SkeletonCard } from '../components/Skeletons'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/ToastContext'
import { getSummary } from '../api/payroll'

export default function PayrollPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const toast = useToast()

  useEffect(() => {
    setLoading(true)
    getSummary()
      .then(r => setData(r))
      .catch(() => { setError('Unable to load payroll data.'); toast.showToast('Failed to load payroll', 'error') })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payroll"
        description="Manage payroll runs, payslips, and salary components."
        actions={
          <button onClick={() => alert('Create payroll run feature coming soon')} className="btn btn-primary">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            New Pay Run
          </button>
        }
      />

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard title="Total Runs" value={data?.runs ?? 0} color="blue" />
            <StatCard title="Total Entries" value={data?.entries ?? 0} color="green" />
            <StatCard title="Pending" value={0} color="yellow" />
            <StatCard title="Net Payroll" value="-" color="gray" />
          </>
        )}
      </div>

      <div className="card">
        <div className="flex items-center justify-between border-b border-gray-200 p-4">
          <h3 className="text-base font-semibold text-gray-900">Recent Pay Runs</h3>
          <button onClick={() => alert('Export feature coming soon')} className="btn btn-secondary text-xs">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            Export
          </button>
        </div>
        {loading ? (
          <SkeletonTable rows={4} />
        ) : error ? (
          <EmptyState title="Unable to load payroll" description={error} action={<button onClick={() => setData(null)} className="btn btn-primary">Retry</button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/50">
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Period</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Employees</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Status</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data?.runs ? Array.from({ length: Math.min(data.runs, 5) }).map((_, i) => (
                  <tr key={i} className="hover:bg-gray-50/80 transition-colors">
                    <td className="px-4 py-3 text-gray-900 font-medium">Run #{i + 1}</td>
                    <td className="px-4 py-3 text-gray-600">{data.entries ?? 0}</td>
                    <td className="px-4 py-3"><span className="badge bg-blue-50 text-blue-700 border-blue-200">Calculated</span></td>
                    <td className="px-4 py-3"><button className="btn btn-ghost px-2 py-1 text-xs">View</button></td>
                  </tr>
                )) : (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-sm text-gray-500">No payroll runs found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
