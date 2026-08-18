import React, { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import { SkeletonTable } from '../components/Skeletons'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/ToastContext'
import { getDevices } from '../api/devices'

const STATUS_STYLES: Record<string, string> = {
  online: 'bg-green-50 text-green-700 border-green-200',
  offline: 'bg-gray-100 text-gray-600 border-gray-200',
}

export default function DevicesPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const toast = useToast()

  useEffect(() => {
    setLoading(true)
    getDevices()
      .then(r => setItems(Array.isArray(r) ? r : []))
      .catch(() => { setError('Unable to load devices.'); toast.showToast('Failed to load devices', 'error') })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Devices"
        description="Manage attendance devices and biometric terminals."
        actions={
          <button onClick={() => alert('Add device feature coming soon')} className="btn btn-primary">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            Add Device
          </button>
        }
      />

      <div className="card">
        {loading ? (
          <SkeletonTable rows={6} />
        ) : error && items.length === 0 ? (
          <EmptyState
            icon={<svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v5.25a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 9v-5.25a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3v1.5m-3 0h3m-3 18.75h3" /></svg>}
            title="Unable to load devices"
            description={error}
            action={<button onClick={() => setItems([])} className="btn btn-primary">Retry</button>}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v5.25a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 9v-5.25a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3v1.5m-3 0h3m-3 18.75h3" /></svg>}
            title="No devices found"
            description="No devices have been registered yet."
            action={<button onClick={() => alert('Add device feature coming soon')} className="btn btn-primary">Add Device</button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/50">
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Device UUID</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Platform</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Last Seen</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Status</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((d: any) => (
                  <tr key={d.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{d.deviceUuid}</td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{d.platform ?? '-'}</td>
                    <td className="px-4 py-3 text-gray-600">{d.lastSeenAt ? new Date(d.lastSeenAt).toLocaleString() : '-'}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${d.lastSeenAt ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                        {d.lastSeenAt ? 'Online' : 'Offline'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button className="btn btn-ghost px-2 py-1 text-xs">View</button>
                    </td>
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
