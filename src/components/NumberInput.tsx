import { useState } from 'react'

interface Props {
  value: number
  onChange: (value: number) => void
  label: string
}

const display = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 })

/**
 * A text input for money and percentages. Shows 2,600 at rest, keeps what the
 * user typed while they edit (so "12." or "" don't snap back) and only reports
 * valid numbers.
 */
export function NumberInput({ value, onChange, label }: Props) {
  const [draft, setDraft] = useState<string | null>(null)

  return (
    <input
      className="number-input"
      type="text"
      inputMode="decimal"
      aria-label={label}
      placeholder="0"
      value={draft ?? (value ? display.format(value) : '')}
      onFocus={(e) => {
        setDraft(value ? String(value) : '')
        requestAnimationFrame(() => e.target.select())
      }}
      onChange={(e) => {
        setDraft(e.target.value)
        const parsed = parseNumber(e.target.value)
        if (parsed !== null) onChange(parsed)
      }}
      onBlur={() => setDraft(null)}
    />
  )
}

function parseNumber(text: string): number | null {
  const cleaned = text.replace(/[£,%\s]/g, '')
  if (cleaned === '') return 0
  const n = Number(cleaned)
  return Number.isFinite(n) && n >= 0 ? n : null
}
