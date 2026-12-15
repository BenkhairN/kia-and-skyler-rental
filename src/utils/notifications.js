const KEY = 'ksr:notif-seen'
const EVENT = 'ksr:notif-seen'

export const getSeen = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) || '[]'))
  } catch {
    return new Set()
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
