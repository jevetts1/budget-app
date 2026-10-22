import type { ReactNode } from 'react'
import type { LineItem } from '../budget'
import { money } from '../format'
import { NumberInput } from './NumberInput'

interface Props<T extends LineItem> {
  title: string
  items: T[]
  onChange: (items: T[]) => void
  newItem: () => T
  addLabel: string
  /** An extra column between the name and the amount, e.g. the spending group. */
  extra?: { header: string; render: (item: T, update: (patch: Partial<T>) => void) => ReactNode }
}

export function ItemList<T extends LineItem>({ title, items, onChange, newItem, addLabel, extra }: Props<T>) {
  const update = (id: string, patch: Partial<T>) =>
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  const total = items.reduce((sum, item) => sum + item.amount, 0)

  return (
    <div className={`item-list${extra ? ' has-extra' : ''}`}>
      <div className="list-head">
        <h3>{title}</h3>
        <span className="list-total">{money(total)}</span>
      </div>
      <div className="row row-head" aria-hidden="true">
        <span>Name</span>
        {extra && <span>{extra.header}</span>}
        <span className="num">£ a month</span>
        <span />
      </div>
      {items.map((item) => (
        <div className="row" key={item.id}>
          <input
            className="c-name"
            type="text"
            aria-label={`${title} name`}
            placeholder="Name"
            value={item.name}
            onChange={(e) => update(item.id, { name: e.target.value } as Partial<T>)}
          />
          {extra?.render(item, (patch) => update(item.id, patch))}
          <NumberInput
            label={`${item.name || title} per month`}
            value={item.amount}
            onChange={(amount) => update(item.id, { amount } as Partial<T>)}
          />
          <button
            type="button"
            className="remove"
            aria-label={`Remove ${item.name || 'row'}`}
            onClick={() => onChange(items.filter((i) => i.id !== item.id))}
          >
            ×
          </button>
        </div>
      ))}
      <button type="button" className="add" onClick={() => onChange([...items, newItem()])}>
        + {addLabel}
      </button>
    </div>
  )
}
