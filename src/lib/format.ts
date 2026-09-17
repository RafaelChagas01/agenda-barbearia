export const TIME_ZONE = 'America/Sao_Paulo'

export const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

export function onlyDigits(value: string) {
  return value.replace(/\D/g, '')
}

export function formatPhone(digits: string) {
  const d = onlyDigits(digits)
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return d
}

export function formatPrice(cents: number) {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/g, '')
}

/** Data de hoje em Brasília no formato AAAA-MM-DD. */
export function todayInBrazil(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(now)
}

export function addDays(isoDay: string, days: number) {
  const date = new Date(`${isoDay}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function weekdayOf(isoDay: string) {
  return new Date(`${isoDay}T12:00:00Z`).getUTCDay()
}

export function formatTime(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}

export function formatDayLong(isoDay: string) {
  return new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(
    new Date(`${isoDay}T12:00:00Z`),
  )
}

export function formatDayShort(isoDay: string) {
  return new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', day: '2-digit', month: '2-digit' }).format(
    new Date(`${isoDay}T12:00:00Z`),
  )
}

/** Dia (AAAA-MM-DD) em Brasília de um timestamp. */
export function dayInBrazil(iso: string) {
  return todayInBrazil(new Date(iso))
}

export function shortTime(value: string) {
  return value.slice(0, 5)
}
