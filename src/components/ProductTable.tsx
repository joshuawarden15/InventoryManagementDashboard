import type { Category, Product } from '../types'
import { currency } from '../utils/inventory'
import { InventoryStatusBadge } from './InventoryStatusBadge'
import { EmptyState } from './Feedback'

interface Props {
  products: Product[]
  categories: Category[]
  onView?: (product: Product) => void
  onEdit?: (product: Product) => void
  onDelete?: (product: Product) => void
  onAdjust?: (product: Product, direction: 'increase' | 'decrease') => void
  lowStock?: boolean
}
export function ProductTable({
  products,
  categories,
  onView,
  onEdit,
  onDelete,
  onAdjust,
  lowStock = false,
}: Props) {
  if (!products.length)
    return (
      <EmptyState>
        {lowStock
          ? 'No products need attention.'
          : 'No products found. Try adjusting your filters or add a product.'}
      </EmptyState>
    )
  return (
    <div className="table-responsive">
      <table className="table align-middle mb-0 inventory-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>SKU</th>
            {!lowStock && (
              <>
                <th>Category</th>
                <th>Unit price</th>
              </>
            )}
            <th>Quantity</th>
            <th>Reorder point</th>
            <th>Status</th>
            {!lowStock && <th className="text-end">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td className="product-name">{product.name}</td>
              <td className="text-secondary">{product.sku}</td>
              {!lowStock && (
                <>
                  <td>
                    {categories.find(
                      (category) => category.id === product.categoryId,
                    )?.name ?? 'Unknown category'}
                  </td>
                  <td>{currency(product.price)}</td>
                </>
              )}
              <td>{product.quantity.toLocaleString()}</td>
              <td>{product.reorderThreshold.toLocaleString()}</td>
              <td>
                <InventoryStatusBadge product={product} />
              </td>
              {!lowStock && (
                <td>
                  <div className="action-buttons">
                    <button
                      className="btn btn-sm btn-light"
                      title="View details"
                      aria-label={`View ${product.name}`}
                      onClick={() => onView?.(product)}
                    >
                      <i className="bi bi-eye" />
                    </button>
                    <button
                      className="btn btn-sm btn-light"
                      title="Edit product"
                      aria-label={`Edit ${product.name}`}
                      onClick={() => onEdit?.(product)}
                    >
                      <i className="bi bi-pencil" />
                    </button>
                    <button
                      className="btn btn-sm btn-light"
                      title="Restock"
                      aria-label={`Restock ${product.name}`}
                      onClick={() => onAdjust?.(product, 'increase')}
                    >
                      <i className="bi bi-plus-lg" />
                    </button>
                    <button
                      className="btn btn-sm btn-light"
                      title="Withdraw"
                      aria-label={`Withdraw ${product.name}`}
                      onClick={() => onAdjust?.(product, 'decrease')}
                    >
                      <i className="bi bi-dash-lg" />
                    </button>
                    <button
                      className="btn btn-sm btn-light text-danger"
                      title="Delete product"
                      aria-label={`Delete ${product.name}`}
                      onClick={() => onDelete?.(product)}
                    >
                      <i className="bi bi-trash3" />
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
