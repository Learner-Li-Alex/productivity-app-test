export const api = window.api

export const todayISO = () => new Date().toISOString().slice(0, 10)

export const storageKey = (prefix, date = todayISO()) => `${prefix}-${date}`

export const shiftDate = (iso, delta) => {
  const d = new Date(iso)
  d.setDate(d.getDate() + delta)
  return d.toISOString().slice(0, 10)
}
