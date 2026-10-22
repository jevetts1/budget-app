import { useState } from 'react'
import { Area, CartesianGrid, ComposedChart, Line, Tooltip, XAxis, YAxis, type TooltipContentProps } from 'recharts'
import { project, type Pot, type ProjectionPoint } from '../budget'
import { compactMoney, wholeMoney } from '../format'
import { newId } from '../storage'
import { NumberInput } from './NumberInput'

const HORIZONS = [1, 5, 10, 20, 30]

interface Props {
  pots: Pot[]
  onChange: (pots: Pot[]) => void
}

export function Savings({ pots, onChange }: Props) {
  const [years, setYears] = useState(10)
  const [selectedId, setSelectedId] = useState('all')

  const selected = pots.find((p) => p.id === selectedId)
  const points = project(selected ? [selected] : pots, years * 12)
  const end = points[points.length - 1]

  const update = (id: string, patch: Partial<Pot>) => onChange(pots.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  const addPot = () => onChange([...pots, { id: newId(), name: '', balance: 0, monthly: 0, rate: 0 }])

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Savings and investments</h2>
        <div className="controls">
          <label className="control">
            <span>Account</span>
            <select value={selected ? selectedId : 'all'} onChange={(e) => setSelectedId(e.target.value)}>
              <option value="all">All accounts</option>
              {pots.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name || 'Unnamed'}
                </option>
              ))}
            </select>
          </label>
          <div className="control" role="group" aria-label="Years ahead">
            <span>Years</span>
            <div className="segmented">
              {HORIZONS.map((h) => (
                <button key={h} type="button" aria-pressed={h === years} onClick={() => setYears(h)}>
                  {h}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="pot-list">
        <div className="row pot-row row-head" aria-hidden="true">
          <span>Name</span>
          <span className="num">£ now</span>
          <span className="num">£ a month</span>
          <span className="num">% a year</span>
          <span className="num">In {yearsLabel(years)}</span>
          <span />
        </div>
        {pots.map((p) => (
          <div className="row pot-row" key={p.id}>
            <input
              className="c-name"
              type="text"
              aria-label="Account name"
              placeholder="Name"
              value={p.name}
              onChange={(e) => update(p.id, { name: e.target.value })}
            />
            <label className="c-balance">
              <span className="cell-label">£ now</span>
              <NumberInput
                label={`${p.name || 'Account'} balance now`}
                value={p.balance}
                onChange={(balance) => update(p.id, { balance })}
              />
            </label>
            <label className="c-monthly">
              <span className="cell-label">£ a month</span>
              <NumberInput
                label={`${p.name || 'Account'} paid in per month`}
                value={p.monthly}
                onChange={(monthly) => update(p.id, { monthly })}
              />
            </label>
            <label className="c-rate">
              <span className="cell-label">% a year</span>
              <NumberInput
                label={`${p.name || 'Account'} rate a year`}
                value={p.rate}
                onChange={(rate) => update(p.id, { rate })}
              />
            </label>
            <span className="c-future">
              <span className="cell-label">In {yearsLabel(years)}</span>
              <span className="num">{wholeMoney(project([p], years * 12)[years * 12].balance)}</span>
            </span>
            <button
              type="button"
              className="remove"
              aria-label={`Remove ${p.name || 'account'}`}
              onClick={() => onChange(pots.filter((x) => x.id !== p.id))}
            >
              ×
            </button>
          </div>
        ))}
        <button type="button" className="add" onClick={addPot}>
          + Add account
        </button>
      </div>

      {pots.length > 0 && (
        <>
          <div className="summary compact">
            <div className="tile">
              <span className="tile-label">Balance in {yearsLabel(years)}</span>
              <span className="tile-value">{wholeMoney(end.balance)}</span>
            </div>
            <div className="tile">
              <span className="tile-label">Paid in</span>
              <span className="tile-value">{wholeMoney(end.paidIn)}</span>
            </div>
            <div className="tile">
              <span className="tile-label">Interest and growth</span>
              <span className="tile-value">{wholeMoney(end.balance - end.paidIn)}</span>
            </div>
          </div>

          <div className="chart-legend">
            <span>
              <span className="line-key" style={{ background: 'var(--series-6)' }} />
              Balance
            </span>
            <span>
              <span className="line-key" style={{ background: 'var(--ink-muted)' }} />
              Paid in
            </span>
          </div>
          <ComposedChart
            responsive
            data={points}
            style={{ width: '100%', height: 300 }}
            margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
          >
            <CartesianGrid vertical={false} stroke="var(--grid)" />
            <XAxis
              dataKey="month"
              type="number"
              domain={[0, years * 12]}
              ticks={ticks(years)}
              tickFormatter={tickLabel}
              stroke="var(--baseline)"
              tick={{ fill: 'var(--ink-muted)', fontSize: 12 }}
              tickLine={false}
            />
            <YAxis
              tickFormatter={compactMoney}
              width={56}
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--ink-muted)', fontSize: 12 }}
            />
            <Tooltip content={ProjectionTooltip} cursor={{ stroke: 'var(--baseline)', strokeWidth: 1 }} />
            <Area
              dataKey="balance"
              type="monotone"
              stroke="var(--series-6)"
              strokeWidth={2}
              fill="var(--series-6)"
              fillOpacity={0.1}
              activeDot={{ r: 4, stroke: 'var(--surface)', strokeWidth: 2 }}
              isAnimationActive={false}
            />
            <Line
              dataKey="paidIn"
              type="linear"
              stroke="var(--ink-muted)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, stroke: 'var(--surface)', strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </ComposedChart>

          <details className="year-table">
            <summary>Year by year</summary>
            <table>
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col" className="num">
                    Balance
                  </th>
                  <th scope="col" className="num">
                    Paid in
                  </th>
                  <th scope="col" className="num">
                    Interest and growth
                  </th>
                </tr>
              </thead>
              <tbody>
                {points
                  .filter((pt) => pt.month > 0 && pt.month % 12 === 0)
                  .map((pt) => (
                    <tr key={pt.month}>
                      <td>{monthDate(pt.month)}</td>
                      <td className="num">{wholeMoney(pt.balance)}</td>
                      <td className="num">{wholeMoney(pt.paidIn)}</td>
                      <td className="num">{wholeMoney(pt.balance - pt.paidIn)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  )
}

function ProjectionTooltip({ active, payload }: TooltipContentProps) {
  if (!active || !payload?.length) return null
  const pt = payload[0].payload as ProjectionPoint
  return (
    <div className="chart-tooltip">
      <div className="tooltip-head">
        <strong>{monthDate(pt.month)}</strong>
      </div>
      <div className="tooltip-row">
        <span>
          <span className="line-key" style={{ background: 'var(--series-6)' }} />
          Balance
        </span>
        <span className="num">{wholeMoney(pt.balance)}</span>
      </div>
      <div className="tooltip-row">
        <span>
          <span className="line-key" style={{ background: 'var(--ink-muted)' }} />
          Paid in
        </span>
        <span className="num">{wholeMoney(pt.paidIn)}</span>
      </div>
      <div className="tooltip-row">
        <span>Interest and growth</span>
        <span className="num">{wholeMoney(pt.balance - pt.paidIn)}</span>
      </div>
    </div>
  )
}

function ticks(years: number): number[] {
  const step = years === 1 ? 6 : years <= 5 ? 12 : years <= 10 ? 24 : 60
  const result = []
  for (let m = 0; m <= years * 12; m += step) result.push(m)
  return result
}

function tickLabel(month: number): string {
  if (month === 0) return 'Now'
  return month % 12 === 0 ? String(monthsAhead(month).getFullYear()) : monthDate(month)
}

function yearsLabel(years: number): string {
  return years === 1 ? '1 year' : `${years} years`
}

const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' })

function monthsAhead(months: number): Date {
  const d = new Date()
  d.setDate(1)
  d.setMonth(d.getMonth() + months)
  return d
}

function monthDate(months: number): string {
  return monthFormat.format(monthsAhead(months))
}
