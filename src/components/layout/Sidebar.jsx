import { useEffect, useRef, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { CalendarCheck, CalendarDays, CarFront, ExternalLink, History, Inbox, LayoutDashboard, PanelLeftClose, PanelLeftOpen, Users, X } from 'lucide-react'
import Logo from '../ui/Logo'

const items = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/cars', label: 'Vehicles', icon: CarFront },
  { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
  { to: '/admin/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/admin/history', label: 'History', icon: History },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/feedback', label: 'Feedback', icon: Inbox },
]

export default function Sidebar({ open, onClose, collapsed, autoCollapse, onToggle }) {
  const [hovered, setHovered] = useState(false)
  const [manualCompact, setManualCompact] = useState(null)
  const compact = autoCollapse ? manualCompact ?? !hovered : collapsed
  const toggle = () => {
    if (autoCollapse) setManualCompact(!compact)
    else onToggle()
  }
  const navRef = useRef(null)
  const { pathname } = useLocation()
  const [pill, setPill] = useState({ top: 0, height: 0, visible: false })

  useEffect(() => {
    const update = () => {
      const active = navRef.current && navRef.current.querySelector('.sidebar-link.active')
      if (active) {
        setPill({ top: active.offsetTop, height: active.offsetHeight, visible: true })
      } else {
        setPill((p) => ({ ...p, visible: false }))
      }
    }
    update()
    const t = setTimeout(update, 250)
    window.addEventListener('resize', update)
    return () => {
      clearTimeout(t)
      window.removeEventListener('resize', update)
    }
  }, [pathname, compact])

  return (
    <>
      {open && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside
        id="admin-sidebar"
        className={`sidebar ${open ? 'open' : ''} ${compact ? 'is-compact' : ''}`}
        onMouseEnter={() => { setHovered(true); setManualCompact(null) }}
        onMouseLeave={() => { setHovered(false); setManualCompact(null) }}
      >
        <div className="sidebar-head">
          <div className="sidebar-brand">
            <Logo to="/admin" compact />
            <span className="sidebar-brand-name">Kia &amp; Skyler Rentals</span>
          </div>
          <button type="button" className="btn-icon sidebar-close" onClick={onClose} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" ref={navRef}>
          <span
            className="sidebar-pill"
            aria-hidden="true"
            style={{
              transform: `translateY(${pill.top}px)`,
              height: pill.height,
              opacity: pill.visible ? 1 : 0,
            }}
          />
          <span className="sidebar-section">Manage</span>
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              aria-label={label}
              title={label}
              onClick={onClose}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span className="sidebar-label">{label}</span>
            </NavLink>
          ))}

          <span className="sidebar-section">Shortcuts</span>
          <Link to="/" className="sidebar-link" target="_blank" rel="noreferrer" aria-label="View website" title="View website">
            <ExternalLink size={18} />
            <span className="sidebar-label">View website</span>
          </Link>
        </nav>

        <div className="sidebar-foot">
          <button type="button" className="btn-icon sidebar-toggle" onClick={toggle} aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!compact} aria-controls="admin-sidebar" title={compact ? 'Expand sidebar' : 'Collapse sidebar'}>
            {compact ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        </div>
      </aside>
    </>
  )
}
