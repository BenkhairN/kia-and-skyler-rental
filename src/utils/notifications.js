const KEY = 'ksr:notif-seen'
const TRACK_KEY = 'ksr:notif-tracked'
const EVENT = 'ksr:notif-seen'

const load = (key) => {
  try {
    return new Set(JSON.parse(localStorage.getItem(key) || '[]'))
  } catch {
    return new Set()
  }
}

export const getSeen = () => load(KEY)

export const getTracked = () => load(TRACK_KEY)

export const trackBookings = (ids) => {
  const tracked = getTracked()
  let changed = false
  ids.forEach((id) => {
    if (!tracked.has(id)) {
      tracked.add(id)
      changed = true
    }
  })
  if (changed) {
    try {
      localStorage.setItem(TRACK_KEY, JSON.stringify([...tracked].slice(-500)))
    } catch {}
  }
}

export const markSeen = (key) => {
  const seen = getSeen()
  if (seen.has(key)) return
  seen.add(key)
  try {
    localStorage.setItem(KEY, JSON.stringify([...seen].slice(-300)))
  } catch {}
  window.dispatchEvent(new CustomEvent(EVENT))
}

export const onSeenChange = (handler) => {
  window.addEventListener(EVENT, handler)
  return () => window.removeEventListener(EVENT, handler)
}
