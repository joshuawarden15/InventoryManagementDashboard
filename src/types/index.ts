export interface Category {
  id: number
  name: string
}

export interface Product {
  id: number
  name: string
  description: string
  sku: string
  price: number
  quantity: number
  categoryId: number
  reorderThreshold: number
}

export type ProductDetails = Omit<Product, 'id' | 'quantity'>
export type NewProduct = ProductDetails & { quantity: number }
export interface Page<T> {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
}

export interface InventoryService {
  getProducts(): Promise<Product[]>
  getProduct(id: number): Promise<Product>
  createProduct(product: NewProduct): Promise<void>
  updateProduct(id: number, product: ProductDetails): Promise<void>
  deleteProduct(id: number): Promise<void>
  adjustProduct(
    id: number,
    quantity: number,
    direction: 'increase' | 'decrease',
  ): Promise<void>
  getCategories(): Promise<Category[]>
  createCategory(name: string): Promise<void>
  updateCategory(id: number, name: string): Promise<void>
  deleteCategory(id: number): Promise<void>
}
