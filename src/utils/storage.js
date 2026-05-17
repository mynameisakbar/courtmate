const KEY = (id) => `courtmate_session_${id}`
const ORGANIZER_KEY = (id) => `courtmate_organizer_${id}`

export function saveSession(session) {
  localStorage.setItem(KEY(session.id), JSON.stringify(session))
}

export function loadSession(id) {
  const raw = localStorage.getItem(KEY(id))
  return raw ? JSON.parse(raw) : null
}

export function markAsOrganizer(sessionId) {
  localStorage.setItem(ORGANIZER_KEY(sessionId), '1')
}

export function isOrganizer(sessionId) {
  return localStorage.getItem(ORGANIZER_KEY(sessionId)) === '1'
}

export function updateSession(id, patch) {
  const session = loadSession(id)
  if (!session) return null
  const updated = { ...session, ...patch }
  saveSession(updated)
  return updated
}

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000

export function isSessionExpired(session) {
  if (!session?.createdAt) return false
  return Date.now() - session.createdAt > THIRTY_DAYS_MS
}
