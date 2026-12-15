export function SummaryCard({
  label,
  value,
  icon,
}: {
  label: string
  value: string | number
  icon: string
}) {
  return (
    <div className="card summary-card h-100">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start">
          <span className="summary-label">{label}</span>
          <span className="summary-icon">
            <i className={`bi ${icon}`} aria-hidden="true" />
          </span>
        </div>
        <div className="summary-value">{value}</div>
      </div>
    </div>
  )
}
