const whole = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 })
const pence = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 2 })
const compact = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  notation: 'compact',
  maximumFractionDigits: 1,
})

/** £1,250 for whole pounds, £12.50 when there are pence. */
export function money(value: number): string {
  const rounded = Math.round(value * 100) / 100
  return Number.isInteger(rounded) ? whole.format(rounded) : pence.format(rounded)
}

export function wholeMoney(value: number): string {
  return whole.format(Math.round(value))
}

/** £0, £1.5K, £20K: for chart axes. */
export function compactMoney(value: number): string {
  return compact.format(value)
}

export function percent(part: number, total: number): string {
  if (total <= 0) return ''
  return `${Math.round((part / total) * 100)}%`
}
