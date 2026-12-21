import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { toISO, bookedDateSet } from '../../utils/availability'

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

export default function AvailabilityCalendar({ bookings, carId }) {
  const today = toISO(new Date())
  const booked = useMemo(() => bookedDateSet(bookings, carId), [bookings, carId])

  const [view, setView] = useState(() => {
    const d = new Date()
    return { year: d.getFullYear(), month: d.getMonth() }
  })

  const cells = useMemo(() => {
    const first = new Date(view.year, view.month, 1)
    const offset = first.getDay()
    const count = new Date(view.year, view.month + 1, 0).getDate()
    const list = []
    for (let i = 0; i < offset; i += 1) list.push(null)
    for (let d = 1; d <= count; d += 1) list.push(toISO(new Date(view.year, view.month, d)))
    return list
  }, [view])

  const move = (delta) =>
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })

  const now = new Date()
  const canPrev = view.year > now.getFullYear() || view.month > now.getMonth()
  const monthName = new Date(view.year, view.month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <div className="avail">
      <div className="avail-head">
        <button type="button" className="btn-icon" onClick={() => move(-1)} disabled={!canPrev} aria-label="Previous month">
          <ChevronLeft size={16} />
        </button>
        <strong>{monthName}</strong>
        <button type="button" className="btn-icon" onClick={() => move(1)} aria-label="Next month">
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="avail-week">
        {WEEKDAYS.map((d) => <span key={d}>{d}</span>)}
      </div>
      <div className="avail-grid">
        {cells.map((iso, i) => {
          if (!iso) return <span key={`e-${i}`} />
          const day = Number(iso.slice(8, 10))
          const past = iso < today
          const isBooked = booked.has(iso)
          return (
            <span
              key={iso}
              className={`avail-day ${past ? 'is-past' : ''} ${isBooked ? 'is-booked' : ''} ${iso === today ? 'is-today' : ''}`}
              title={isBooked ? 'Booked' : past ? 'Past' : 'Available'}
            >
              {day}
            </span>
          )
        })}
      </div>
      <div className="avail-legend">
        <span><i className="avail-dot is-free" /> Available</span>
        <span><i className="avail-dot is-busy" /> Booked</span>
      </div>
    </div>
  )
}
