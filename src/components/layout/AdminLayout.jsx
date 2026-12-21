import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AlertTriangle, Bell, BookOpen, CalendarCheck, CarFront, GitCommitHorizontal, Inbox, LogOut, Menu, Search, Settings, Trash2 } from 'lucide-react'
import Sidebar from './Sidebar'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import ThemeToggle from '../ui/ThemeToggle'
import { formatDate, todayISO } from '../../utils/format'
import { getSeen, getTracked, markSeen, onSeenChange, trackBookings } from '../../utils/notifications'
import '../../styles/admin.css'

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', desc: 'Overview of your cars and bookings', keywords: 'home stats revenue today rentals' },
  { to: '/admin/cars', label: 'Vehicles', desc: 'Manage your cars and daily rates', keywords: 'add car fleet vehicle maintenance' },
  { to: '/admin/bookings', label: 'Bookings', desc: 'Review, accept and manage rentals', keywords: 'new booking reservation pending confirmed' },
  { to: '/admin/calendar', label: 'Calendar', desc: 'See which vehicle is out on which day', keywords: 'month schedule dates' },
  { to: '/admin/customers', label: 'Customers', desc: 'People from your booking history', keywords: 'renter contact client' },
  { to: '/admin/feedback', label: 'Feedback', desc: 'Messages from the website', keywords: 'message inbox review rating' },
  { to: '/admin/history', label: 'History', desc: 'Completed rentals and PDF export', keywords: 'completed past report export delete' },
  { to: '/admin/settings', label: 'Settings', desc: 'Password, theme and sidebar options', keywords: 'password dark light appearance auto-collapse' },
  { to: '/admin/help', label: 'Help & Guides', desc: 'Learn how each page works', keywords: 'guide tutorial help' },
  { to: '/admin/changelog', label: 'Changelog', desc: 'Recent updates to the platform', keywords: 'updates changes releases' },
]

