import React from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopHeader from './TopHeader'
import { ToastProvider } from './ToastContext'

export default function Layout({ children }: { children?: React.ReactNode }) {
  return (
    <ToastProvider>
      <div className="min-h-screen flex bg-gray-50">
        <Sidebar />
        <div className="flex flex-1 flex-col transition-all duration-300 md:ml-64">
          <TopHeader />
          <main className="flex-1 overflow-y-auto p-6">
            {children || <Outlet />}
          </main>
        </div>
      </div>
    </ToastProvider>
  )
}
