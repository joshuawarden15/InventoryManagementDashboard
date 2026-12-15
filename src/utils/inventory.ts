import type { Product } from '../types'

export function inventoryStatus(
  product: Pick<Product, 'quantity' | 'reorderThreshold'>,
) {
  if (product.quantity === 0) return 'Out of stock'
  if (product.quantity <= product.reorderThreshold) return 'Low stock'
  return 'In stock'
}

export const currency = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
    value,
  )
