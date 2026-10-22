import { describe, expect, it } from 'vitest'
import { monthlyRate, project, spendingByGroup, totals, type Budget, type Pot } from './budget'

const pot = (overrides: Partial<Pot>): Pot => ({ id: 'p', name: 'Pot', balance: 0, monthly: 0, rate: 0, ...overrides })

describe('totals', () => {
  it('takes spending and savings payments off income', () => {
    const budget: Budget = {
      income: [{ id: 'a', name: 'Salary', amount: 2000 }],
      costs: [
        { id: 'b', name: 'Rent', amount: 800, group: 'housing' },
        { id: 'c', name: 'Food', amount: 200, group: 'food' },
      ],
      pots: [pot({ monthly: 250 })],
    }
    expect(totals(budget)).toEqual({ income: 2000, spending: 1000, saving: 250, leftOver: 750 })
  })
})

describe('spendingByGroup', () => {
  it('returns every group in a fixed order, including empty ones', () => {
    const groups = spendingByGroup([
      { id: 'a', name: 'Groceries', amount: 200, group: 'food' },
      { id: 'b', name: 'Takeaway', amount: 50, group: 'food' },
    ])
    expect(groups.map((g) => g.group)).toEqual(['housing', 'bills', 'food', 'transport', 'other'])
    expect(groups.find((g) => g.group === 'food')?.amount).toBe(250)
    expect(groups.find((g) => g.group === 'housing')?.amount).toBe(0)
  })
})

describe('monthlyRate', () => {
  it('compounds back to the annual rate over 12 months', () => {
    expect(Math.pow(1 + monthlyRate(8), 12)).toBeCloseTo(1.08, 10)
  })
})

describe('project', () => {
  it('grows a starting balance by the annual rate over a year', () => {
    const points = project([pot({ balance: 1000, rate: 5 })], 12)
    expect(points).toHaveLength(13)
    expect(points[12].balance).toBeCloseTo(1050, 6)
    expect(points[12].paidIn).toBe(1000)
  })

  it('adds monthly payments with no growth at 0%', () => {
    const last = project([pot({ monthly: 250 })], 12).at(-1)!
    expect(last.balance).toBe(3000)
    expect(last.paidIn).toBe(3000)
  })

  it('earns about £130 on a year of £250 a month at 8%', () => {
    const last = project([pot({ monthly: 250, rate: 8 })], 12).at(-1)!
    expect(last.paidIn).toBe(3000)
    expect(last.balance - last.paidIn).toBeGreaterThan(125)
    expect(last.balance - last.paidIn).toBeLessThan(132)
  })

  it('combines several pots', () => {
    const last = project([pot({ monthly: 100 }), pot({ balance: 500, monthly: 50 })], 2).at(-1)!
    expect(last.balance).toBe(800)
    expect(last.paidIn).toBe(800)
  })
})
