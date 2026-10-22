export type Group = 'housing' | 'bills' | 'food' | 'transport' | 'other'

export interface LineItem {
  id: string
  name: string
  amount: number
}

export interface Cost extends LineItem {
  group: Group
}

/** A savings account or investment that gets a fixed amount each month. */
export interface Pot {
  id: string
  name: string
  balance: number
  monthly: number
  /** Annual rate as a percentage, e.g. 8 for 8% AER. */
  rate: number
}

export interface Budget {
  income: LineItem[]
  costs: Cost[]
  pots: Pot[]
}

export const GROUPS: { id: Group; label: string }[] = [
  { id: 'housing', label: 'Housing' },
  { id: 'bills', label: 'Bills' },
  { id: 'food', label: 'Food' },
  { id: 'transport', label: 'Transport' },
  { id: 'other', label: 'Other' },
]

export interface Totals {
  income: number
  spending: number
  saving: number
  leftOver: number
}

export function totals(budget: Budget): Totals {
  const income = sumBy(budget.income, (i) => i.amount)
  const spending = sumBy(budget.costs, (c) => c.amount)
  const saving = sumBy(budget.pots, (p) => p.monthly)
  return { income, spending, saving, leftOver: income - spending - saving }
}

export interface GroupTotal {
  group: Group
  label: string
  amount: number
  costs: Cost[]
}

export function spendingByGroup(costs: Cost[]): GroupTotal[] {
  return GROUPS.map(({ id, label }) => {
    const inGroup = costs.filter((c) => c.group === id)
    return { group: id, label, amount: sumBy(inGroup, (c) => c.amount), costs: inGroup }
  })
}

/** Converts an annual equivalent rate to the monthly rate that compounds to it. */
export function monthlyRate(annualPercent: number): number {
  return Math.pow(1 + annualPercent / 100, 1 / 12) - 1
}

export interface ProjectionPoint {
  month: number
  balance: number
  paidIn: number
}

/**
 * Projects the combined balance of the given pots month by month, starting
 * with today's balances at month 0. Each month's payment goes in at the start
 * of the month and earns that month's interest.
 */
export function project(pots: Pot[], months: number): ProjectionPoint[] {
  const state = pots.map((p) => ({ balance: p.balance, rate: monthlyRate(p.rate), monthly: p.monthly }))
  let paidIn = sumBy(pots, (p) => p.balance)
  const points: ProjectionPoint[] = [{ month: 0, balance: paidIn, paidIn }]

  for (let month = 1; month <= months; month++) {
    for (const s of state) {
      s.balance = (s.balance + s.monthly) * (1 + s.rate)
      paidIn += s.monthly
    }
    points.push({ month, balance: sumBy(state, (s) => s.balance), paidIn })
  }
  return points
}

function sumBy<T>(items: T[], value: (item: T) => number): number {
  return items.reduce((total, item) => total + value(item), 0)
}
