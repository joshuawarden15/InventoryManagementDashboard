import { useCallback, useEffect, useState } from 'react'
import { inventoryService } from '../services'
import { errorMessage } from '../services/client'
import type { Category, Product } from '../types'

export function useInventory() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    try {
      const [nextProducts, nextCategories] = await Promise.all([
        inventoryService.getProducts(),
        inventoryService.getCategories(),
      ])
      setProducts(nextProducts)
      setCategories(nextCategories)
      setError('')
    } catch (reason) {
      setError(errorMessage(reason))
    } finally {
      setLoading(false)
    }
  }, [])
  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    await load()
  }, [load])
  // The initial request synchronizes this view with the external inventory service.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
  }, [load])
  return { products, categories, loading, error, refresh }
}
