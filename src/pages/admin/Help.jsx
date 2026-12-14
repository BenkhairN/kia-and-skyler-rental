import { Link } from 'react-router-dom'
import GuidePreview from '../../components/ui/GuidePreview'
import { ArrowRight, BookOpen, CalendarCheck, CalendarDays, CarFront, History, Inbox, LayoutDashboard, Settings, Users } from 'lucide-react'

const guides = [
  { title: 'Dashboard', icon: LayoutDashboard, to: '/admin', description: 'Your fleet, bookings and rental totals at a glance.' },
  { title: 'Vehicles', icon: CarFront, to: '/admin/cars', description: 'Add, edit and manage the availability of your vehicles.' },
  { title: 'Bookings', icon: CalendarCheck, to: '/admin/bookings', description: 'Review requests and manage rental records.' },
  { title: 'Calendar', icon: CalendarDays, to: '/admin/calendar', description: 'See bookings across their rental dates.' },
  { title: 'History', icon: History, to: '/admin/history', description: 'View completed rentals, export a PDF or delete records.' },
  { title: 'Customers', icon: Users, to: '/admin/customers', description: 'Find customer details and rental summaries.' },
  { title: 'Feedback', icon: Inbox, to: '/admin/feedback', description: 'Read and manage visitor feedback.' },
  { title: 'Settings', icon: Settings, to: '/admin/settings', description: 'Change appearance preferences and your password.' },
]

export default function Help() {
  return (
    <>
      <header className="admin-header">
        <div>
          <h1>Help &amp; Guides</h1>
          <p>Simple explanations of the admin panel’s main functions.</p>
        </div>
      </header>

      <section className="card card-pad help-intro">
        <BookOpen size={24} aria-hidden="true" />
        <div>
          <h2>Explore a page</h2>
          <p className="muted mt-2">Choose a page below, then click its buttons, switches or action icons. A short explanation points to the control you clicked. All previews use sample data and do not change real records.</p>
        </div>
      </section>

      <div className="help-guides">
        {guides.map(({ title, icon: Icon, to, description }) => (
          <details className="card help-guide" key={title}>
            <summary>
              <Icon size={20} aria-hidden="true" />
              <span><strong>{title}</strong><span className="muted small">{description}</span></span>
              <span className="help-guide-chevron" aria-hidden="true">›</span>
            </summary>
            <div className="help-guide-body">
              <GuidePreview title={title} />
              <Link className="btn btn-outline btn-sm" to={to}>Open {title} <ArrowRight size={14} /></Link>
            </div>
          </details>
        ))}
      </div>
    </>
  )
}
