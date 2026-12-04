/** Australia/Sydney is the editorial timezone for campaign and seasonal scheduling. */
export const EDITORIAL_TIMEZONE = 'Australia/Sydney'

/**
 * Compare ISO datetimes against "now" using calendar date/time in Australia/Sydney.
 * Sanity stores UTC instants; readers and editors reason in Sydney local time.
 */
export function isWithinEditorialWindow(
  startsAt: string | null | undefined,
  endsAt: string | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!startsAt || !endsAt) return false
  const start = Date.parse(startsAt)
  const end = Date.parse(endsAt)
  if (!Number.isFinite(start) || !Number.isFinite(end)) return false
  const current = now.getTime()
  return current >= start && current <= end
}

export function formatEditorialDate(date: string): string {
  return new Date(date).toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: EDITORIAL_TIMEZONE,
  })
}

export function formatEditorialDateTime(date: string): string {
  return new Date(date).toLocaleString('en-AU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: EDITORIAL_TIMEZONE,
  })
}

export function showUpdatedDate(publishedAt?: string, updatedAt?: string): boolean {
  if (!updatedAt) return false
  if (!publishedAt) return true
  return formatEditorialDate(publishedAt) !== formatEditorialDate(updatedAt)
}
