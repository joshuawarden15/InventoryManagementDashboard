import type { Product } from '../types'
import { inventoryStatus } from '../utils/inventory'

export function InventoryStatusBadge({
  product,
}: {
  product: Pick<Product, 'quantity' | 'reorderThreshold'>
}) {
  const status = inventoryStatus(product)
  const color =
    status === 'In stock'
      ? 'success'
      : status === 'Low stock'
        ? 'warning'
        : 'danger'
  return (
    <span className={`status-badge status-${color}`}>
      <span aria-hidden="true">●</span> {status}
    </span>
  )
}
