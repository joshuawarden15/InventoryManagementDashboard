import { useState } from 'react'
import { useForm } from 'react-hook-form'
import type { Product } from '../types'
import { errorMessage } from '../services/client'
import { ErrorAlert } from './Feedback'
import { Modal } from './Modal'

export function InventoryAdjustmentModal({
  product,
  direction,
  onSubmit,
  onClose,
}: {
  product: Product
  direction: 'increase' | 'decrease'
  onSubmit: (quantity: number) => Promise<void>
  onClose: () => void
}) {
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ quantity: number }>()
  async function submit(values: { quantity: number }) {
    setError('')
    try {
      await onSubmit(values.quantity)
    } catch (reason) {
      setError(errorMessage(reason))
    }
  }
  const label = direction === 'increase' ? 'Restock' : 'Withdraw'
  return (
    <Modal title={`${label} inventory`} onClose={onClose} busy={isSubmitting}>
      <form onSubmit={handleSubmit(submit)} noValidate>
        <div className="modal-body">
          {error && <ErrorAlert message={error} />}
          <p>
            <strong>{product.name}</strong>
            <br />
            <span className="text-secondary">
              Currently available: {product.quantity}
            </span>
          </p>
          <label className="form-label" htmlFor="adjust-quantity">
            Quantity
          </label>
          <input
            id="adjust-quantity"
            type="number"
            min="1"
            step="1"
            className={`form-control ${errors.quantity ? 'is-invalid' : ''}`}
            {...register('quantity', {
              valueAsNumber: true,
              required: 'Enter a quantity.',
              validate: (value) =>
                (Number.isInteger(value) && value > 0 && value <= 2147483647) ||
                'Enter a positive whole number.',
            })}
          />
          {errors.quantity && (
            <div className="invalid-feedback">{errors.quantity.message}</div>
          )}
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-light"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : label}
          </button>
        </div>
      </form>
    </Modal>
  )
}
