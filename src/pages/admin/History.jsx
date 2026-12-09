import { useMemo, useState } from 'react'
import { Download, History as HistoryIcon, Trash2 } from 'lucide-react'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import Badge from '../../components/ui/Badge'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import EmptyState from '../../components/ui/EmptyState'
import { daysBetween, formatCurrency, formatDate, initials } from '../../utils/format'

export default function History() {
  const { cars, bookings, settings, deleteBooking } = useData()
  const { toast } = useToast()
  const [period, setPeriod] = useState('6m')
  const [selected, setSelected] = useState(() => new Set())
  const [confirming, setConfirming] = useState(false)
  const [savingDelete, setSavingDelete] = useState(false)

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

  const toggleRow = (id) => setSelected((prev) => {
    const next = new Set(prev)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  })

  const allSelected = filtered.length > 0 && filtered.every((b) => selected.has(b.id))
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(filtered.map((b) => b.id)))

  const changePeriod = (e) => {
    setPeriod(e.target.value)
    setSelected(new Set())
  }

  const confirmDelete = async () => {
    setSavingDelete(true)
    try {
      await Promise.all([...selected].map((id) => deleteBooking(id)))
      toast(`${selected.size} ${selected.size === 1 ? 'booking' : 'bookings'} deleted`, 'success')
      setSelected(new Set())
      setConfirming(false)
    } catch (err) {
      toast(`Could not delete: ${err.message}`, 'error')
    } finally {
      setSavingDelete(false)
    }
  }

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
      head: [['Ref', 'Customer', 'Phone', 'Vehicle', 'Dates', 'Days', 'Total']],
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
          {selected.size > 0 && (
            <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>
              <Trash2 size={16} />
              Delete ({selected.size})
            </button>
          )}
          <select className="select" value={period} onChange={changePeriod} aria-label="Filter by period">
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
                  <th style={{ width: 40 }}>
                    <input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label="Select all" />
                  </th>
                  <th>Customer</th>
                  <th>Vehicle</th>
                  <th>Dates</th>
                  <th>Days</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => {
                  const car = carById(b.carId)
                  return (
                    <tr key={b.id}>
                      <td>
                        <input type="checkbox" checked={selected.has(b.id)} onChange={() => toggleRow(b.id)} aria-label={`Select booking ${b.id}`} />
                      </td>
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
                      <td><Badge status={b.status} /></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={confirming}
        title="Delete bookings"
        message={`Permanently delete ${selected.size} completed ${selected.size === 1 ? 'booking' : 'bookings'}? This cannot be undone.`}
        confirmLabel={savingDelete ? 'Deleting...' : 'Delete'}
        onConfirm={confirmDelete}
        onClose={() => setConfirming(false)}
      />
    </>
  )
}
