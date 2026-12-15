export function Pagination({
  page,
  pages,
  total,
  onChange,
}: {
  page: number
  pages: number
  total: number
  onChange: (page: number) => void
}) {
  return (
    <div className="table-footer">
      <span>
        {total} {total === 1 ? 'product' : 'products'} · Page {page} of {pages}
      </span>
      <nav aria-label="Product pagination">
        <button
          className="btn btn-sm btn-outline-secondary me-2"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Previous
        </button>
        <button
          className="btn btn-sm btn-outline-secondary"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        >
          Next
        </button>
      </nav>
    </div>
  )
}
