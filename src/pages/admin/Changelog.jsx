import { useState } from 'react'
import { ArrowUpRight, Check, GitCommitHorizontal, Plus, Sparkles, Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'

const categories = {
  Added: { icon: Plus, className: 'added' },
  Improved: { icon: Sparkles, className: 'improved' },
  Fixed: { icon: Wrench, className: 'fixed' },
}

const updates = [
  {
    date: '2026-12-22', title: 'Finishing touches',
    description: 'A cleaner confirmation page and a calendar that behaves on phones.',
    changes: [
      { type: 'Improved', title: 'Cleaner booking confirmation', text: 'Secondary actions like Copy reference, Check booking status and WhatsApp are now simple borderless buttons, leaving Call as the one clear action.' },
      { type: 'Fixed', title: 'Calendar on small screens', text: 'The admin calendar no longer overflows its card on phones; day cells shrink properly and long names truncate.' },
    ],
  },
  {
    date: '2026-12-21', title: 'Clearer booking tools',
    description: 'Visitors can check availability before booking, and admins can tidy their notifications.',
    changes: [
      { type: 'Added', title: 'Availability calendar on car pages', text: 'Each car’s page now shows a monthly availability calendar so visitors can see booked dates before requesting a rental.' },
      { type: 'Added', title: 'Notification management', text: 'Notifications can be removed one by one with the trash icon, or selected with checkboxes and cleared together.' },
      { type: 'Improved', title: 'Search remembers', text: 'The top-bar search box shows recently visited sections first when it is empty.' },
    ],
  },
  {
    date: '2026-12-16', title: 'One consistent look, inside and out',
    description: 'Admin and public pages now share the same visual language.',
    changes: [
      { type: 'Improved', title: 'Sliding active-page indicator', text: 'The admin sidebar and public navbar share the same outlined gold marker that glides to the active page instead of simply highlighting it.' },
      { type: 'Improved', title: 'Unified outlined style', text: 'Icons, status labels and delete buttons now share a clean look: bare colored icons, plain colored status text and red-outlined destructive actions across both sides of the site.' },
      { type: 'Improved', title: 'Better light mode', text: 'Light mode uses a white page with gray containers and deeper accent colors, keeping text and controls readable in both themes.' },
      { type: 'Improved', title: 'Calmer buttons and top bar', text: 'Gold buttons are flat instead of glowing, and the theme toggle is a simple icon like the bell.' },
    ],
  },
  {
    date: '2026-12-15', title: 'Today at a glance',
    description: 'See what needs attention today, and a friendlier way to book.',
    changes: [
      { type: 'Added', title: "Today's rentals on the dashboard", text: 'A new panel lists pick-ups due today, returns due today and overdue returns, with each record opening straight into Bookings.' },
      { type: 'Improved', title: 'Visual vehicle picker', text: 'The New booking form now shows cars as photo cards with their daily rate, making it easier to choose the right one. The form layout was also tightened.' },
      { type: 'Added', title: 'Notification bell', text: 'A bell in the top bar collects what needs attention: new bookings, returns due today, overdue returns and unread feedback. Clicking a booking notification jumps to it and flashes the row. New bookings keep a gold border until opened, which also clears their notification.' },
      { type: 'Improved', title: 'Clearer top bar and wording', text: 'The top bar has a clean bordered look holding the bell, theme toggle and profile. "Fleet" wording was replaced with cars across the site, and sidebar count badges were removed — the bell covers alerts.' },
      { type: 'Improved', title: 'Cleaner admin toolbars', text: 'Add vehicle, New booking, the History period filter, Export PDF, Delete and the calendar\'s This month control now sit inside their section toolbars beside the filters, keeping page headers tidy.' },
      { type: 'Improved', title: 'Customers list view', text: 'Customers moved from cards to a tidy list showing contact details, booking count, total spent and last rental — easier to scan as the list grows.' },
      { type: 'Improved', title: 'Sticky navbar with quick search', text: 'The top bar now follows you while scrolling and includes a search box — type a section name like "vehicles" and jump straight to it.' },
    ],
  },
  {
    date: '2026-12-14', title: 'A clearer, more helpful admin experience',
    description: 'More room to work, help where you need it, and extra protection for your records.',
    changes: [
      { type: 'Improved', title: 'A sidebar that moves with you', text: 'Collapse navigation for more workspace, or enable auto-collapse in Settings to expand it on hover. Your preference stays saved in this browser.' },
      { type: 'Improved', title: 'One place for your account', text: 'Settings, Help & Guides and Log out now live in the profile menu. Theme controls are in Settings.' },
      { type: 'Added', title: 'Interactive Help & Guides', text: 'Explore sample admin screens and click their controls for short explanations, without changing real data.' },
      { type: 'Improved', title: 'Safer history deletion', text: 'Bulk deletion requires typing DELETE. The panel prevents repeat clicks while processing and keeps failed records selected for review.' },
    ],
  },
  {
    date: '2026-12-11', title: 'Room for the full picture',
    description: 'A cleaner view of your latest rental activity.',
    changes: [
      { type: 'Improved', title: 'Full-width recent bookings', text: 'The Recent bookings panel now spans the dashboard width, giving customer, vehicle, date, total and status columns more space.' },
    ],
  },
  {
    date: '2026-12-10', title: 'More control over booking history',
    description: 'Choose exactly which completed records you want to remove.',
    changes: [
      { type: 'Added', title: 'Select and delete completed bookings', text: 'History now includes individual checkboxes and a select-all option for the current filter, followed by a deletion confirmation.' },
    ],
  },
  {
    date: '2026-12-09', title: 'Completed rentals, kept together',
    description: 'A dedicated place to look back at finished bookings and keep a report.',
    changes: [
      { type: 'Added', title: 'History and PDF reports', text: 'Completed rentals have their own History section, with past-six-month and year filters and an Export PDF action.' },
      { type: 'Improved', title: 'Simpler booking records', text: 'Bookings can be filtered by pick-up year. PDF reporting lives in History instead of a CSV export on Bookings.' },
      { type: 'Improved', title: 'Less clutter', text: 'The payment column was removed from History and its PDF. Business and pricing forms were removed from Settings without deleting their stored values.' },
    ],
  },
  {
    date: '2026-12-08', title: 'A more consistent car list',
    description: 'Cleaner vehicle details and photos that fit the layout.',
    changes: [
      { type: 'Fixed', title: 'Consistent image frames', text: 'Large uploads no longer expand vehicle photo containers. Images crop to fit fixed frames without stretching.' },
      { type: 'Fixed', title: 'Saving additional vehicles', text: 'Resolved a hidden database-field conflict that could prevent another vehicle from being saved.' },
      { type: 'Improved', title: 'Simplified vehicle information', text: 'License plate and fuel fields were removed from the vehicle interface.' },
    ],
  },
  {
    date: '2026-12-07', title: 'Website finishing touches',
    description: 'Foundations for a more polished public website.',
    changes: [
      { type: 'Added', title: 'Privacy and Terms pages', text: 'Added legal information pages accessible from the website footer.' },
      { type: 'Improved', title: 'Sharing and search foundations', text: 'Added social preview metadata, a preview image, sitemap and crawler instructions. Final domain configuration is still required.' },
      { type: 'Improved', title: 'Lighter images and clearer navigation', text: 'Compressed the About image, refined mobile navigation and improved text contrast and button hierarchy.' },
      { type: 'Added', title: 'Protection and performance tools', text: 'Added form honeypots, deployment security headers, and analytics and speed-insight integrations. Analytics still requires dashboard activation.' },
    ],
  },
]

const dateLabel = (value) => new Date(`${value}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

export default function Changelog() {
  const [filter, setFilter] = useState('All')
  const visible = updates.map((update) => ({ ...update, changes: update.changes.filter((change) => filter === 'All' || change.type === filter) })).filter((update) => update.changes.length)

  return (
    <>
      <header className="admin-header">
        <div>
          <h1>Changelog</h1>
          <p>The latest additions, refinements and fixes to your rental platform.</p>
        </div>
      </header>

      <div className="changelog-page">
        <section className="changelog-intro card">
          <div className="changelog-intro-icon"><Sparkles size={24} aria-hidden="true" /></div>
          <div>
            <span className="changelog-eyebrow">Always moving forward</span>
            <h2>Small details. Better experiences.</h2>
            <p className="muted">Follow what’s changed and discover improvements designed to make your day-to-day work easier.</p>
            <span className="changelog-latest-date"><Check size={14} aria-hidden="true" /> Latest update · {dateLabel(updates[0].date)}</span>
          </div>
        </section>

        <nav className="changelog-filters" aria-label="Filter updates by type">
          {['All', ...Object.keys(categories)].map((type) => (
            <button key={type} type="button" className={`chip ${filter === type ? 'active' : ''}`} aria-pressed={filter === type} onClick={() => setFilter(type)}>{type === 'All' ? 'All updates' : type}</button>
          ))}
        </nav>
        <p className="changelog-count muted small" role="status">{visible.length} {visible.length === 1 ? 'update' : 'updates'} shown · Newest first</p>

        <ol className="changelog-timeline">
          {visible.map((update) => (
            <li className={`changelog-entry ${update.date === updates[0].date ? 'is-latest' : ''}`} key={update.date}>
              <div className="changelog-date">
                <time dateTime={update.date}>{dateLabel(update.date)}</time>
                {update.date === updates[0].date && <span className="changelog-latest-badge">Latest update</span>}
              </div>
              <article className="changelog-release card" aria-labelledby={`update-${update.date}`}>
                <header>
                  <span className="changelog-release-label"><GitCommitHorizontal size={15} aria-hidden="true" /> Platform update</span>
                  <h2 id={`update-${update.date}`}>{update.title}</h2>
                  <p className="muted">{update.description}</p>
                </header>
                <ul className="changelog-changes">
                  {update.changes.map((change) => {
                    const { icon: Icon, className } = categories[change.type]
                    return (
                      <li key={change.title}>
                        <span className={`changelog-tag ${className}`}><Icon size={12} aria-hidden="true" />{change.type}</span>
                        <div><h3>{change.title}</h3><p>{change.text}</p></div>
                      </li>
                    )
                  })}
                </ul>
              </article>
            </li>
          ))}
        </ol>

        <footer className="changelog-footer">
          <Link to="/admin/help" className="btn btn-ghost btn-sm">Explore Help &amp; Guides <ArrowUpRight size={15} /></Link>
        </footer>
      </div>
    </>
  )
}
