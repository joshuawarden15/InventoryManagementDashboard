import type { ReactNode } from 'react'

export function LoadingSpinner() {
  return (
    <div className="loading-state" role="status">
      <span
        className="spinner-border spinner-border-sm me-2"
        aria-hidden="true"
      />
      Loading inventory...
    </div>
  )
}
export function ErrorAlert({ message }: { message: string }) {
  return (
    <div className="alert alert-danger" role="alert">
      <i className="bi bi-exclamation-circle me-2" />
      {message}
    </div>
  )
}
export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="empty-state">
      <i className="bi bi-inbox" aria-hidden="true" />
      <p className="mb-0 mt-2">{children}</p>
    </div>
  )
}
