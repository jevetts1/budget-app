import type { Totals } from '../budget'
import { money } from '../format'

export function Summary({ totals }: { totals: Totals }) {
  const over = totals.leftOver < 0
  const tiles = [
    { label: 'Income', value: totals.income },
    { label: 'Spending', value: totals.spending },
    { label: 'Saving', value: totals.saving },
    { label: over ? '! Over budget' : 'Left over', value: Math.abs(totals.leftOver), critical: over },
  ]

  return (
    <div className="summary">
      {tiles.map((t) => (
        <div className={`tile${t.critical ? ' critical' : ''}`} key={t.label}>
          <span className="tile-label">{t.label}</span>
          <span className="tile-value">{money(t.value)}</span>
          <span className="tile-sub">{money(t.value * 12)} a year</span>
        </div>
      ))}
    </div>
  )
}
