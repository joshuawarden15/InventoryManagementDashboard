import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { isDemoMode } from '../services'

const links = [
  { to: '/', label: 'Dashboard', icon: 'bi-grid-1x2' },
  { to: '/products', label: 'Products', icon: 'bi-box-seam' },
  { to: '/categories', label: 'Categories', icon: 'bi-collection' },
]
function Sidebar({
  open,
  onNavigate,
}: {
  open: boolean
  onNavigate: () => void
}) {
  return (
    <aside
      className={`sidebar ${open ? 'sidebar-open' : ''}`}
      aria-label="Main navigation"
    >
      <div className="brand">
        <span className="brand-icon">
          <i className="bi bi-boxes" />
        </span>
        <span className="brand-text">
          Stock<span className="brand-accent">room</span>
          <small>INVENTORY MANAGER</small>
        </span>
      </div>
      <div className="sidebar-label">WORKSPACE</div>
      <nav>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            onClick={onNavigate}
            aria-label={link.label}
            title={link.label}
            className={({ isActive }) =>
              `side-link ${isActive ? 'active' : ''}`
            }
          >
            <i className={`bi ${link.icon}`} />
            <span className="side-link-label">{link.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <i className="bi bi-box-seam me-2" />
        Inventory, simplified.<small>Portfolio dashboard</small>
      </div>
    </aside>
  )
}
function Navbar({ onToggle }: { onToggle: () => void }) {
  return (
    <header className="topbar">
      <button
        className="btn menu-button"
        onClick={onToggle}
        aria-label="Toggle navigation"
      >
        <i className="bi bi-list fs-4" />
      </button>
      <div className="topbar-title">
        Inventory management <span>/ Workspace</span>
      </div>
      <div className="ms-auto d-flex align-items-center gap-3">
        {isDemoMode && (
          <span className="demo-badge">
            <span aria-hidden="true">●</span> Demo mode
          </span>
        )}
        <span className="topbar-avatar" aria-label="Workspace">
          IM
        </span>
      </div>
    </header>
  )
}
export function ApplicationLayout() {
  const [open, setOpen] = useState(false)
  return (
    <div className="app-shell">
      <Sidebar open={open} onNavigate={() => setOpen(false)} />
      {open && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <div className="app-main">
        <Navbar onToggle={() => setOpen(!open)} />
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
