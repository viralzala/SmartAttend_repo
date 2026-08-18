import React, { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import { SkeletonTable } from '../components/Skeletons'
import EmptyState from '../components/EmptyState'
import Modal from '../components/Modal'
import { useToast } from '../components/ToastContext'
import { getDepartments } from '../api/organization'
import api from '../api/client'

export default function DepartmentsPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ code: '', name: '' })
  const [saving, setSaving] = useState(false)
  const toast = useToast()

  const load = () => {
    setLoading(true)
    getDepartments().then(r => setItems(r)).catch(() => setItems([])).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); setForm({ code: '', name: '' }); setModalOpen(true) }
  const openEdit = (item: any) => { setEditing(item); setForm({ code: item.code ?? '', name: item.name ?? '' }); setModalOpen(true) }

  const handleSave = async () => {
    if (!form.code.trim() || !form.name.trim()) { toast.showToast('Code and Name are required', 'error'); return }
    setSaving(true)
    try {
      if (editing) { await api.put(`/api/Organization/departments/${editing.id}`, form); toast.showToast('Updated') }
      else { await api.post('/api/Organization/departments', form); toast.showToast('Created') }
      setModalOpen(false); load()
    } catch { toast.showToast('Save failed', 'error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (item: any) => {
    if (!confirm('Delete this department?')) return
    try { await api.delete(`/api/Organization/departments/${item.id}`); toast.showToast('Deleted'); load() }
    catch { toast.showToast('Delete failed', 'error') }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Departments" description="Manage organizational departments." actions={<button onClick={openCreate} className="btn btn-primary"><svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>Add Department</button>} />
      <div className="card">
        {loading ? <SkeletonTable rows={5} /> : items.length === 0 ? (
          <EmptyState title="No departments" description="Add your first department." action={<button onClick={openCreate} className="btn btn-primary">Add Department</button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b border-gray-200 bg-gray-50/50"><th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Code</th><th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Name</th><th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Actions</th></tr></thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((d: any) => (
                  <tr key={d.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{d.code}</td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{d.name}</td>
                    <td className="px-4 py-3"><div className="flex gap-1"><button onClick={() => openEdit(d)} className="btn btn-ghost px-2 py-1 text-xs">Edit</button><button onClick={() => handleDelete(d)} className="btn btn-ghost px-2 py-1 text-xs text-red-600 hover:bg-red-50">Delete</button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Department' : 'Add Department'} footer={<><button onClick={() => setModalOpen(false)} disabled={saving} className="btn btn-secondary">Cancel</button><button onClick={handleSave} disabled={saving} className="btn btn-primary">{saving ? 'Saving...' : 'Save'}</button></>}>
        <div className="space-y-4"><div><label className="label">Code <span className="text-red-500">*</span></label><input className="input" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} /></div><div><label className="label">Name <span className="text-red-500">*</span></label><input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div></div>
      </Modal>
    </div>
  )
}
