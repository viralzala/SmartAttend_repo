import React from 'react'
import PageHeader from '../components/PageHeader'
import EmptyState from '../components/EmptyState'

export default function LeaveTypesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Leave Types"
        description="Configure leave types and policies."
        actions={
          <button onClick={() => alert('Add leave type feature coming soon')} className="btn btn-primary">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            Add Leave Type
          </button>
        }
      />
      <div className="card">
        <EmptyState title="No leave types" description="Configure leave types for your organization." />
      </div>
    </div>
  )
}
