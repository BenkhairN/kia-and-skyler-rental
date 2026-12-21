import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MousePointerClick, X } from 'lucide-react'
import GuideScreen from './GuideScreen'

const screens = {
  Dashboard: [
    ['Total vehicles', '6', 'Shows how many cars you have and how many are available now.'],
    ['Active & confirmed', '3', 'Shows the number of accepted and active rentals.'],
    ['Revenue', '$840', 'Adds the rental totals of active and completed bookings. This is rental value, not proof of payment.'],
    ['Pending requests', '2', 'Shows requests waiting for your review. Go to Bookings to accept or cancel them.'],
    ['Today\'s rentals', 'Pick-ups · Returns · Overdue', 'Lists rentals needing attention today: vehicles going out, vehicles coming back, and active bookings past their return date. Click a row to open it in Bookings. Mark finished rentals Completed to clear the overdue list.'],
    ['Revenue by month', 'Last 6 months', 'Compares rental totals by pick-up month, including pending bookings but excluding cancelled ones.'],
    ['Car status', '4 available · 1 in maintenance', 'Shows which cars are available or in maintenance. Manage opens the Vehicles page.'],
    ['Recent bookings', 'Sample guest · Sample sedan · $210 · Pending', 'Shows the six newest booking records. All bookings opens the full list.'],
  ],
  Vehicles: [
    ['Add vehicle', '+ Add vehicle', 'Adds a new car to your rental list.'],
    ['Search & filters', 'Search model or color · Status', 'Finds a vehicle by model or color and narrows the list by status.'],
    ['Available', 'Available', 'Means the vehicle is not marked for maintenance. Check its rental dates before accepting a booking.'],
    ['Maintenance', 'In maintenance', 'Marks a vehicle as out of service so it should not be offered for rental until it is ready again.'],
    ['Edit vehicle', 'Pencil', 'Updates an existing vehicle’s details, photos and daily rental rate.'],
    ['Remove vehicle', 'Trash', 'Removes a car from your list after confirmation. Check its existing bookings before removing it.'],
  ],
  Bookings: [
    ['New booking', '+ New booking', 'Records a rental manually, including past rentals not booked through the website. Vehicles are shown as photo cards — select one, then enter the customer details and dates.'],
    ['Search & filters', 'Search · Year · Status', 'Finds bookings by reference, customer or vehicle. You can also filter by pick-up year and status.'],
    ['View / edit', 'Eye · Pencil', 'The eye opens full booking details. The pencil lets you change the booking information.'],
    ['Booking status', 'Pending · Confirmed · Completed', 'Pending needs review. Confirmed is accepted. Completed means the rental has finished and appears in History. Cancelled means it will not go ahead.'],
    ['Overlap warning', 'Check dates', 'Warns that another rental uses the same vehicle on overlapping dates. Review the conflict before confirming.'],
    ['Payment record', 'Mark paid / unpaid', 'Records whether payment was received. These buttons do not charge or refund a customer.'],
    ['Delete booking', 'Trash', 'Permanently removes the booking after confirmation. Use Cancelled instead if you want to keep its record.'],
  ],
  Calendar: [
    ['Month navigation', '‹  December  › · This month', 'Moves between months. This month brings you back to the current month.'],
    ['Status colors', 'Pending · Confirmed · Picked up · Completed', 'The colors help you recognize each booking’s status. Cancelled bookings are not shown.'],
    ['Calendar bookings', '12 · Sample guest', 'Shows rentals across their booked dates. Click a booking on the real calendar to find it in Bookings.'],
    ['More bookings', '+2 more', 'Means that date has additional bookings beyond the three shown. Check Bookings to see them all.'],
  ],
  History: [
    ['Completed bookings', 'Sample guest · Completed · $210', 'Keeps completed rental records visible. Mark a finished rental Completed in Bookings to show it here.'],
    ['Period filter', 'Past 6 months / Year', 'Shows completed rentals from the past six months or a chosen year, based on their pick-up dates.'],
    ['History total', '3 completed bookings · $630 total', 'Shows the count and rental value of the completed bookings in the selected period.'],
    ['Export PDF', 'Export PDF', 'Downloads a PDF of all bookings in the selected period, regardless of which checkboxes are ticked.'],
    ['Select bookings', 'Select all / individual rows', 'Chooses individual bookings or all bookings in the current filter for deletion.'],
    ['Delete selected', 'Delete (2)', 'Permanently deletes the selected booking records, not just their History entries. Type DELETE to confirm when deleting several. Failed deletions remain selected for review. This also affects Bookings and summary totals.'],
  ],
  Customers: [
    ['Customer search', 'Search customers', 'Finds customers by name, email or phone. Customers are created automatically from bookings.'],
    ['Customer row', 'Sample guest · 3 bookings', 'Shows each customer built from booking records — contact details, booking count, total spent and latest rental. Correct their information through the related bookings.'],
    ['Total spent', '$420', 'Adds the customer’s active and completed rental totals. Payment should still be checked separately.'],
  ],
  Feedback: [
    ['Read feedback', 'Sample guest · Great experience!', 'Opens the visitor’s full message, rating and any contact details provided.'],
    ['Unread feedback', '1 unread', 'Shows how many submissions have not been opened yet. Opening one marks it as read.'],
    ['Follow up', 'Visitor contact details', 'Use the provided email or phone to contact the visitor separately. This page does not send replies.'],
    ['Delete feedback', 'Delete', 'Permanently removes a submission after confirmation.'],
  ],
  Settings: [
    ['Light / dark mode', 'Light / dark mode', 'Switches the interface between light and dark themes.'],
    ['Auto-collapse sidebar', 'Auto-collapse sidebar · On', 'Expands the desktop sidebar on hover and collapses it when you leave. The bottom button also works without turning this setting off.'],
    ['Change password', 'Update password', 'Changes the signed-in administrator’s password. Enter the new password twice, then choose Update password.'],
    ['Profile menu', 'Settings · Help & Guides · Log out', 'The A avatar opens your settings, these guides and the option to log out. The bell beside it lists new bookings, returns due and unread feedback — each can be deleted individually, or tick the checkboxes and use Delete to clear several. Clicking a booking notification jumps to that booking and flashes it. New bookings keep a gold border until you open them, which also clears their notification. The search box finds admin sections by name, and recently visited sections appear first.'],
  ],
}

