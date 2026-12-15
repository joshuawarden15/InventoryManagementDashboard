import { useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { ErrorAlert, LoadingSpinner } from '../components/Feedback'
import { InventoryAdjustmentModal } from '../components/InventoryAdjustmentModal'
import { InventoryStatusBadge } from '../components/InventoryStatusBadge'
import { Modal } from '../components/Modal'
import { Pagination } from '../components/Pagination'
import { ProductForm } from '../components/ProductForm'
import { ProductTable } from '../components/ProductTable'
import { useInventory } from '../hooks/useInventory'
import { inventoryService } from '../services'
import { errorMessage } from '../services/client'
import type { Product } from '../types'
import { currency } from '../utils/inventory'

type Dialog =
  | { kind: 'create' }
  | { kind: 'edit' | 'delete' | 'view'; product: Product }
  | { kind: 'adjust'; product: Product; direction: 'increase' | 'decrease' }
const pageSize = 10
export function ProductsPage() {
  const { products, categories, loading, error, refresh } = useInventory()
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(1)
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')
  const [viewLoading, setViewLoading] = useState(false)
  const filtered = products.filter((p) => {
    const term = search.trim().toLowerCase()
    return (
      (!term ||
        p.name.toLowerCase().includes(term) ||
        p.sku.toLowerCase().includes(term)) &&
      (!category || p.categoryId === Number(category))
    )
  })
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pages)
  async function complete(message: string) {
    setDialog(null)
    setNotice(message)
    setActionError('')
    await refresh()
  }
  async function view(product: Product) {
    setActionError('')
    setViewLoading(true)
    try {
      setDialog({
        kind: 'view',
        product: await inventoryService.getProduct(product.id),
      })
    } catch (reason) {
      setActionError(errorMessage(reason))
    } finally {
      setViewLoading(false)
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">INVENTORY</div>
          <h1>Products</h1>
          <p>Manage your products and keep stock up to date.</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setDialog({ kind: 'create' })}
          disabled={loading || !!error}
        >
          <i className="bi bi-plus-lg me-2" />
          Add product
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
      {actionError && <ErrorAlert message={actionError} />}
      {loading || viewLoading ? (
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
              <h2>Product inventory</h2>
              <p>Search, filter, and manage your catalog.</p>
            </div>
            <span className="count-pill">{filtered.length} products</span>
          </div>
          <div className="filters">
            <div className="search-field">
              <i className="bi bi-search" aria-hidden="true" />
              <input
                className="form-control"
                aria-label="Search products"
                placeholder="Search by name or SKU..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
              />
            </div>
            <select
              className="form-select category-filter"
              aria-label="Filter by category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value)
                setPage(1)
              }}
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
          <ProductTable
            products={filtered.slice(
              (currentPage - 1) * pageSize,
              currentPage * pageSize,
            )}
            categories={categories}
            onView={(p) => void view(p)}
            onEdit={(p) => setDialog({ kind: 'edit', product: p })}
            onDelete={(p) => setDialog({ kind: 'delete', product: p })}
            onAdjust={(p, direction) =>
              setDialog({ kind: 'adjust', product: p, direction })
            }
          />
          <Pagination
            page={currentPage}
            pages={pages}
            total={filtered.length}
            onChange={setPage}
          />
        </section>
      )}
      {dialog?.kind === 'create' && (
        <ProductForm
          categories={categories}
          onClose={() => setDialog(null)}
          onSave={async (details) => {
            if (!('quantity' in details))
              throw new Error('Initial quantity is required.')
            await inventoryService.createProduct(details)
            await complete('Product created successfully.')
          }}
        />
      )}
      {dialog?.kind === 'edit' && (
        <ProductForm
          product={dialog.product}
          categories={categories}
          onClose={() => setDialog(null)}
          onSave={async (details) => {
            await inventoryService.updateProduct(dialog.product.id, details)
            await complete('Product updated successfully.')
          }}
        />
      )}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete product"
          message={`Delete ${dialog.product.name}? This action cannot be undone.`}
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            await inventoryService.deleteProduct(dialog.product.id)
            await complete('Product deleted successfully.')
          }}
        />
      )}
      {dialog?.kind === 'adjust' && (
        <InventoryAdjustmentModal
          product={dialog.product}
          direction={dialog.direction}
          onClose={() => setDialog(null)}
          onSubmit={async (quantity) => {
            await inventoryService.adjustProduct(
              dialog.product.id,
              quantity,
              dialog.direction,
            )
            await complete('Inventory updated successfully.')
          }}
        />
      )}
      {dialog?.kind === 'view' && (
        <Modal title="Product details" onClose={() => setDialog(null)}>
          <div className="modal-body">
            <h3 className="fs-5">{dialog.product.name}</h3>
            <p className="text-secondary">{dialog.product.description}</p>
            <dl className="details-grid">
              <dt>SKU</dt>
              <dd>{dialog.product.sku}</dd>
              <dt>Category</dt>
              <dd>
                {categories.find((c) => c.id === dialog.product.categoryId)
                  ?.name ?? 'Unknown category'}
              </dd>
              <dt>Unit price</dt>
              <dd>{currency(dialog.product.price)}</dd>
              <dt>Quantity</dt>
              <dd>{dialog.product.quantity}</dd>
              <dt>Reorder point</dt>
              <dd>{dialog.product.reorderThreshold}</dd>
              <dt>Status</dt>
              <dd>
                <InventoryStatusBadge product={dialog.product} />
              </dd>
            </dl>
          </div>
          <div className="modal-footer">
            <button className="btn btn-light" onClick={() => setDialog(null)}>
              Close
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
