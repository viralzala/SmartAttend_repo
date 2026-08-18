import React, { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { useToast } from '../components/ToastContext'

type SettingsTab = 'general' | 'organization' | 'attendance' | 'payroll' | 'security'

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general')
  const [saving, setSaving] = useState(false)
  const toast = useToast()

  const handleSave = () => {
    setSaving(true)
    setTimeout(() => { toast.showToast('Settings saved successfully'); setSaving(false) }, 800)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Configure application preferences and system settings."
        actions={
          <button onClick={handleSave} disabled={saving} className="btn btn-primary">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <nav className="space-y-1">
            {[
              { key: 'general', label: 'General' },
              { key: 'organization', label: 'Organization' },
              { key: 'attendance', label: 'Attendance' },
              { key: 'payroll', label: 'Payroll' },
              { key: 'security', label: 'Security' },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as SettingsTab)}
                className={`w-full rounded-lg px-3 py-2 text-sm font-medium text-left transition-colors ${activeTab === tab.key ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="lg:col-span-3">
          <div className="card p-6">
            {activeTab === 'general' && (
              <div className="space-y-6">
                <h3 className="text-base font-semibold text-gray-900">General Settings</h3>
                <p className="text-sm text-gray-500">Configure basic application preferences.</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Application Name</label>
                    <input className="input" defaultValue="SmartAttend" />
                  </div>
                  <div>
                    <label className="label">Timezone</label>
                    <select className="select" defaultValue="Asia/Kolkata">
                      <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">America/New_York (EST)</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Date Format</label>
                    <select className="select" defaultValue="DD/MM/YYYY">
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Currency</label>
                    <select className="select" defaultValue="INR">
                      <option value="INR">INR (₹)</option>
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'organization' && (
              <div className="space-y-6">
                <h3 className="text-base font-semibold text-gray-900">Organization Settings</h3>
                <p className="text-sm text-gray-500">Manage company information and branding.</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Company Name</label>
                    <input className="input" defaultValue="Demo Organization" />
                  </div>
                  <div>
                    <label className="label">Industry</label>
                    <input className="input" placeholder="e.g. Technology" />
                  </div>
                  <div>
                    <label className="label">Company Size</label>
                    <select className="select" defaultValue="1-50">
                      <option value="1-50">1-50</option>
                      <option value="51-200">51-200</option>
                      <option value="201-500">201-500</option>
                      <option value="500+">500+</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Fiscal Year Start</label>
                    <input type="month" className="input" defaultValue="2024-04" />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'attendance' && (
              <div className="space-y-6">
                <h3 className="text-base font-semibold text-gray-900">Attendance Settings</h3>
                <p className="text-sm text-gray-500">Configure attendance policies and working hours.</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Work Hours Per Day</label>
                    <input type="number" className="input" defaultValue="8" />
                  </div>
                  <div>
                    <label className="label">Work Days Per Week</label>
                    <input type="number" className="input" defaultValue="5" />
                  </div>
                  <div>
                    <label className="label">Grace Period (minutes)</label>
                    <input type="number" className="input" defaultValue="15" />
                  </div>
                  <div>
                    <label className="label">Overtime Calculation</label>
                    <select className="select" defaultValue="daily">
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'payroll' && (
              <div className="space-y-6">
                <h3 className="text-base font-semibold text-gray-900">Payroll Settings</h3>
                <p className="text-sm text-gray-500">Configure payroll cycles and salary components.</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Payroll Cycle</label>
                    <select className="select" defaultValue="monthly">
                      <option value="monthly">Monthly</option>
                      <option value="biweekly">Bi-Weekly</option>
                      <option value="weekly">Weekly</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Pay Day</label>
                    <input type="number" className="input" defaultValue="30" />
                  </div>
                  <div>
                    <label className="label">Currency</label>
                    <select className="select" defaultValue="INR">
                      <option value="INR">INR</option>
                      <option value="USD">USD</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">PF Percentage</label>
                    <input type="number" className="input" defaultValue="12" />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6">
                <h3 className="text-base font-semibold text-gray-900">Security Settings</h3>
                <p className="text-sm text-gray-500">Manage authentication and security policies.</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Session Timeout (minutes)</label>
                    <input type="number" className="input" defaultValue="60" />
                  </div>
                  <div>
                    <label className="label">Password Policy</label>
                    <select className="select" defaultValue="standard">
                      <option value="standard">Standard</option>
                      <option value="strict">Strict</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="mfa" className="h-4 w-4 rounded border-gray-300 text-blue-600" defaultChecked />
                    <label htmlFor="mfa" className="text-sm text-gray-700">Enable Multi-Factor Authentication</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="sso" className="h-4 w-4 rounded border-gray-300 text-blue-600" />
                    <label htmlFor="sso" className="text-sm text-gray-700">Enable SSO</label>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
