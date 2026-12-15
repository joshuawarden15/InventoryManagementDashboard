import { client } from './client'
import type { NewProduct, Page, Product, ProductDetails } from '../types'

export const productsApi = {
  async getProducts(): Promise<Product[]> {
    const products: Product[] = []
    let page = 1
    let totalCount: number
    do {
      const { data } = await client.get<Page<Product>>('/api/products', {
        params: { page, pageSize: 100 },
      })
      if (
        !Array.isArray(data.items) ||
        !Number.isInteger(data.totalCount) ||
        data.totalCount < 0
      ) {
        throw new Error('The API returned an invalid product page.')
      }
      products.push(...data.items)
      totalCount = data.totalCount
      if (data.items.length === 0 && products.length < totalCount) {
        throw new Error(
          'The API returned an incomplete product list. Please try again.',
        )
      }
      page++
    } while (products.length < totalCount)
    return products
  },
  async getProduct(id: number) {
    return (await client.get<Product>(`/api/products/${id}`)).data
  },
  async createProduct(product: NewProduct) {
    await client.post('/api/products', product)
  },
  async updateProduct(id: number, product: ProductDetails) {
    await client.put(`/api/products/${id}`, product)
  },
  async deleteProduct(id: number) {
    await client.delete(`/api/products/${id}`)
  },
  async adjustProduct(
    id: number,
    quantity: number,
    direction: 'increase' | 'decrease',
  ) {
    await client.post(`/api/products/${id}/${direction}`, { quantity })
  },
}
