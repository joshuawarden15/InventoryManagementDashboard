import { Link } from 'react-router-dom'
import { useInventory } from '../hooks/useInventory'
import { currency, inventoryStatus } from '../utils/inventory'
import { ErrorAlert, LoadingSpinner } from '../components/Feedback'
import { ProductTable } from '../components/ProductTable'
import { SummaryCard } from '../components/SummaryCard'

export function DashboardPage() {
  const { products, categories, loading, error, refresh } = useInventory()
  const lowStock = products.filter((p) => p.quantity <= p.reorderThreshold)
  const cards = [
    {
      label: 'Total products',
      value: products.length.toLocaleString(),
      icon: 'bi-box-seam',
    },
    {
      label: 'Categories',
      value: categories.length.toLocaleString(),
      icon: 'bi-collection',
    },
    {
      label: 'Inventory units',
      value: products.reduce((sum, p) => sum + p.quantity, 0).toLocaleString(),
      icon: 'bi-stack',
    },
    {
      label: 'Low stock',
      value: products
        .filter((p) => inventoryStatus(p) === 'Low stock')
        .length.toLocaleString(),
      icon: 'bi-exclamation-triangle',
    },
    {
      label: 'Out of stock',
      value: products.filter((p) => p.quantity === 0).length.toLocaleString(),
      icon: 'bi-x-circle',
    },
    {
      label: 'Inventory value',
      value: currency(
        products.reduce((sum, p) => sum + p.price * p.quantity, 0),
      ),
      icon: 'bi-currency-dollar',
    },
  ]
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">OVERVIEW</div>
          <h1>Dashboard</h1>
          <p>A clear view of your inventory at a glance.</p>
        </div>
        <Link to="/products" className="btn btn-primary">
          <i className="bi bi-box-seam me-2" />
          Manage products
        </Link>
      </div>
      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <>
          <ErrorAlert message={error} />
          <button
            className="btn btn-outline-primary"
            onClick={() => void refresh()}
          >
            Try again
          </button>
        </>
      ) : (
        <>
          <div className="row g-3 mb-4">
            {cards.map((card) => (
              <div className="col-sm-6 col-xl-4 col-xxl-2" key={card.label}>
                <SummaryCard {...card} />
              </div>
            ))}
          </div>
          <section className="card panel">
            <div className="panel-heading">
              <div>
                <h2>Stock needing attention</h2>
                <p>Products at or below their reorder threshold.</p>
              </div>
              <Link to="/products" className="panel-link">
                View products <i className="bi bi-arrow-right" />
              </Link>
            </div>
            <ProductTable
              products={lowStock}
              categories={categories}
              lowStock
            />
          </section>
        </>
      )}
    </>
  )
}
