import React, { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import { SkeletonTable } from '../components/Skeletons'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/ToastContext'
import api from '../api/client'

export default function ReportsPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const toast = useToast()

  useEffect(() => {
    setLoading(true)
    api.get('/api/Reports').then(r => setItems(r.data ?? [])).catch(() => setItems([])).finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Generate and export attendance, payroll, and employee reports."
        actions={
          <div className="flex gap-2">
            <button onClick={() => toast.showToast('Report generation started', 'info')} className="btn btn-primary">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg>
              Generate
            </button>
            <button onClick={() => toast.showToast('Export started', 'info')} className="btn btn-secondary">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              Export
            </button>
          </div>
        }
      />

      <div className="card">
        {loading ? (
          <SkeletonTable rows={4} />
        ) : items.length === 0 ? (
          <EmptyState title="No reports available" description="Configure and generate reports from here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/50">
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Report</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Type</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Generated</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((r: any) => (
                  <tr key={r.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="px-4 py-3 text-gray-900 font-medium">{r.name ?? r.id}</td>
                    <td className="px-4 py-3 text-gray-600">{r.type ?? '-'}</td>
                    <td className="px-4 py-3 text-gray-600">{r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '-'}</td>
                    <td className="px-4 py-3"><button className="btn btn-ghost px-2 py-1 text-xs">Download</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
