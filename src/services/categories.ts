import { client } from './client'
import type { Category } from '../types'

export const categoriesApi = {
  async getCategories() {
    return (await client.get<Category[]>('/api/categories')).data
  },
  async createCategory(name: string) {
    await client.post('/api/categories', { name })
  },
  async updateCategory(id: number, name: string) {
    await client.put(`/api/categories/${id}`, { name })
  },
  async deleteCategory(id: number) {
    await client.delete(`/api/categories/${id}`)
  },
}
