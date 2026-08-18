import React, { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import { SkeletonTable, SkeletonCard } from '../components/Skeletons'
import EmptyState from '../components/EmptyState'
import Modal from '../components/Modal'
import { useToast } from '../components/ToastContext'
import { getBranches, getDepartments, getDesignations } from '../api/organization'
import api from '../api/client'

type Tab = 'branches' | 'departments' | 'designations'

export default function OrganizationPage() {
  const [tab, setTab] = useState<Tab>('branches')
  const [branches, setBranches] = useState<any[]>([])
  const [departments, setDepartments] = useState<any[]>([])
  const [designations, setDesignations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ code: '', name: '' })
  const [saving, setSaving] = useState(false)
  const toast = useToast()

  const load = () => {
    setLoading(true)
    Promise.all([
      getBranches().catch(() => []),
      getDepartments().catch(() => []),
      getDesignations().catch(() => []),
    ])
      .then(([b, d, s]) => { setBranches(b); setDepartments(d); setDesignations(s) })
      .catch(() => setError('Unable to load organization data.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openCreate = () => {
    setEditing(null)
    setForm({ code: '', name: '' })
    setModalOpen(true)
  }

  const openEdit = (item: any) => {
    setEditing(item)
    setForm({ code: item.code ?? '', name: item.name ?? '' })
    setModalOpen(true)
  }

  const handleSave = async () => {
    if (!form.code.trim() || !form.name.trim()) { toast.showToast('Code and Name are required', 'error'); return }
    setSaving(true)
    try {
      const endpoint = tab === 'branches' ? '/api/Organization/branches' : tab === 'departments' ? '/api/Organization/departments' : '/api/Organization/designations'
      if (editing) {
        await api.put(`${endpoint}/${editing.id}`, form)
        toast.showToast('Updated successfully')
      } else {
        await api.post(endpoint, form)
        toast.showToast('Created successfully')
      }
      setModalOpen(false)
      load()
    } catch { toast.showToast('Save failed', 'error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (item: any) => {
    if (!confirm('Are you sure you want to delete this record?')) return
    try {
      const endpoint = tab === 'branches' ? '/api/Organization/branches' : tab === 'departments' ? '/api/Organization/departments' : '/api/Organization/designations'
      await api.delete(`${endpoint}/${item.id}`)
      toast.showToast('Deleted successfully')
      load()
    } catch { toast.showToast('Delete failed', 'error') }
  }

  const currentData = tab === 'branches' ? branches : tab === 'departments' ? departments : designations
  const columns = tab === 'branches'
    ? ['Code', 'Name', 'City', 'State', 'Country', 'Actions']
    : ['Code', 'Name', 'Actions']

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organization"
        description="Manage branches, departments, and designations."
        actions={<button onClick={openCreate} className="btn btn-primary"><svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>Add {tab === 'branches' ? 'Branch' : tab === 'departments' ? 'Department' : 'Designation'}</button>}
      />

      <div className="card">
        <div className="flex border-b border-gray-200">
          {(['branches', 'departments', 'designations'] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`relative px-6 py-3 text-sm font-medium transition-colors ${tab === t ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
              {tab === t && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
            </button>
          ))}
        </div>

        {loading ? (
          <SkeletonTable rows={6} />
        ) : error ? (
          <EmptyState title="Unable to load data" description={error} action={<button onClick={load} className="btn btn-primary">Retry</button>} />
        ) : currentData.length === 0 ? (
          <EmptyState title={`No ${tab} found`} description={`There are no ${tab} yet.`} action={<button onClick={openCreate} className="btn btn-primary">Add {tab.slice(0, -1)}</button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/50">
                  {columns.map(col => <th key={col} className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">{col}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {currentData.map((item: any) => (
                  <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{item.code}</td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{item.name}</td>
                    {tab === 'branches' && <>
                      <td className="px-4 py-3 text-gray-600">{item.city ?? '-'}</td>
                      <td className="px-4 py-3 text-gray-600">{item.state ?? '-'}</td>
                      <td className="px-4 py-3 text-gray-600">{item.countryCode ?? '-'}</td>
                    </>}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(item)} className="btn btn-ghost px-2 py-1 text-xs">Edit</button>
                        <button onClick={() => handleDelete(item)} className="btn btn-ghost px-2 py-1 text-xs text-red-600 hover:bg-red-50">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit ${tab.slice(0, -1)}` : `Add ${tab.slice(0, -1)}`} footer={
        <>
          <button onClick={() => setModalOpen(false)} disabled={saving} className="btn btn-secondary">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn btn-primary">{saving ? 'Saving...' : 'Save'}</button>
        </>
      }>
        <div className="space-y-4">
          <div>
            <label className="label">Code <span className="text-red-500">*</span></label>
            <input className="input" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="e.g. ENG" />
          </div>
          <div>
            <label className="label">Name <span className="text-red-500">*</span></label>
            <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Engineering" />
          </div>
        </div>
      </Modal>
    </div>
  )
}
