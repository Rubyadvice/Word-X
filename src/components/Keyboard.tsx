import { Delete } from 'lucide-react'
import type { TileState } from '../types/game'

const ROWS = [
  [...'QWERTYUIOP'],
  [...'ASDFGHJKL'],
  ['Enter', ...'ZXCVBNM', 'Backspace'],
]

export function Keyboard({ states, onKey, disabled }: {
  states: Partial<Record<string, TileState>>
  onKey: (key: string) => void
  disabled: boolean
}) {
  return (
    <div className="keyboard" role="group" aria-label="On-screen keyboard">
      {ROWS.map((row) => <div className="keyboard-row" key={row[0]}>
        {row.map((key) => {
          const state = states[key]
          return <button key={key} type="button" data-key={key} aria-disabled={disabled}
            aria-label={state ? `${key}, ${state}` : key}
            className={`keyboard-key${key.length > 1 ? ' keyboard-action' : ''}${state ? ` feedback-${state}` : ''}`}
            onClick={() => onKey(key)}>
            {key === 'Backspace' ? <Delete size={19} aria-hidden="true" /> : key === 'Enter' ? 'ENTER' : key}
          </button>
        })}
      </div>)}
    </div>
  )
}
