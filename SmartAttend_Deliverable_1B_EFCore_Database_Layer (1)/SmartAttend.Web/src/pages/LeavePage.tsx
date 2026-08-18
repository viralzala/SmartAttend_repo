import React, { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import { SkeletonTable } from '../components/Skeletons'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/ToastContext'

export default function LeavePage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const toast = useToast()

  useEffect(() => {
    setLoading(true)
    setTimeout(() => { setItems([]); setLoading(false) }, 800)
  }, [])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leave"
        description="Manage employee leave requests and approvals."
        actions={
          <button onClick={() => alert('Leave request feature coming soon')} className="btn btn-primary">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            New Request
          </button>
        }
      />

      <div className="card">
        <div className="flex border-b border-gray-200">
          {['requests', 'types', 'approvals'].map(tab => (
            <button key={tab} className={`relative px-6 py-3 text-sm font-medium capitalize ${tab === 'requests' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
              {tab}
              {tab === 'requests' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
            </button>
          ))}
        </div>
        {loading ? (
          <SkeletonTable rows={5} />
        ) : (
          <EmptyState title="No leave requests" description="There are no leave requests yet." action={<button onClick={() => alert('Leave request feature coming soon')} className="btn btn-primary">New Request</button>} />
        )}
      </div>
    </div>
  )
}
