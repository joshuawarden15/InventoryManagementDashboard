import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { DashboardPage } from '../pages/DashboardPage'
import { ProductsPage } from '../pages/ProductsPage'
import { ProductForm } from '../components/ProductForm'
import { InventoryAdjustmentModal } from '../components/InventoryAdjustmentModal'
import { inventoryStatus } from '../utils/inventory'
import { errorMessage } from '../services/client'
import { inventoryService } from '../services'
import type { Category, Product } from '../types'

vi.mock('../services', () => ({
  inventoryService: {
    getProducts: vi.fn(),
    getCategories: vi.fn(),
    getProduct: vi.fn(),
    deleteProduct: vi.fn(),
    createProduct: vi.fn(),
    updateProduct: vi.fn(),
    adjustProduct: vi.fn(),
  },
  isDemoMode: false,
}))

const categories: Category[] = [
  { id: 1, name: 'Electronics' },
  { id: 2, name: 'Office' },
]
const products: Product[] = [
  {
    id: 1,
    name: 'Mouse',
    sku: 'ELE-1',
    description: 'Wireless',
    price: 20,
    quantity: 3,
    categoryId: 1,
    reorderThreshold: 5,
  },
  {
    id: 2,
    name: 'Notebook',
    sku: 'OFF-2',
    description: 'Paper',
    price: 5,
    quantity: 0,
    categoryId: 2,
    reorderThreshold: 2,
  },
  {
    id: 3,
    name: 'Monitor',
    sku: 'ELE-3',
    description: 'Display',
    price: 100,
    quantity: 10,
    categoryId: 1,
    reorderThreshold: 2,
  },
]
beforeEach(() => {
  vi.mocked(inventoryService.getProducts)
    .mockReset()
    .mockResolvedValue(products)
  vi.mocked(inventoryService.getCategories)
    .mockReset()
    .mockResolvedValue(categories)
  vi.mocked(inventoryService.deleteProduct).mockReset().mockResolvedValue()
})
function renderPage(page: React.ReactElement) {
  return render(<MemoryRouter>{page}</MemoryRouter>)
}

describe('inventory dashboard', () => {
  it('renders complete inventory summaries and products needing attention', async () => {
    renderPage(<DashboardPage />)
    expect(await screen.findByText('$1,060.00')).toBeInTheDocument()
    expect(screen.getByText('Mouse')).toBeInTheDocument()
    expect(screen.getByText('Notebook')).toBeInTheDocument()
    expect(screen.queryByText('Monitor')).not.toBeInTheDocument()
  })
  it('shows a loading state while requests are pending', () => {
    vi.mocked(inventoryService.getProducts).mockReturnValue(
      new Promise(() => {}),
    )
    renderPage(<DashboardPage />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading')
  })
  it('shows connection errors instead of demo data', async () => {
    vi.mocked(inventoryService.getProducts).mockRejectedValue({
      isAxiosError: true,
    })
    renderPage(<DashboardPage />)
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to connect',
    )
  })
  it('renders the product table with categories and status', async () => {
    renderPage(<ProductsPage />)
    expect(await screen.findByText('Monitor')).toBeInTheDocument()
    expect(screen.getAllByText('Electronics').length).toBeGreaterThan(0)
    expect(screen.getByText('Out of stock')).toBeInTheDocument()
  })
  it('searches by SKU', async () => {
    renderPage(<ProductsPage />)
    await screen.findByText('Monitor')
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Search products' }),
      'OFF-2',
    )
    expect(screen.getByText('Notebook')).toBeInTheDocument()
    expect(screen.queryByText('Monitor')).not.toBeInTheDocument()
  })
  it('filters products by category', async () => {
    renderPage(<ProductsPage />)
    await screen.findByText('Notebook')
    await userEvent.selectOptions(
      screen.getByLabelText('Filter by category'),
      '1',
    )
    expect(screen.queryByText('Notebook')).not.toBeInTheDocument()
    expect(screen.getByText('Mouse')).toBeInTheDocument()
  })
  it('requires confirmation before deleting', async () => {
    renderPage(<ProductsPage />)
    await screen.findByText('Mouse')
    await userEvent.click(screen.getByRole('button', { name: 'Delete Mouse' }))
    expect(inventoryService.deleteProduct).not.toHaveBeenCalled()
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText(/cannot be undone/i)).toBeInTheDocument()
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Delete' }),
    )
    await waitFor(() =>
      expect(inventoryService.deleteProduct).toHaveBeenCalledWith(1),
    )
    expect(
      await screen.findByText('Product deleted successfully.'),
    ).toBeInTheDocument()
  })
})
describe('validation and error handling', () => {
  it('classifies zero, threshold, and above-threshold quantities', () => {
    expect(inventoryStatus({ quantity: 0, reorderThreshold: 0 })).toBe(
      'Out of stock',
    )
    expect(inventoryStatus({ quantity: 5, reorderThreshold: 5 })).toBe(
      'Low stock',
    )
    expect(inventoryStatus({ quantity: 6, reorderThreshold: 5 })).toBe(
      'In stock',
    )
  })
  it('shows required product fields without submitting', async () => {
    const save = vi.fn()
    render(
      <ProductForm categories={categories} onSave={save} onClose={() => {}} />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Save product' }))
    expect(
      await screen.findByText('Product name is required.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Select a valid category.')).toBeInTheDocument()
    expect(save).not.toHaveBeenCalled()
  })
  it('rejects nonpositive inventory adjustments', async () => {
    const submit = vi.fn()
    render(
      <InventoryAdjustmentModal
        product={products[0]}
        direction="decrease"
        onSubmit={submit}
        onClose={() => {}}
      />,
    )
    await userEvent.type(screen.getByLabelText('Quantity'), '0')
    await userEvent.click(screen.getByRole('button', { name: 'Withdraw' }))
    expect(
      await screen.findByText('Enter a positive whole number.'),
    ).toBeInTheDocument()
    expect(submit).not.toHaveBeenCalled()
  })
  it('shows a server conflict from an adjustment', async () => {
    render(
      <InventoryAdjustmentModal
        product={products[0]}
        direction="decrease"
        onSubmit={async () => {
          throw new Error('Insufficient inventory.')
        }}
        onClose={() => {}}
      />,
    )
    await userEvent.type(screen.getByLabelText('Quantity'), '9')
    await userEvent.click(screen.getByRole('button', { name: 'Withdraw' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Insufficient inventory.',
    )
  })
  it('extracts ProblemDetails validation messages and handles server errors', () => {
    expect(
      errorMessage({
        isAxiosError: true,
        response: {
          status: 400,
          data: { errors: { Sku: ['SKU is required.'] } },
        },
      }),
    ).toBe('SKU is required.')
    expect(
      errorMessage({
        isAxiosError: true,
        response: { status: 409, data: { detail: 'Duplicate SKU.' } },
      }),
    ).toBe('Duplicate SKU.')
    expect(
      errorMessage({ isAxiosError: true, response: { status: 500, data: {} } }),
    ).toMatch(/server encountered an error/i)
  })
})
