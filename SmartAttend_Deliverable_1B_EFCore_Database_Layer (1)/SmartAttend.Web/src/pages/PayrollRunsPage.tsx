import React from 'react'
import PageHeader from '../components/PageHeader'
import EmptyState from '../components/EmptyState'

export default function PayrollRunsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Pay Runs"
        description="View and manage payroll runs."
        actions={
          <button onClick={() => alert('Create payroll run feature coming soon')} className="btn btn-primary">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            New Pay Run
          </button>
        }
      />
      <div className="card">
        <EmptyState title="No pay runs yet" description="Create a new pay run to get started." action={<button onClick={() => alert('Create payroll run feature coming soon')} className="btn btn-primary">Create Pay Run</button>} />
      </div>
    </div>
  )
}
