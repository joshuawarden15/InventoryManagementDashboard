import { useState } from 'react'
import { errorMessage } from '../services/client'
import { ErrorAlert } from './Feedback'
import { Modal } from './Modal'

export function ConfirmDialog({
  title,
  message,
  onConfirm,
  onClose,
}: {
  title: string
  message: string
  onConfirm: () => Promise<void>
  onClose: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function confirm() {
    setBusy(true)
    setError('')
    try {
      await onConfirm()
    } catch (reason) {
      setError(errorMessage(reason))
      setBusy(false)
    }
  }
  return (
    <Modal title={title} onClose={onClose} busy={busy}>
      <div className="modal-body">
        {error && <ErrorAlert message={error} />}
        <p className="mb-0">{message}</p>
      </div>
      <div className="modal-footer">
        <button className="btn btn-light" disabled={busy} onClick={onClose}>
          Cancel
        </button>
        <button
          className="btn btn-danger"
          disabled={busy}
          onClick={() => void confirm()}
        >
          {busy ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </Modal>
  )
}
