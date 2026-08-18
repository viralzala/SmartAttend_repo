import React, { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { logout, getUser } from '../api/auth'

const icon = (path: string) => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d={path} />
  </svg>
)

const ICONS = {
  dashboard: 'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v2.25c0 .621-.504 1.125-1.125 1.125h-2.25A1.125 1.125 0 013 15.375v-2.25zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.996 3 21.5 3.504 21.5 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z',
  employees: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.501 4.501 0 00-7.642-7.643 4.5 4.5 0 00-.952 4.121A9.38 9.38 0 0015 19.128zm0 0a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.501 4.501 0 00-7.642-7.643 4.5 4.5 0 00-.952 4.121A9.38 9.38 0 0015 19.128z',
  attendance: 'M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z',
  leave: 'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5',
  payroll: 'M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  reports: 'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v2.25c0 .621-.504 1.125-1.125 1.125h-2.25A1.125 1.125 0 013 15.375v-2.25zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.996 3 21.5 3.504 21.5 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z',
  users: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.501 4.501 0 00-7.642-7.643 4.5 4.5 0 00-.952 4.121A9.38 9.38 0 0015 19.128zm0 0a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.501 4.501 0 00-7.642-7.643 4.5 4.5 0 00-.952 4.121A9.38 9.38 0 0015 19.128z',
  roles: 'M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z',
  settings: 'M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003 1.008c-.253.255-.427.577-.476.908-.063.425-.16.847-.285 1.258l-.3.957c-.078.25-.242.465-.464.553-.22.088-.464.077-.68-.018l-1.654-.891c-.169-.092-.35-.142-.532-.142h-.028c-.182 0-.363.05-.532.142l-1.654.891a1.125 1.125 0 00-.68.018c-.222.088-.386.303-.464.553l-.3.957c-.125.411-.222.833-.285 1.258-.05.33-.223.653-.476.908l-1.003 1.008a1.125 1.125 0 01-1.37-.49l-1.217-.456c-.355-.133-.75-.072-1.075.124a3.122 3.122 0 01-.22.127c-.332.183-.582.495-.645.87l-.213 1.281zM15 12a3 3 0 11-6 0 3 3 0 016 0z',
  devices: 'M10.5 1.5H8.25A2.25 2.25 0 006 3.75v5.25a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 9v-5.25a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3v1.5m-3 0h3m-3 18.75h3',
  biometric: 'M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.25h15.002c.966 0 1.75-.784 1.75-1.75V18a5.25 5.25 0 00-5.25-5.25h-8.25A5.25 5.25 0 002.25 18v.25c0 .966.784 1.75 1.75 1.75z',
  locations: 'M15 10.5a3 3 0 11-6 0 3 3 0 016 0z',
  organization: 'M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75',
  logout: 'M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9',
}

interface NavItem {
  label: string
  path?: string
  icon?: keyof typeof ICONS
  children?: { label: string; path: string }[]
  group?: string
}

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: 'MAIN',
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
    ],
  },
  {
    label: 'PEOPLE',
    items: [
      { label: 'Employees', path: '/employees', icon: 'employees' },
      { label: 'Departments', path: '/departments', icon: 'users' },
      { label: 'Designations', path: '/designations', icon: 'roles' },
      { label: 'Organization', path: '/organization', icon: 'organization' },
    ],
  },
  {
    label: 'ATTENDANCE',
    items: [
      { label: 'Attendance', path: '/attendance', icon: 'attendance' },
      { label: 'Devices', path: '/devices', icon: 'devices' },
      { label: 'Biometric', path: '/biometric', icon: 'biometric' },
      { label: 'Locations', path: '/locations', icon: 'locations' },
    ],
  },
  {
    label: 'LEAVE',
    items: [
      { label: 'Leave', path: '/leave', icon: 'leave' },
      { label: 'Leave Types', path: '/leave-types', icon: 'roles' },
    ],
  },
  {
    label: 'PAYROLL',
    items: [
      { label: 'Payroll', path: '/payroll', icon: 'payroll' },
      { label: 'Pay Runs', path: '/payroll/runs', icon: 'reports' },
    ],
  },
  {
    label: 'REPORTS',
    items: [
      { label: 'Reports', path: '/reports', icon: 'reports' },
    ],
  },
  {
    label: 'ADMINISTRATION',
    items: [
      { label: 'Users', path: '/users', icon: 'users' },
      { label: 'Roles', path: '/roles', icon: 'roles' },
      { label: 'Settings', path: '/settings', icon: 'settings' },
    ],
  },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const user = getUser()

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-gray-200 bg-white transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      <div className="flex h-16 items-center justify-between border-b border-gray-200 px-4">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
            </div>
            <span className="text-lg font-bold text-gray-900">SmartAttend</span>
          </div>
        )}
        {collapsed && (
          <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
            </svg>
          </div>
        )}
        <button
          onClick={() => setCollapsed(c => !c)}
          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            {collapsed ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M18.75 19.5l-7.5-7.5 7.5-7.5" />
            )}
          </svg>
        </button>
      </div>

      {!collapsed && (
        <div className="border-b border-gray-200 px-4 py-3">
          <p className="text-xs font-medium text-gray-500">Organization</p>
          <p className="text-sm font-semibold text-gray-900">Demo Organization</p>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto py-4">
        {NAV_GROUPS.map(group => (
          <div key={group.label} className="mb-6">
            {!collapsed && (
              <p className="px-4 mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                {group.label}
              </p>
            )}
            <ul className="space-y-1 px-2">
              {group.items.map(item => {
                const isActive = item.path && location.pathname.startsWith(item.path)
                return (
                  <li key={item.label}>
                    <NavLink
                      to={item.path || '#'}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                      }`}
                      title={collapsed ? item.label : undefined}
                    >
                      {item.icon && (
                        <span className={isActive ? 'text-blue-700' : 'text-gray-400'}>
                          {icon(ICONS[item.icon])}
                        </span>
                      )}
                      {!collapsed && item.label}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-gray-200 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
            {user?.username?.[0]?.toUpperCase() ?? 'U'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user?.username ?? 'User'}</p>
              <p className="text-xs text-gray-500 truncate">{user?.role ?? 'Admin'}</p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={() => { logout(); window.location.href = '/login' }}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              title="Logout"
            >
              {icon(ICONS.logout)}
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}
