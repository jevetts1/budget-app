import { Pie, PieChart, Tooltip, type TooltipContentProps } from 'recharts'
import { spendingByGroup, type Budget, type Group, type Totals } from '../budget'
import { money, percent } from '../format'

interface Slice {
  key: string
  label: string
  amount: number
  fill: string
  rows: { name: string; amount: number }[]
}

// Colour follows the group, never its size, so a slice keeps its colour as amounts change.
const GROUP_COLOR: Record<Group, string> = {
  housing: 'var(--series-1)',
  bills: 'var(--series-2)',
  food: 'var(--series-3)',
  transport: 'var(--series-4)',
  other: 'var(--series-5)',
}

export function SpendingChart({ budget, totals }: { budget: Budget; totals: Totals }) {
  const slices: Slice[] = [
    ...spendingByGroup(budget.costs).map((g) => ({
      key: g.group,
      label: g.label,
      amount: g.amount,
      fill: GROUP_COLOR[g.group],
      rows: g.costs.map((c) => ({ name: c.name || 'Unnamed', amount: c.amount })),
    })),
    {
      key: 'saving',
      label: 'Saving',
      amount: totals.saving,
      fill: 'var(--series-6)',
      rows: budget.pots.map((p) => ({ name: p.name || 'Unnamed', amount: p.monthly })),
    },
    { key: 'left', label: 'Left over', amount: Math.max(totals.leftOver, 0), fill: 'var(--remainder)', rows: [] },
  ].filter((s) => s.amount > 0)

  if (slices.length === 0) {
    return <div className="spending-chart empty">Add amounts to see the chart</div>
  }

  return (
    <div className="spending-chart">
      <div className="donut">
        <PieChart responsive style={{ width: '100%', aspectRatio: 1 }}>
          <Pie
            data={slices}
            dataKey="amount"
            nameKey="label"
            innerRadius="62%"
            outerRadius="100%"
            startAngle={90}
            endAngle={-270}
            stroke="var(--surface)"
            strokeWidth={2}
            isAnimationActive={false}
          />
          <Tooltip content={SliceTooltip} />
        </PieChart>
        {totals.income > 0 && (
          <div className="donut-centre" aria-hidden="true">
            <span className="donut-value">{money(totals.income)}</span>
            <span className="donut-label">income</span>
          </div>
        )}
      </div>
      <table className="legend-table">
        <thead>
          <tr>
            <th scope="col">Where it goes</th>
            <th scope="col" className="num">
              Monthly
            </th>
            <th scope="col" className="num">
              Of income
            </th>
          </tr>
        </thead>
        <tbody>
          {slices.map((s) => (
            <tr key={s.key}>
              <td>
                <span className="swatch" style={{ background: s.fill }} />
                {s.label}
              </td>
              <td className="num">{money(s.amount)}</td>
              <td className="num">{percent(s.amount, totals.income)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function SliceTooltip({ active, payload }: TooltipContentProps) {
  if (!active || !payload?.length) return null
  const slice = payload[0].payload as Slice
  const rows = slice.rows.filter((r) => r.amount > 0)
  return (
    <div className="chart-tooltip">
      <div className="tooltip-head">
        <span className="swatch" style={{ background: slice.fill }} />
        <strong>{slice.label}</strong>
        <span className="num">{money(slice.amount)}</span>
      </div>
      {rows.length > 1 &&
        rows.map((r, i) => (
          <div className="tooltip-row" key={i}>
            <span>{r.name}</span>
            <span className="num">{money(r.amount)}</span>
          </div>
        ))}
    </div>
  )
}
