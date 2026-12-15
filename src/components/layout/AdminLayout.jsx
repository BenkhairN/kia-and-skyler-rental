import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { AlertTriangle, Bell, BookOpen, CalendarCheck, CarFront, GitCommitHorizontal, Inbox, LogOut, Menu, Settings, Trash2 } from 'lucide-react'
import Sidebar from './Sidebar'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import ThemeToggle from '../ui/ThemeToggle'
import { formatDate, todayISO } from '../../utils/format'
import { getSeen, markSeen, onSeenChange } from '../../utils/notifications'
import '../../styles/admin.css'

const titles = {
  '/admin': 'Dashboard',
  '/admin/cars': 'Vehicles',
  '/admin/bookings': 'Bookings',
  '/admin/calendar': 'Calendar',
  '/admin/customers': 'Customers',
  '/admin/feedback': 'Feedback',
  '/admin/settings': 'Settings',
  '/admin/history': 'History',
  '/admin/help': 'Help & Guides',
  '/admin/changelog': 'Changelog',
}

export default function AdminLayout() {
  const { isAuthenticated, loading, user, logout } = useAuth()
  const { bookings, messages } = useData()
  const profileRef = useRef(null)
  const notifRef = useRef(null)
  const { pathname } = useLocation()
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
    }
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return
      ;[profileRef, notifRef].forEach((ref) => {
        if (ref.current?.open) {
          ref.current.open = false
          ref.current.querySelector('summary')?.focus()
        }
      })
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
  const notifications = [
    ...bookings
      .filter((b) => b.status === 'pending')
      .map((b) => ({
        key: `pending-${b.id}`, icon: CalendarCheck, tone: 'gold',
        title: `New booking request ${b.id}`,
        sub: `${b.customerName} · pick-up ${formatDate(b.pickupDate)}`,
        to: `/admin/bookings?q=${b.id}`,
      })),
    ...bookings
      .filter((b) => b.status === 'active' && b.returnDate < today)
      .map((b) => ({
        key: `overdue-${b.id}`, icon: AlertTriangle, tone: 'red',
        title: `Overdue return · ${b.id}`,
        sub: `${b.customerName} · was due ${formatDate(b.returnDate)}`,
        to: `/admin/bookings?q=${b.id}`,
      })),
    ...bookings
      .filter((b) => b.status === 'active' && b.returnDate === today)
      .map((b) => ({
        key: `return-${b.id}`, icon: CarFront, tone: 'green',
        title: `Return due today · ${b.id}`,
        sub: `${b.customerName} · check the vehicle back in`,
        to: `/admin/bookings?q=${b.id}`,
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

  return (
    <div className={`admin-shell ${collapsed || autoCollapse ? 'sidebar-compact' : ''}`}>
      <Sidebar open={open} onClose={() => setOpen(false)} collapsed={collapsed} autoCollapse={autoCollapse} onToggle={toggleSidebar} />
      <div className="admin-content">
        <div className="admin-topbar">
          <button type="button" className="btn-icon admin-menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>
          <span className="admin-topbar-title">{titles[pathname] || 'Admin'}</span>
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
                      <Link to={n.to} className="admin-notif-item" onClick={() => { markSeen(n.key); closeNotif() }}>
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
