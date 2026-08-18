import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import Toast from './Toast'

interface ToastContextValue {
  toast: { message: string; type: 'success' | 'error' | 'info' | 'warning' } | null
  showToast: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void
  hideToast: () => void
}

const ToastContext = createContext<ToastContextValue>({ toast: null, showToast: () => {}, hideToast: () => {} })

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null)
  const hideToast = useCallback(() => setToast(null), [])
  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    setToast({ message, type })
  }, [])

  return (
    <ToastContext.Provider value={{ toast, showToast, hideToast }}>
      {children}
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
