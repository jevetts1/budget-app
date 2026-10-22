import type { Budget } from './budget'

const KEY = 'budget-app:v1'

export function newId(): string {
  return crypto.randomUUID()
}

export function loadBudget(): Budget {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const saved = JSON.parse(raw) as Partial<Budget>
      if (Array.isArray(saved.income) && Array.isArray(saved.costs) && Array.isArray(saved.pots)) {
        return saved as Budget
      }
    }
  } catch {
    // Storage blocked or the saved value is corrupt: fall back to the example.
  }
  return exampleBudget()
}

export function saveBudget(budget: Budget): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(budget))
  } catch {
    // Storage blocked: the budget still works for this session.
  }
}

function exampleBudget(): Budget {
  return {
    income: [{ id: newId(), name: 'Salary', amount: 2600 }],
    costs: [
      { id: newId(), name: 'Rent', amount: 950, group: 'housing' },
      { id: newId(), name: 'Council tax', amount: 160, group: 'housing' },
      { id: newId(), name: 'Energy', amount: 110, group: 'bills' },
      { id: newId(), name: 'Water', amount: 40, group: 'bills' },
      { id: newId(), name: 'Broadband', amount: 30, group: 'bills' },
      { id: newId(), name: 'Phone', amount: 15, group: 'bills' },
      { id: newId(), name: 'Groceries', amount: 250, group: 'food' },
      { id: newId(), name: 'Eating out', amount: 80, group: 'food' },
      { id: newId(), name: 'Travel', amount: 120, group: 'transport' },
      { id: newId(), name: 'Subscriptions', amount: 25, group: 'other' },
    ],
    pots: [
      { id: newId(), name: 'Regular saver', balance: 0, monthly: 250, rate: 8 },
      { id: newId(), name: 'Stocks and shares ISA', balance: 0, monthly: 200, rate: 7 },
    ],
  }
}
