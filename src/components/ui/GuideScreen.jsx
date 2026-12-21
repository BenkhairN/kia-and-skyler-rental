import { CalendarCheck, CarFront, ChevronLeft, ChevronRight, Clock, DollarSign, Download, Eye, Pencil, Plus, Search, Sun, Trash2 } from 'lucide-react'

const vehicles = [
  ['Sample Sedan', '2026 · Blue', 'Sedan', '5', '$70'],
  ['Sample Compact', '2022 · White', 'Sedan', '5', '$55'],
  ['Sample SUV', '2023 · Red', 'SUV', '5', '$95'],
]

export default function GuideScreen({ title, areas, onSelect }) {
  const control = (index, content, className = 'btn btn-outline btn-sm') => (
    <button type="button" className={`guide-control ${className}`} aria-label={`Explain ${areas[index][0]}`} aria-haspopup="dialog" onClick={(e) => onSelect(index, e.currentTarget)}>{content}</button>
  )
  const search = (index, text) => control(index, <><Search size={15} /><span>{text}</span></>, 'input guide-search')
  const status = (index, available = true) => control(index, <><span className={`guide-status-switch ${available ? 'is-on' : ''}`} aria-hidden="true"><span /></span><span>{available ? 'Available' : 'Maintenance'}</span></>, 'guide-status-control')
  const customer = (name = 'Sample Guest') => <span className="cell-person"><span className="avatar avatar-sm">SG</span><span><strong>{name}</strong><span>DEMO-001</span></span></span>
  const bookingRows = (history = false) => (
    <div className="table-wrap"><table className="table"><thead><tr>{history && <th>{control(4, <span className="guide-checkbox" />, 'btn-icon')}</th>}<th>Customer</th><th>Vehicle</th><th>Dates</th><th>Total</th><th>Status</th>{!history && <th>Actions</th>}</tr></thead>
      <tbody>{[0, 1].map((row) => <tr key={row}>{history && <td>{control(4, <span className="guide-checkbox" />, 'btn-icon')}</td>}<td>{control(history ? 0 : 2, customer(), 'guide-cell-button')}</td><td className="td-muted">Sample Sedan</td><td className="td-muted">Dec {10 + row * 4} – {13 + row * 4}</td><td>{control(history ? 2 : 5, '$210', 'guide-cell-button td-strong')}</td><td>{history ? <span className="badge badge-success">Completed</span> : control(3, <span>Pending <ChevronRight size={12} /></span>, 'select guide-inline-select')}</td>{!history && <td><span className="row-actions">{control(2, <Eye size={16} />, 'btn-icon')}{control(2, <Pencil size={16} />, 'btn-icon')}{control(6, <Trash2 size={16} />, 'btn-icon')}</span></td>}</tr>)}</tbody>
    </table></div>
  )

  return (
    <div className={`guide-replica guide-replica-${title.toLowerCase()}`}>
      <header className="guide-replica-header">
        <div><h3>{title}</h3><p className="muted small">{title === 'Vehicles' ? '3 cars in your list.' : 'Interactive preview · Sample data'}</p></div>
        <div className="guide-replica-actions">
          {title === 'Settings' ? control(3, <span className="avatar avatar-sm">A</span>, 'guide-cell-button') : <span className="avatar avatar-sm" aria-hidden="true">A</span>}
        </div>
      </header>

      {title === 'Dashboard' && <>
        <div className="guide-replica-stats">{[[CarFront, '6', '4 available now'], [CalendarCheck, '3', 'Accepted rentals'], [DollarSign, '$840', 'Active and completed rentals'], [Clock, '2', 'Waiting for confirmation']].map(([Icon, value, hint], index) => control(index, <><span className="stat-icon"><Icon size={20} /></span><span className="stat-body"><span className="stat-label">{areas[index][0]}</span><strong className="stat-value">{value}</strong><span className="stat-hint">{hint}</span></span></>, 'stat-card card'))}</div>
        {control(4, <><span className="guide-panel-heading"><strong>Today's rentals</strong><span>Dec 15</span></span><span className="guide-today-cols"><span>● Pick-ups today <strong>1</strong></span><span>● Returns today <strong>1</strong></span><span className="guide-today-overdue">● Overdue returns <strong>1</strong></span></span><span className="guide-today-row">Sample Guest · Sample Sedan</span></>, 'card guide-panel-button')}
        <div className="guide-replica-dashboard-panels">
          {control(5, <><span className="guide-panel-heading"><strong>Revenue by month</strong><span>Last 6 months</span></span><span className="guide-demo-chart">{[35, 60, 45, 80, 55, 95].map((height, i) => <span key={i} style={{ height: `${height}%` }} />)}</span><span className="guide-chart-months">Jul　 Aug　 Sep　 Oct　 Nov　 Dec</span></>, 'card guide-panel-button')}
          {control(6, <><span className="guide-panel-heading"><strong>Car status</strong><span>Manage →</span></span><span>Available <strong>4</strong></span><span className="guide-demo-progress"><span /></span><span>In maintenance <strong>1</strong></span><span className="guide-demo-progress"><span style={{ width: '17%' }} /></span></>, 'card guide-panel-button')}
        </div>
        <section className="card guide-replica-table"><div className="guide-panel-heading"><strong>Recent bookings</strong>{control(7, 'All bookings →', 'btn btn-ghost btn-sm')}</div><div className="table-wrap"><table className="table"><thead><tr><th>Customer</th><th>Vehicle</th><th>Dates</th><th>Total</th><th>Status</th></tr></thead><tbody><tr><td>{control(7, customer(), 'guide-cell-button')}</td><td>Sample Sedan</td><td>Dec 10 – Dec 13</td><td>$210</td><td><span className="badge badge-warning">Pending</span></td></tr></tbody></table></div></section>
      </>}

      {title === 'Vehicles' && <section className="card guide-replica-table">
        <div className="toolbar">{search(1, 'Search model or color')}{control(1, <>All statuses <ChevronRight size={12} /></>, 'select guide-inline-select')}<span className="toolbar-right"><span className="muted small">3 shown</span>{control(0, <><Plus size={15} />Add vehicle</>, 'btn btn-gold btn-sm')}</span></div>
        <div className="table-wrap"><table className="table"><thead><tr><th>Vehicle</th><th>Category</th><th>Seats</th><th>Rate</th><th>Status</th><th>Actions</th></tr></thead><tbody>{vehicles.map(([name, details, category, seats, rate], row) => <tr key={name}><td><span className="cell-vehicle guide-vehicle-cell"><span className="guide-vehicle-thumb"><CarFront size={28} /></span><span><strong>{name}</strong><span className="muted small">{details}</span></span></span></td><td className="td-muted">{category}</td><td className="td-muted">{seats}</td><td className="td-strong">{rate}<span className="muted small">/day</span></td><td>{status(row === 2 ? 3 : 2, row !== 2)}</td><td><span className="row-actions">{control(4, <Pencil size={16} />, 'btn-icon')}{control(5, <Trash2 size={16} />, 'btn-icon')}</span></td></tr>)}</tbody></table></div>
      </section>}

      {title === 'Bookings' && <section className="card guide-replica-table"><div className="toolbar">{search(1, 'Search reference, customer or vehicle')}{control(1, 'All years', 'select guide-inline-select')}{control(1, 'All · Pending · Confirmed · Completed', 'chip')}<span className="toolbar-right">{control(0, <><Plus size={15} />New booking</>, 'btn btn-gold btn-sm')}</span></div>{bookingRows()}<div className="guide-replica-note">{control(4, 'Overlapping dates — check booking', 'btn btn-outline btn-sm')}</div></section>}

      {title === 'History' && <section className="card guide-replica-table"><div className="toolbar">{control(1, <>Past 6 months <ChevronRight size={12} /></>, 'select guide-inline-select')}<span className="toolbar-right">{control(5, <><Trash2 size={15} />Delete (2)</>, 'btn btn-danger btn-sm')}{control(3, <><Download size={15} />Export PDF</>, 'btn btn-gold btn-sm')}</span></div><div className="guide-panel-heading">{control(2, '2 completed bookings · $420 total', 'guide-cell-button')}</div>{bookingRows(true)}</section>}

      {title === 'Calendar' && <section className="card card-pad">
        <div className="guide-calendar-toolbar">{control(0, <ChevronLeft size={18} />, 'btn-icon')}<strong>December</strong>{control(0, <ChevronRight size={18} />, 'btn-icon')}{control(1, '● Pending　● Confirmed　● Completed', 'guide-cell-button')}{control(0, 'This month', 'btn btn-outline btn-sm')}</div>
        <div className="guide-calendar-week">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => <span key={day}>{day}</span>)}</div>
        <div className="guide-calendar-grid">{Array.from({ length: 21 }, (_, i) => <div key={i}><span>{i + 1}</span>{i >= 9 && i <= 12 && control(2, 'Sample Guest', 'guide-calendar-booking')}{i === 11 && control(3, '+2 more', 'guide-cell-button small')}</div>)}</div>
      </section>}

      {title === 'Customers' && <section className="card guide-replica-table"><div className="toolbar">{search(0, 'Search customers')}<span className="toolbar-right muted small">2 shown</span></div><div className="table-wrap"><table className="table"><thead><tr><th>Customer</th><th>Phone</th><th>Email</th><th>Bookings</th><th>Total spent</th><th>Last rental</th></tr></thead><tbody>{[0, 1].map((i) => <tr key={i}><td>{control(1, customer(i ? 'Sample Renter' : 'Sample Guest'), 'guide-cell-button')}</td><td className="td-muted">(242) 555-0100</td><td className="td-muted">guest@example.com</td><td className="td-muted">3</td><td>{control(2, '$420', 'guide-cell-button td-strong')}</td><td className="td-muted">Dec 10</td></tr>)}</tbody></table></div></section>}

      {title === 'Feedback' && <div className="guide-feedback-list">{[0, 1].map((i) => <article className="card card-pad" key={i}><div className="guide-panel-heading">{control(0, <strong>Sample Guest</strong>, 'guide-cell-button')}{control(1, i ? 'Read' : '● Unread', 'badge badge-warning')}</div>{control(0, 'Great experience! Thank you for the rental.', 'guide-cell-button')}{control(2, '★★★★★ · guest@example.com', 'guide-cell-button gold-text')}{control(3, <Trash2 size={16} />, 'btn-icon')}</article>)}</div>}

      {title === 'Settings' && <div className="guide-settings-example"><section className="card card-pad"><h4>Appearance</h4><div className="sidebar-preference mt-4"><span>Light / dark mode</span>{control(0, <><Sun size={18} />Light mode</>)}</div><div className="sidebar-preference mt-4"><span>Auto-collapse sidebar</span>{control(1, <span className="guide-status-switch is-on"><span /></span>, 'btn-icon')}</div></section><section className="card card-pad"><h4>Admin account</h4><p className="muted small mt-2">Signed in as admin@example.com</p><div className="form-grid mt-4"><span className="field"><span>New password</span>{control(2, '••••••••', 'input guide-password')}</span><span className="field"><span>Confirm new password</span>{control(2, '••••••••', 'input guide-password')}</span></div><div className="mt-4">{control(2, 'Update password', 'btn btn-gold btn-sm')}</div></section></div>}
    </div>
  )
}
