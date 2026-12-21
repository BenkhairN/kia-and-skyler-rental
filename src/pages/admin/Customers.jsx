import { useMemo, useState } from 'react'
import { Search, Users } from 'lucide-react'
import { useData } from '../../context/DataContext'
import EmptyState from '../../components/ui/EmptyState'
import { formatCurrency, formatDate, initials } from '../../utils/format'

export default function Customers() {
  const { bookings } = useData()
  const [query, setQuery] = useState('')

  const customers = useMemo(() => {
    const map = new Map()
    bookings.forEach((b) => {
      const key = (b.customerEmail || b.customerPhone || b.customerName).toLowerCase()
      const existing = map.get(key) || {
        key,
        name: b.customerName,
        email: b.customerEmail,
        phone: b.customerPhone,
        bookings: 0,
        spent: 0,
        lastDate: '',
      }
      existing.bookings += 1
      if (['active', 'completed'].includes(b.status)) existing.spent += b.total || 0
      if (b.pickupDate > existing.lastDate) existing.lastDate = b.pickupDate
      map.set(key, existing)
    })
    const q = query.trim().toLowerCase()
    return [...map.values()]
      .filter((c) => !q || `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(q))
      .sort((a, b) => b.spent - a.spent)
  }, [bookings, query])

  return (
    <>
      <header className="admin-header">
        <div>
          <h1>Customers</h1>
          <p>{customers.length} customers from your booking history.</p>
        </div>
      </header>

      <section className="card">
        <div className="toolbar">
          <div className="input-icon">
            <Search size={16} />
            <input className="input" placeholder="Search customers" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <span className="toolbar-right">{customers.length} shown</span>
        </div>

        {customers.length === 0 ? (
          <EmptyState icon={Users} title="No customers yet" text="Customers appear here automatically once bookings come in." />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Bookings</th>
                  <th>Total spent</th>
                  <th>Last rental</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.key}>
                    <td>
                      <div className="cell-person">
                        <div className="avatar avatar-sm">{initials(c.name)}</div>
                        <strong>{c.name}</strong>
                      </div>
                    </td>
                    <td className="td-muted">{c.phone || '-'}</td>
                    <td className="td-muted">{c.email || '-'}</td>
                    <td className="td-muted">{c.bookings}</td>
                    <td className="td-strong">{formatCurrency(c.spent)}</td>
                    <td className="td-muted">{formatDate(c.lastDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