export default function GuidePreview({ title }) {
  const [selected, setSelected] = useState(null)
  const popupRef = useRef(null)
  const areas = screens[title]

  useLayoutEffect(() => {
    if (!selected) return undefined
    const popup = popupRef.current
    const position = () => {
      const rect = selected.anchor.getBoundingClientRect()
      const width = popup.offsetWidth
      const height = popup.offsetHeight
      const left = Math.max(12, Math.min(rect.left + rect.width / 2 - width / 2, window.innerWidth - width - 12))
      const below = rect.bottom + height + 20 <= window.innerHeight
      const top = below ? rect.bottom + 12 : Math.max(12, rect.top - height - 12)
      popup.style.left = `${left}px`
      popup.style.top = `${top}px`
      popup.style.setProperty('--guide-arrow-left', `${Math.max(16, Math.min(rect.left + rect.width / 2 - left, width - 16))}px`)
      popup.dataset.side = below ? 'below' : 'above'
    }
    position()
    popup.querySelector('button')?.focus({ preventScroll: true })
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)
    return () => {
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position, true)
    }
  }, [selected])

  useEffect(() => {
    if (!selected) return undefined
    const outside = (event) => {
      if (!popupRef.current?.contains(event.target) && !selected.anchor.contains(event.target)) setSelected(null)
    }
    const escape = (event) => {
      if (event.key === 'Escape') {
        selected.anchor.focus({ preventScroll: true })
        setSelected(null)
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [selected])

  const close = () => {
    selected.anchor.focus({ preventScroll: true })
    setSelected(null)
  }

  return (
    <section className="guide-preview" aria-label={`${title} interactive example`}>
      <div className="guide-preview-instructions">
        <MousePointerClick size={18} aria-hidden="true" />
        <span>Click a button, switch or action icon for a short explanation.</span>
      </div>
      <GuideScreen title={title} areas={areas} onSelect={(index, anchor) => setSelected({ index, anchor })} />
      <p className="muted small mt-2">Sample data only. These controls explain functions without changing real records.</p>
      {selected && createPortal(
        <div className="guide-callout" ref={popupRef} role="dialog" aria-modal="false" aria-labelledby={`guide-callout-${title}`}>
          <span className="guide-callout-arrow" aria-hidden="true" />
          <header><strong id={`guide-callout-${title}`}>{areas[selected.index][0]}</strong><button type="button" className="btn-icon" onClick={close} aria-label="Close explanation"><X size={16} /></button></header>
          <p>{areas[selected.index][2]}</p>
        </div>,
        document.body,
      )}
    </section>
  )
}
