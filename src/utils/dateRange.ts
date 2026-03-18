export type DateRangePreset = 'all' | 'today' | 'last7' | 'last30' | 'last90'

export function presetToRange(preset: DateRangePreset): { from: Date | null; to: Date | null } {
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  const daysAgo = (n: number) => new Date(startOfToday.getTime() - n * 24 * 60 * 60 * 1000)

  switch (preset) {
    case 'all':
      return { from: null, to: null }
    case 'today':
      return { from: startOfToday, to: now }
    case 'last7':
      return { from: daysAgo(6), to: now }
    case 'last30':
      return { from: daysAgo(29), to: now }
    case 'last90':
      return { from: daysAgo(89), to: now }
  }
}

export function inRange(date: Date, from: Date | null, to: Date | null) {
  const t = date.getTime()
  if (from && t < from.getTime()) return false
  if (to && t > to.getTime()) return false
  return true
}

