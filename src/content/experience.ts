import type { Locale } from '../i18n/locales'
import type { Dictionary, Job } from '../i18n/types'
import { formatDuration, monthsBetween, type MonthStamp } from '../lib/experience'

type JobDates = { start: MonthStamp; end?: MonthStamp }

export type Experience = { totalLabel: string; total: string; present: string; jobs: (Job & JobDates)[] }

const jobDates: JobDates[] = [
  { start: '2026-09' },
  { start: '2025-05', end: '2026-08' },
  { start: '2024-10', end: '2025-03' },
  { start: '2023-09', end: '2024-07' },
]

export function experienceOf({ experience }: Dictionary, locale: Locale): Experience {
  const total = formatDuration(jobDates.reduce((sum, { start, end }) => sum + monthsBetween(start, end), 0), locale)
  return { ...experience, total, jobs: jobDates.map((dates, index) => ({ ...dates, ...experience.jobs[index] })) }
}