export default function AdminLayout() {
  const { isAuthenticated, loading, user, logout } = useAuth()
  const { bookings, messages } = useData()
  const profileRef = useRef(null)
  const notifRef = useRef(null)
  const navSearchRef = useRef(null)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [navQuery, setNavQuery] = useState('')
  const [navOpen, setNavOpen] = useState(false)
  const [navRecent, setNavRecent] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('ksr:nav-recent') || '[]')
      return Array.isArray(saved) ? saved.filter((to) => NAV_ITEMS.some((item) => item.to === to)) : []
    } catch {
      return []
    }
  })
  const [open, setOpen] = useState(false)
  const [seenTick, setSeenTick] = useState(0)
  const [notifSel, setNotifSel] = useState(() => new Set())
  const [sidebarPreferences, setSidebarPreferences] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('ksr:sidebar') || '{}')
      return { collapsed: saved?.collapsed === true, autoCollapse: saved?.autoCollapse === true }
    } catch {
      return { collapsed: false, autoCollapse: false }
    }
  })
  const { collapsed, autoCollapse } = sidebarPreferences
  const { toast } = useToast()

  useEffect(() => {
    try {
      localStorage.setItem('ksr:sidebar', JSON.stringify(sidebarPreferences))
    } catch {}
  }, [sidebarPreferences])

  const toggleSidebar = () => setSidebarPreferences((prev) => ({
    ...prev,
    collapsed: !prev.collapsed,
  }))

  const setAutoCollapse = (enabled) => setSidebarPreferences({ autoCollapse: enabled, collapsed: false })

  useEffect(() => {
    const closeOutside = (event) => {
      ;[profileRef, notifRef].forEach((ref) => {
        if (ref.current && !ref.current.contains(event.target)) ref.current.open = false
      })
      if (navSearchRef.current && !navSearchRef.current.contains(event.target)) setNavOpen(false)
    }
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return
      ;[profileRef, notifRef].forEach((ref) => {
        if (ref.current?.open) {
          ref.current.open = false
          ref.current.querySelector('summary')?.focus()
        }
      })
      setNavOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  useEffect(() => onSeenChange(() => setSeenTick((t) => t + 1)), [])


  useEffect(() => {
    const ids = bookings.filter((b) => b.status === 'pending').map((b) => b.id)
    if (ids.length) trackBookings(ids)
  }, [bookings])

  useEffect(() => {
    const onNew = (e) => {
      e.detail.forEach((b) => toast(`New booking request ${b.id} from ${b.customerName || 'a customer'}`, 'info'))
    }
    window.addEventListener('ksr:new-bookings', onNew)

    const onNewMessage = (e) => {
      e.detail.forEach((m) => toast(`New feedback from ${m.name || 'a visitor'}`))
    }
    window.addEventListener('ksr:new-messages', onNewMessage)
    return () => {
      window.removeEventListener('ksr:new-bookings', onNew)
      window.removeEventListener('ksr:new-messages', onNewMessage)
    }
  }, [toast])

  if (loading) return null

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: pathname }} />
  }

  const today = todayISO()
  const closeNotif = () => { if (notifRef.current) notifRef.current.open = false }
  const tracked = getTracked()
  const notifications = [
    ...bookings
      .filter((b) => tracked.has(b.id) && !['completed', 'cancelled'].includes(b.status))
      .map((b) => ({
        key: `pending-${b.id}`, icon: CalendarCheck, tone: 'gold', keepOnClick: true,
        title: `New booking ${b.id}`,
        sub: `${b.customerName} · ${b.status === 'pending' ? 'awaiting review' : `pick-up ${formatDate(b.pickupDate)}`}`,
        to: `/admin/bookings?highlight=${b.id}`,
      })),
    ...bookings
      .filter((b) => b.status === 'active' && b.returnDate < today)
      .map((b) => ({
        key: `overdue-${b.id}`, icon: AlertTriangle, tone: 'red',
        title: `Overdue return · ${b.id}`,
        sub: `${b.customerName} · was due ${formatDate(b.returnDate)}`,
        to: `/admin/bookings?highlight=${b.id}`,
      })),
    ...bookings
      .filter((b) => b.status === 'active' && b.returnDate === today)
      .map((b) => ({
        key: `return-${b.id}`, icon: CarFront, tone: 'green',
        title: `Return due today · ${b.id}`,
        sub: `${b.customerName} · check the vehicle back in`,
        to: `/admin/bookings?highlight=${b.id}`,
      })),
    ...(messages || [])
      .filter((m) => !m.read)
      .map((m) => ({
        key: `feedback-${m.id}`, icon: Inbox, tone: 'blue',
        title: `New feedback from ${m.name || 'a visitor'}`,
        sub: 'Unread on the Feedback page',
        to: '/admin/feedback',
      })),
  ]
  void seenTick
  const unseen = notifications.filter((n) => !getSeen().has(n.key))
  const unseenKeys = new Set(unseen.map((n) => n.key))
  const selectedNotifs = unseen.filter((n) => notifSel.has(n.key))
  const allSelected = unseen.length > 0 && selectedNotifs.length === unseen.length
  const toggleSelectAll = () => setNotifSel(allSelected ? new Set() : unseenKeys)
  const deleteSelected = () => {
    selectedNotifs.forEach((n) => markSeen(n.key))
    setNotifSel(new Set())
  }

  const q = navQuery.trim().toLowerCase()
  const navResults = q
    ? NAV_ITEMS.filter((item) => `${item.label} ${item.desc} ${item.keywords}`.toLowerCase().includes(q))
    : NAV_ITEMS
  const goTo = (to) => {
    setNavRecent((prev) => {
      const next = [to, ...prev.filter((p) => p !== to)].slice(0, 4)
      try { localStorage.setItem('ksr:nav-recent', JSON.stringify(next)) } catch {}
      return next
    })
    navigate(to)
    setNavQuery('')
    setNavOpen(false)
  }
  const recentItems = NAV_ITEMS.filter((item) => navRecent.includes(item.to))
    .sort((a, b) => navRecent.indexOf(a.to) - navRecent.indexOf(b.to))
  const otherItems = q ? navResults : NAV_ITEMS.filter((item) => !navRecent.includes(item.to))

  return (
    <div className={`admin-shell ${collapsed || autoCollapse ? 'sidebar-compact' : ''}`}>
      <Sidebar open={open} onClose={() => setOpen(false)} collapsed={collapsed} autoCollapse={autoCollapse} onToggle={toggleSidebar} />
      <div className="admin-content">
        <div className="admin-topbar">
          <button type="button" className="btn-icon admin-menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>
          <div className="admin-nav-search" ref={navSearchRef}>
            <Search size={15} />
            <input
              type="text"
              className="admin-nav-input"
              placeholder="Search sections..."
              value={navQuery}
              onChange={(e) => { setNavQuery(e.target.value); setNavOpen(true) }}
              onFocus={() => setNavOpen(true)}
              onKeyDown={(e) => { if (e.key === 'Enter' && navResults.length) goTo(navResults[0].to) }}
              aria-label="Search admin sections"
            />
            {navOpen && (
              <div className="admin-nav-results" role="listbox">
                {q && navResults.length === 0 ? (
                  <p className="admin-nav-empty muted small">No matching sections</p>
                ) : (
                  <>
                    {!q && recentItems.length > 0 && (
                      <>
                        <p className="admin-nav-section">Recent</p>
                        {recentItems.map((item) => (
                          <button key={`r-${item.to}`} type="button" className="admin-nav-item" role="option" onClick={() => goTo(item.to)}>
                            <strong>{item.label}</strong>
                            <span>{item.desc}</span>
                          </button>
                        ))}
                      </>
                    )}
                    {otherItems.length > 0 && (
                      <>
                        {!q && recentItems.length > 0 && (
                        <>
                          <div className="admin-nav-divider" role="separator" />
                          <p className="admin-nav-section">All sections</p>
                        </>
                      )}
                        {otherItems.map((item) => (
                          <button key={item.to} type="button" className="admin-nav-item" role="option" onClick={() => goTo(item.to)}>
                            <strong>{item.label}</strong>
                            <span>{item.desc}</span>
                          </button>
                        ))}
                      </>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
          <details className={`admin-notif ${unseen.length ? 'has-unseen' : ''}`} ref={notifRef}>
            <summary aria-label={`Notifications${unseen.length ? ` (${unseen.length})` : ''}`}>
              <Bell size={17} />
              {unseen.length > 0 && (
                <span className="admin-notif-badge">{unseen.length > 9 ? '9+' : unseen.length}</span>
              )}
            </summary>
            <div className="admin-notif-dropdown">
              <div className="admin-notif-head">
                <strong>Notifications</strong>
                {unseen.length > 0 && (
                  <span className="admin-notif-tools">
                    {selectedNotifs.length > 0 && (
                      <button type="button" className="admin-notif-clear" onClick={deleteSelected}>
                        <Trash2 size={13} /> Delete ({selectedNotifs.length})
                      </button>
                    )}
                    <label className="admin-notif-select">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleSelectAll}
                        aria-label="Select all notifications"
                      />
                      All
                    </label>
                  </span>
                )}
              </div>
              {unseen.length === 0 ? (
                <p className="admin-notif-empty muted small">No notifications</p>
              ) : (
                unseen.map((n) => {
                  const Icon = n.icon
                  const selected = notifSel.has(n.key)
                  return (
                    <div key={n.key} className={`admin-notif-row ${selected ? 'is-selected' : ''}`}>
                      <input
                        type="checkbox"
                        className="admin-notif-check"
                        checked={selected}
                        onChange={() => setNotifSel((prev) => {
                          const next = new Set(prev)
                          if (next.has(n.key)) next.delete(n.key)
                          else next.add(n.key)
                          return next
                        })}
                        aria-label={`Select ${n.title}`}
                      />
                      <Link to={n.to} className="admin-notif-item" onClick={() => { if (!n.keepOnClick) markSeen(n.key); closeNotif() }}>
                        <span className={`admin-notif-icon tone-${n.tone}`}><Icon size={15} /></span>
                        <span className="admin-notif-text">
                          <strong>{n.title}</strong>
                          <span>{n.sub}</span>
                        </span>
                      </Link>
                      <button
                        type="button"
                        className="btn-icon admin-notif-delete"
                        aria-label={`Delete notification: ${n.title}`}
                        onClick={() => markSeen(n.key)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )
                })
              )}
            </div>
          </details>
          <ThemeToggle />
          <details className="admin-profile" ref={profileRef} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false }}>
            <summary aria-label="Administrator account">
              <span className="avatar" aria-hidden="true">A</span>
            </summary>
            <div className="admin-profile-dropdown">
              <strong>Administrator</strong>
              <span className="muted small">{user?.email}</span>
              <Link to="/admin/settings" className="btn btn-ghost" onClick={() => { if (profileRef.current) profileRef.current.open = false }}>
                <Settings size={16} /> Settings
              </Link>
              <Link to="/admin/help" className="btn btn-ghost" onClick={() => { if (profileRef.current) profileRef.current.open = false }}>
                <BookOpen size={16} /> Help &amp; Guides
              </Link>
              <Link to="/admin/changelog" className="btn btn-ghost" onClick={() => { if (profileRef.current) profileRef.current.open = false }}>
                <GitCommitHorizontal size={16} /> Changelog
              </Link>
              <button type="button" className="btn btn-ghost admin-logout" onClick={logout}>
                <LogOut size={16} /> Log out
              </button>
            </div>
          </details>
        </div>
        <Outlet context={{ autoCollapse, setAutoCollapse }} />
      </div>
    </div>
  )
}
