import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { BookOpen, GitCommitHorizontal, LogOut, Menu, Settings } from 'lucide-react'
import Sidebar from './Sidebar'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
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
  const profileRef = useRef(null)
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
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
      if (profileRef.current && !profileRef.current.contains(event.target)) profileRef.current.open = false
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape' && profileRef.current?.open) {
        profileRef.current.open = false
        profileRef.current.querySelector('summary')?.focus()
      }
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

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

  return (
    <div className={`admin-shell ${collapsed || autoCollapse ? 'sidebar-compact' : ''}`}>
      <Sidebar open={open} onClose={() => setOpen(false)} collapsed={collapsed} autoCollapse={autoCollapse} onToggle={toggleSidebar} />
      <div className="admin-content">
        <div className="admin-topbar">
          <button type="button" className="btn-icon admin-menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>
          <span className="admin-topbar-title">{titles[pathname] || 'Admin'}</span>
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
