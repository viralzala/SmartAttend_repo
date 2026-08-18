import React from 'react'

export function SkeletonCard() {
  return (
    <div className="card p-5">
      <div className="animate-pulse space-y-3">
        <div className="h-4 w-32 rounded bg-gray-200" />
        <div className="h-8 w-20 rounded bg-gray-200" />
        <div className="h-3 w-24 rounded bg-gray-200" />
      </div>
    </div>
  )
}

export function SkeletonTable({ rows = 8 }: { rows?: number }) {
  return (
    <div className="card overflow-hidden">
      <div className="animate-pulse space-y-4 p-4">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-12 rounded-xl bg-gray-100" />
        ))}
      </div>
    </div>
  )
}

export function SkeletonForm() {
  return (
    <div className="animate-pulse space-y-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div className="h-4 w-32 rounded bg-gray-200" />
          <div className="h-10 w-full rounded-lg bg-gray-100" />
        </div>
      ))}
    </div>
  )
}
