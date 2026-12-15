import type {
  Category,
  InventoryService,
  NewProduct,
  Product,
  ProductDetails,
} from '../types'

const key = 'inventory-dashboard-demo-v1'
const names = ['Electronics', 'Office supplies', 'Furniture', 'Accessories']
const productNames = [
  'Wireless Mouse',
  'USB-C Hub',
  'Mechanical Keyboard',
  'Monitor Stand',
  'Notebook Set',
  'Desk Organizer',
  'Gel Pen Pack',
  'File Folders',
  'Task Chair',
  'Standing Desk',
  'Bookshelf',
  'Desk Lamp',
  'Laptop Sleeve',
  'Cable Kit',
  'Webcam Cover',
]
interface DemoData {
  products: Product[]
  categories: Category[]
  nextProductId: number
  nextCategoryId: number
}
function initialData(): DemoData {
  const categories = names.map((name, index) => ({ id: index + 1, name }))
  const products = productNames.map((name, index) => ({
    id: index + 1,
    name,
    description: `Fictional ${name.toLowerCase()} for demonstration.`,
    sku: `DEMO-${String(index + 1).padStart(3, '0')}`,
    price: [24.99, 39.5, 79, 45, 12, 18, 8, 15, 199, 399, 129, 34, 29, 14, 6][
      index
    ],
    quantity: [32, 5, 14, 0, 40, 8, 25, 4, 7, 3, 10, 0, 16, 5, 22][index],
    categoryId: Math.min(Math.floor(index / 4) + 1, 4),
    reorderThreshold: 5,
  }))
  return { products, categories, nextProductId: 16, nextCategoryId: 5 }
}
function read(): DemoData {
  const saved = localStorage.getItem(key)
  return saved ? (JSON.parse(saved) as DemoData) : initialData()
}
function save(data: DemoData) {
  localStorage.setItem(key, JSON.stringify(data))
}
function findProduct(data: DemoData, id: number) {
  const product = data.products.find((item) => item.id === id)
  if (!product) throw new Error('Product not found.')
  return product
}
function validateProduct(data: DemoData, product: ProductDetails, id?: number) {
  if (!data.categories.some((category) => category.id === product.categoryId))
    throw new Error('Category does not exist.')
  if (
    data.products.some(
      (item) =>
        item.id !== id && item.sku.toUpperCase() === product.sku.toUpperCase(),
    )
  ) {
    throw new Error('A product with this SKU already exists.')
  }
}
export const demoService: InventoryService = {
  async getProducts() {
    return read().products
  },
  async getProduct(id) {
    return findProduct(read(), id)
  },
  async createProduct(product: NewProduct) {
    const data = read()
    validateProduct(data, product)
    data.products.push({
      ...product,
      sku: product.sku.toUpperCase(),
      id: data.nextProductId++,
    })
    save(data)
  },
  async updateProduct(id, product) {
    const data = read()
    const existing = findProduct(data, id)
    validateProduct(data, product, id)
    Object.assign(existing, product, { sku: product.sku.toUpperCase() })
    save(data)
  },
  async deleteProduct(id) {
    const data = read()
    findProduct(data, id)
    data.products = data.products.filter((item) => item.id !== id)
    save(data)
  },
  async adjustProduct(id, quantity, direction) {
    const data = read()
    const product = findProduct(data, id)
    if (!Number.isInteger(quantity) || quantity <= 0)
      throw new Error('Adjustment quantity must be greater than zero.')
    const next =
      product.quantity + (direction === 'increase' ? quantity : -quantity)
    if (next < 0) throw new Error('Insufficient inventory.')
    if (next > 2147483647)
      throw new Error('Inventory quantity would exceed the maximum.')
    product.quantity = next
    save(data)
  },
  async getCategories() {
    return read().categories
  },
  async createCategory(name) {
    const data = read()
    data.categories.push({ id: data.nextCategoryId++, name: name.trim() })
    save(data)
  },
  async updateCategory(id, name) {
    const data = read()
    const category = data.categories.find((item) => item.id === id)
    if (!category) throw new Error('Category not found.')
    category.name = name.trim()
    save(data)
  },
  async deleteCategory(id) {
    const data = read()
    if (!data.categories.some((item) => item.id === id))
      throw new Error('Category not found.')
    if (data.products.some((item) => item.categoryId === id))
      throw new Error('The category is in use.')
    data.categories = data.categories.filter((item) => item.id !== id)
    save(data)
  },
}
