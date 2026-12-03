export type MonthStamp = `${number}-${number}`

const index = (stamp: MonthStamp) => {
  const [year, month] = stamp.split('-').map(Number)
  return year * 12 + month - 1
}

const today = () => {
  const now = new Date()
  return now.getFullYear() * 12 + now.getMonth()
}

export const monthsBetween = (start: MonthStamp, end?: MonthStamp) => (end ? index(end) : today()) - index(start) + 1

export function formatDuration(months: number, locale: string) {
  const unit = (value: number, name: 'year' | 'month') => new Intl.NumberFormat(locale, { style: 'unit', unit: name, unitDisplay: 'long' }).format(value).replace(' ', ' ')
  const years = Math.floor(months / 12)
  const rest = months % 12
  return [years > 0 && unit(years, 'year'), (rest > 0 || years === 0) && unit(rest, 'month')].filter(Boolean).join(' ')
}

export function formatPeriod(start: MonthStamp, end: MonthStamp | undefined, present: string, locale: string) {
  const format = (stamp: MonthStamp) => {
    const value = index(stamp)
    return new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }).format(new Date(Math.floor(value / 12), value % 12))
  }
  return `${format(start)} – ${end ? format(end) : present}`
}
