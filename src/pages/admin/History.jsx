import { useMemo, useState } from 'react'
import { Download, History as HistoryIcon } from 'lucide-react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import { useData } from '../../context/DataContext'
import Badge from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import { daysBetween, formatCurrency, formatDate, initials } from '../../utils/format'

export default function History() {
  const { cars, bookings, settings } = useData()
  const [period, setPeriod] = useState('6m')

  const completed = useMemo(
    () => bookings.filter((b) => b.status === 'completed').sort((a, b) => (a.pickupDate < b.pickupDate ? 1 : -1)),
    [bookings]
  )

  const years = useMemo(
    () => [...new Set(completed.map((b) => (b.pickupDate || '').slice(0, 4)).filter(Boolean))].sort().reverse(),
    [completed]
  )

  const filtered = useMemo(() => {
    if (period === '6m') {
      const cutoff = new Date()
      cutoff.setMonth(cutoff.getMonth() - 6)
      return completed.filter((b) => new Date(`${b.pickupDate}T00:00:00`) >= cutoff)
    }
    return completed.filter((b) => (b.pickupDate || '').startsWith(period))
  }, [completed, period])

  const periodLabel = period === '6m' ? 'Past 6 months' : `Year ${period}`
  const totalRevenue = filtered.reduce((sum, b) => sum + (b.total || 0), 0)

  const carById = (id) => cars.find((c) => c.id === id)

  const exportPdf = () => {
    const doc = new jsPDF()
    doc.setFontSize(16)
    doc.text(`${settings.businessName || 'Rental'} — Completed Bookings`, 14, 18)
    doc.setFontSize(11)
    doc.setTextColor(90)
    doc.text(`${periodLabel} · ${filtered.length} bookings · Total: ${formatCurrency(totalRevenue)}`, 14, 26)
    doc.text(`Generated ${new Date().toLocaleDateString('en-US')}`, 14, 32)

    autoTable(doc, {
      startY: 38,
      head: [['Ref', 'Customer', 'Phone', 'Vehicle', 'Dates', 'Days', 'Total', 'Payment']],
      body: filtered.map((b) => {
        const car = carById(b.carId)
        return [
          b.id,
          b.customerName,
          b.customerPhone,
          car ? `${car.year} ${car.name}` : 'Removed vehicle',
          `${formatDate(b.pickupDate)} - ${formatDate(b.returnDate)}`,
          daysBetween(b.pickupDate, b.returnDate),
          formatCurrency(b.total),
          b.paid ? 'Paid' : 'Unpaid',
        ]
      }),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [11, 27, 74] },
    })

    doc.save(`booking-history-${period === '6m' ? 'past-6-months' : period}.pdf`)
  }

  return (
    <>
      <header className="admin-header">
        <div>
          <h1>History</h1>
          <p>{filtered.length} completed bookings · {formatCurrency(totalRevenue)} total</p>
        </div>
        <div className="flex gap-2">
          <select className="select" value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Filter by period">
            <option value="6m">Past 6 months</option>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <button type="button" className="btn btn-gold" onClick={exportPdf} disabled={!filtered.length}>
            <Download size={16} />
            Export PDF
          </button>
        </div>
      </header>

      <section className="card">
        {filtered.length === 0 ? (
          <EmptyState icon={HistoryIcon} title="No completed bookings" text="Bookings appear here once they are marked completed." />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Vehicle</th>
                  <th>Dates</th>
                  <th>Days</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => {
                  const car = carById(b.carId)
                  return (
                    <tr key={b.id}>
                      <td>
                        <div className="cell-person">
                          <div className="avatar avatar-sm">{initials(b.customerName)}</div>
                          <div>
                            <strong>{b.customerName}</strong>
                            <span>{b.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="td-muted">{car ? `${car.year} ${car.name}` : 'Removed vehicle'}</td>
                      <td className="td-muted">{formatDate(b.pickupDate)} - {formatDate(b.returnDate)}</td>
                      <td className="td-muted">{daysBetween(b.pickupDate, b.returnDate)}</td>
                      <td className="td-strong">{formatCurrency(b.total)}</td>
                      <td className="td-muted">{b.paid ? 'Paid' : 'Unpaid'}</td>
                      <td><Badge status={b.status} /></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
