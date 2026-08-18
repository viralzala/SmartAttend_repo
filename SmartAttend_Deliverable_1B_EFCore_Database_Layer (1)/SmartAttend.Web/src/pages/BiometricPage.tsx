import React, { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import { SkeletonTable } from '../components/Skeletons'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/ToastContext'
import api from '../api/client'

export default function BiometricPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const toast = useToast()

  useEffect(() => {
    setLoading(true)
    api.get('/api/Biometric/profiles').then(r => setItems(r.data ?? [])).catch(() => setItems([])).finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Biometric"
        description="Manage biometric profiles and enrollment."
        actions={
          <button onClick={() => alert('Enroll biometric feature coming soon')} className="btn btn-primary">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            Enroll
          </button>
        }
      />
      <div className="card">
        {loading ? (
          <SkeletonTable rows={4} />
        ) : items.length === 0 ? (
          <EmptyState title="No biometric profiles" description="Enroll employees to get started." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/50">
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Employee</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Biometric ID</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Quality</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Status</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((b: any) => (
                  <tr key={b.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="px-4 py-3 text-gray-900 font-medium">{b.employeeId ?? '-'}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{b.biometricId ?? '-'}</td>
                    <td className="px-4 py-3 text-gray-600">{b.qualityScore ? `${b.qualityScore}%` : '-'}</td>
                    <td className="px-4 py-3"><span className="badge bg-green-50 text-green-700 border-green-200">Enrolled</span></td>
                    <td className="px-4 py-3"><button className="btn btn-ghost px-2 py-1 text-xs">View</button></td>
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
