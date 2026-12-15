import { useState } from 'react'
import { useForm } from 'react-hook-form'
import type { Category, NewProduct, Product, ProductDetails } from '../types'
import { errorMessage } from '../services/client'
import { ErrorAlert } from './Feedback'
import { Modal } from './Modal'

type Values = NewProduct
export function ProductForm({
  product,
  categories,
  onSave,
  onClose,
}: {
  product?: Product
  categories: Category[]
  onSave: (details: NewProduct | ProductDetails) => Promise<void>
  onClose: () => void
}) {
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    defaultValues: product ?? {
      name: '',
      sku: '',
      description: '',
      categoryId: 0,
      price: undefined,
      quantity: undefined,
      reorderThreshold: undefined,
    },
  })
  async function submit(values: Values) {
    setError('')
    const details = {
      name: values.name.trim(),
      description: values.description.trim(),
      sku: values.sku.trim(),
      categoryId: values.categoryId,
      price: values.price,
      reorderThreshold: values.reorderThreshold,
    }
    try {
      await onSave(
        product ? details : { ...details, quantity: values.quantity },
      )
    } catch (reason) {
      setError(errorMessage(reason))
    }
  }
  const nonNegativeInteger = (value: number) =>
    (Number.isInteger(value) && value >= 0 && value <= 2147483647) ||
    'Enter a non-negative whole number.'
  return (
    <Modal
      title={product ? 'Edit product' : 'Add product'}
      onClose={onClose}
      busy={isSubmitting}
    >
      <form onSubmit={handleSubmit(submit)} noValidate>
        <div className="modal-body">
          {error && <ErrorAlert message={error} />}
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label" htmlFor="product-name">
                Product name
              </label>
              <input
                id="product-name"
                className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                {...register('name', {
                  validate: (v) => !!v.trim() || 'Product name is required.',
                  maxLength: { value: 120, message: 'Maximum 120 characters.' },
                })}
              />
              {errors.name && (
                <div className="invalid-feedback">{errors.name.message}</div>
              )}
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="product-sku">
                SKU
              </label>
              <input
                id="product-sku"
                className={`form-control ${errors.sku ? 'is-invalid' : ''}`}
                {...register('sku', {
                  validate: (v) =>
                    /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(v.trim()) ||
                    'Enter a valid SKU (letters, numbers, ., _ or -).',
                })}
              />
              {errors.sku && (
                <div className="invalid-feedback">{errors.sku.message}</div>
              )}
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="product-description">
                Description
              </label>
              <textarea
                id="product-description"
                rows={2}
                className={`form-control ${errors.description ? 'is-invalid' : ''}`}
                {...register('description', {
                  validate: (v) => !!v.trim() || 'Description is required.',
                  maxLength: {
                    value: 1000,
                    message: 'Maximum 1000 characters.',
                  },
                })}
              />
              {errors.description && (
                <div className="invalid-feedback">
                  {errors.description.message}
                </div>
              )}
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="product-category">
                Category
              </label>
              <select
                id="product-category"
                className={`form-select ${errors.categoryId ? 'is-invalid' : ''}`}
                {...register('categoryId', {
                  valueAsNumber: true,
                  validate: (value) =>
                    categories.some((category) => category.id === value) ||
                    'Select a valid category.',
                })}
              >
                <option value="0">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <div className="invalid-feedback">
                  {errors.categoryId.message}
                </div>
              )}
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="product-price">
                Unit price ($)
              </label>
              <input
                id="product-price"
                type="number"
                step="0.01"
                min="0"
                className={`form-control ${errors.price ? 'is-invalid' : ''}`}
                {...register('price', {
                  valueAsNumber: true,
                  validate: (v) =>
                    (Number.isFinite(v) && v >= 0 && v <= 1000000000) ||
                    'Enter a valid non-negative price.',
                })}
              />
              {errors.price && (
                <div className="invalid-feedback">{errors.price.message}</div>
              )}
            </div>
            {!product && (
              <div className="col-md-6">
                <label className="form-label" htmlFor="product-quantity">
                  Initial quantity
                </label>
                <input
                  id="product-quantity"
                  type="number"
                  step="1"
                  min="0"
                  className={`form-control ${errors.quantity ? 'is-invalid' : ''}`}
                  {...register('quantity', {
                    valueAsNumber: true,
                    validate: nonNegativeInteger,
                  })}
                />
                {errors.quantity && (
                  <div className="invalid-feedback">
                    {errors.quantity.message}
                  </div>
                )}
              </div>
            )}
            <div className="col-md-6">
              <label className="form-label" htmlFor="product-threshold">
                Reorder threshold
              </label>
              <input
                id="product-threshold"
                type="number"
                step="1"
                min="0"
                className={`form-control ${errors.reorderThreshold ? 'is-invalid' : ''}`}
                {...register('reorderThreshold', {
                  valueAsNumber: true,
                  validate: nonNegativeInteger,
                })}
              />
              {errors.reorderThreshold && (
                <div className="invalid-feedback">
                  {errors.reorderThreshold.message}
                </div>
              )}
            </div>
          </div>
          {product && (
            <p className="form-text mt-3 mb-0">
              Use restock or withdraw to change inventory quantity.
            </p>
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
            {isSubmitting ? 'Saving...' : 'Save product'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
