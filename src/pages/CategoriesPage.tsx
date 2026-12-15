import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState, ErrorAlert, LoadingSpinner } from '../components/Feedback'
import { Modal } from '../components/Modal'
import { useInventory } from '../hooks/useInventory'
import { inventoryService } from '../services'
import { errorMessage } from '../services/client'
import type { Category } from '../types'

function CategoryForm({
  category,
  onClose,
  onSave,
}: {
  category?: Category
  onClose: () => void
  onSave: (name: string) => Promise<void>
}) {
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ name: string }>({
    defaultValues: { name: category?.name ?? '' },
  })
  async function submit(values: { name: string }) {
    setError('')
    try {
      await onSave(values.name.trim())
    } catch (reason) {
      setError(errorMessage(reason))
    }
  }
  return (
    <Modal
      title={category ? 'Edit category' : 'Add category'}
      onClose={onClose}
      busy={isSubmitting}
    >
      <form onSubmit={handleSubmit(submit)} noValidate>
        <div className="modal-body">
          {error && <ErrorAlert message={error} />}
          <label className="form-label" htmlFor="category-name">
            Category name
          </label>
          <input
            id="category-name"
            className={`form-control ${errors.name ? 'is-invalid' : ''}`}
            {...register('name', {
              validate: (v) => !!v.trim() || 'Category name is required.',
              maxLength: { value: 100, message: 'Maximum 100 characters.' },
            })}
          />
          {errors.name && (
            <div className="invalid-feedback">{errors.name.message}</div>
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
            {isSubmitting ? 'Saving...' : 'Save category'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
type Dialog =
  { kind: 'create' } | { kind: 'edit' | 'delete'; category: Category }
export function CategoriesPage() {
  const { products, categories, loading, error, refresh } = useInventory()
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const [notice, setNotice] = useState('')
  async function complete(message: string) {
    setDialog(null)
    setNotice(message)
    await refresh()
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">ORGANIZATION</div>
          <h1>Categories</h1>
          <p>Organize your products into useful groups.</p>
        </div>
        <button
          className="btn btn-primary"
          disabled={loading || !!error}
          onClick={() => setDialog({ kind: 'create' })}
        >
          <i className="bi bi-plus-lg me-2" />
          Add category
        </button>
      </div>
      {notice && (
        <div className="alert alert-success alert-dismissible" role="status">
          {notice}
          <button
            className="btn-close"
            aria-label="Dismiss"
            onClick={() => setNotice('')}
          />
        </div>
      )}
      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <>
          <ErrorAlert message={error} />
          <button
            className="btn btn-outline-primary"
            onClick={() => void refresh()}
          >
            Try again
          </button>
        </>
      ) : (
        <section className="card panel">
          <div className="panel-heading">
            <div>
              <h2>All categories</h2>
              <p>Categories currently in your inventory.</p>
            </div>
            <span className="count-pill">{categories.length} categories</span>
          </div>
          {!categories.length ? (
            <EmptyState>No categories yet. Add one to get started.</EmptyState>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle mb-0 inventory-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Products</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => (
                    <tr key={category.id}>
                      <td className="product-name">
                        <span className="category-icon">
                          <i className="bi bi-collection" />
                        </span>
                        {category.name}
                      </td>
                      <td>
                        {
                          products.filter((p) => p.categoryId === category.id)
                            .length
                        }
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn btn-sm btn-light"
                            aria-label={`Edit ${category.name}`}
                            onClick={() =>
                              setDialog({ kind: 'edit', category })
                            }
                          >
                            <i className="bi bi-pencil" />
                          </button>
                          <button
                            className="btn btn-sm btn-light text-danger"
                            aria-label={`Delete ${category.name}`}
                            onClick={() =>
                              setDialog({ kind: 'delete', category })
                            }
                          >
                            <i className="bi bi-trash3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
      {dialog?.kind === 'create' && (
        <CategoryForm
          onClose={() => setDialog(null)}
          onSave={async (name) => {
            await inventoryService.createCategory(name)
            await complete('Category created successfully.')
          }}
        />
      )}
      {dialog?.kind === 'edit' && (
        <CategoryForm
          category={dialog.category}
          onClose={() => setDialog(null)}
          onSave={async (name) => {
            await inventoryService.updateCategory(dialog.category.id, name)
            await complete('Category updated successfully.')
          }}
        />
      )}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete category"
          message={`Delete ${dialog.category.name}? Categories containing products cannot be deleted.`}
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            await inventoryService.deleteCategory(dialog.category.id)
            await complete('Category deleted successfully.')
          }}
        />
      )}
    </>
  )
}
