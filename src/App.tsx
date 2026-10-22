import { useEffect, useState } from 'react'
import { GROUPS, totals, type Cost, type Group } from './budget'
import { ItemList } from './components/ItemList'
import { Savings } from './components/Savings'
import { SpendingChart } from './components/SpendingChart'
import { Summary } from './components/Summary'
import { loadBudget, newId, saveBudget } from './storage'

export default function App() {
  const [budget, setBudget] = useState(loadBudget)
  useEffect(() => saveBudget(budget), [budget])
  const t = totals(budget)

  return (
    <main className="page">
      <header className="page-head">
        <h1>Budget</h1>
      </header>

      <Summary totals={t} />

      <section className="panel">
        <div className="panel-head">
          <h2>Monthly budget</h2>
        </div>
        <div className="budget-grid">
          <div className="lists">
            <ItemList
              title="Income"
              items={budget.income}
              onChange={(income) => setBudget((b) => ({ ...b, income }))}
              newItem={() => ({ id: newId(), name: '', amount: 0 })}
              addLabel="Add income"
            />
            <ItemList<Cost>
              title="Spending"
              items={budget.costs}
              onChange={(costs) => setBudget((b) => ({ ...b, costs }))}
              newItem={() => ({ id: newId(), name: '', amount: 0, group: 'other' })}
              addLabel="Add cost"
              extra={{
                header: 'Group',
                render: (cost, update) => (
                  <select
                    aria-label={`${cost.name || 'Cost'} group`}
                    value={cost.group}
                    onChange={(e) => update({ group: e.target.value as Group })}
                  >
                    {GROUPS.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                ),
              }}
            />
          </div>
          <SpendingChart budget={budget} totals={t} />
        </div>
      </section>

      <Savings pots={budget.pots} onChange={(pots) => setBudget((b) => ({ ...b, pots }))} />
    </main>
  )
}
