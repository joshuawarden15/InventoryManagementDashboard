import type { InventoryService } from '../types'
import { categoriesApi } from './categories'
import { productsApi } from './products'
import { demoService } from './demo'

export const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'
export const inventoryService: InventoryService = isDemoMode
  ? demoService
  : { ...productsApi, ...categoriesApi }
