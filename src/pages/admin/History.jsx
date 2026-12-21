import { useMemo, useRef, useState } from 'react'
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
  const [pendingDelete, setPendingDelete] = useState([])
  const [confirmation, setConfirmation] = useState('')
  const [deleteReport, setDeleteReport] = useState('')
  const [savingDelete, setSavingDelete] = useState(false)
  const deletingRef = useRef(false)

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

  const requestDelete = () => {
    if (deletingRef.current) return
    const targets = filtered.filter((b) => selected.has(b.id))
    if (!targets.length) return
    setPendingDelete(targets.map(({ id, customerName }) => ({ id, customerName })))
    setConfirmation('')
  }

  const closeDelete = () => {
    if (!deletingRef.current) {
      setPendingDelete([])
      setConfirmation('')
    }
  }

  const confirmDelete = async () => {
    if (deletingRef.current || !pendingDelete.length || (pendingDelete.length > 1 && confirmation !== 'DELETE')) return
    deletingRef.current = true
    setSavingDelete(true)
    setDeleteReport('')
    try {
      const results = await Promise.allSettled(pendingDelete.map(async ({ id }) => {
        if (!completed.some((b) => b.id === id)) throw new Error('Booking is no longer completed or available. Refresh and review it before retrying.')
        await deleteBooking(id)
      }))
      const failed = pendingDelete.filter((_, index) => results[index].status === 'rejected')
      const deleted = pendingDelete.length - failed.length
      const summary = `${deleted} ${deleted === 1 ? 'booking' : 'bookings'} deleted.${failed.length ? ` ${failed.length} could not be deleted and remain selected. Review them before retrying.` : ''}`
      setSelected(new Set(failed.map((b) => b.id)))
      setPendingDelete([])
      setConfirmation('')
      const firstError = results.find((result) => result.status === 'rejected')
      setDeleteReport(firstError ? `${summary} ${firstError.reason?.message || 'Please try again later.'}` : summary)
      toast(summary, failed.length ? 'error' : 'success')
    } finally {
      deletingRef.current = false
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
      </header>

      {deleteReport && <p className="card card-pad mb-4" role="status">{deleteReport}</p>}

      <section className="card">
        <div className="toolbar">
          <select className="select" value={period} onChange={changePeriod} disabled={pendingDelete.length > 0} aria-label="Filter by period">
            <option value="6m">Past 6 months</option>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <span className="toolbar-right">
            {selected.size > 0 && (
              <button type="button" className="btn btn-danger btn-sm" onClick={requestDelete} disabled={pendingDelete.length > 0}>
                <Trash2 size={15} />
                Delete ({selected.size})
              </button>
            )}
            <button type="button" className="btn btn-gold btn-sm" onClick={exportPdf} disabled={!filtered.length}>
              <Download size={15} />
              Export PDF
            </button>
          </span>
        </div>
        {filtered.length === 0 ? (
          <EmptyState icon={HistoryIcon} title="No completed bookings" text="Bookings appear here once they are marked completed." />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: 40 }}>
                    <input type="checkbox" checked={allSelected} onChange={toggleAll} disabled={pendingDelete.length > 0} aria-label="Select all" />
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
                        <input type="checkbox" checked={selected.has(b.id)} onChange={() => toggleRow(b.id)} disabled={pendingDelete.length > 0} aria-label={`Select booking ${b.id}`} />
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
        open={pendingDelete.length > 0}
        title="Delete bookings"
        message={`Permanently delete ${pendingDelete.length} completed ${pendingDelete.length === 1 ? 'booking' : 'bookings'}? This removes the actual booking records and affects summary totals. This cannot be undone.`}
        confirmLabel={savingDelete ? 'Deleting...' : 'Delete'}
        busy={savingDelete}
        confirmDisabled={pendingDelete.length > 1 && confirmation !== 'DELETE'}
        onConfirm={confirmDelete}
        onClose={closeDelete}
      >
        <ul className="history-delete-targets mt-4">
          {pendingDelete.map((b) => <li key={b.id}><strong>{b.id}</strong> — {b.customerName}</li>)}
        </ul>
        {pendingDelete.length > 1 && (
          <div className="field mt-4">
            <label htmlFor="history-delete-confirmation">Type DELETE to confirm</label>
            <input id="history-delete-confirmation" className="input" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} disabled={savingDelete} autoComplete="off" spellCheck={false} />
          </div>
        )}
        <p className="muted small mt-4" role="status">{savingDelete ? 'Deleting selected bookings. Please wait…' : 'Export a PDF first if you need a copy.'}</p>
      </ConfirmDialog>
    </>
  )
}
