import { describe, expect, it, vi } from 'vitest'
import { client } from '../services/client'
import { productsApi } from '../services/products'
import { demoService } from '../services/demo'
import type { Product } from '../types'

describe('inventory services', () => {
  it('fetches all pages rather than only the first page', async () => {
    const item = (id: number) =>
      ({
        id,
        name: `Product ${id}`,
        sku: `SKU-${id}`,
        description: 'Item',
        price: 1,
        quantity: 1,
        categoryId: 1,
        reorderThreshold: 0,
      }) satisfies Product
    const get = vi
      .spyOn(client, 'get')
      .mockResolvedValueOnce({
        data: {
          items: Array.from({ length: 100 }, (_, index) => item(index + 1)),
          page: 1,
          pageSize: 100,
          totalCount: 101,
        },
      })
      .mockResolvedValueOnce({
        data: { items: [item(101)], page: 2, pageSize: 100, totalCount: 101 },
      })
    const result = await productsApi.getProducts()
    expect(result).toHaveLength(101)
    expect(result[100].name).toBe('Product 101')
    expect(get).toHaveBeenLastCalledWith('/api/products', {
      params: { page: 2, pageSize: 100 },
    })
  })
  it('reports an incomplete product response rather than returning partial totals', async () => {
    vi.spyOn(client, 'get').mockResolvedValue({
      data: { items: [], totalCount: 1 },
    })
    await expect(productsApi.getProducts()).rejects.toThrow(
      'incomplete product list',
    )
  })
  it('persists demo adjustments and prevents withdrawing too much', async () => {
    await demoService.adjustProduct(1, 2, 'increase')
    expect((await demoService.getProduct(1)).quantity).toBe(34)
    await expect(demoService.adjustProduct(1, 35, 'decrease')).rejects.toThrow(
      'Insufficient inventory',
    )
    expect((await demoService.getProduct(1)).quantity).toBe(34)
  })
  it('prevents deleting categories that contain products', async () => {
    await expect(demoService.deleteCategory(1)).rejects.toThrow(
      'category is in use',
    )
    expect(await demoService.getCategories()).toHaveLength(4)
  })
})
