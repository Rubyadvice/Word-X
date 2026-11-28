import { Cat, ChevronDown, FlaskConical, Gamepad2, Globe2, Layers3, RotateCcw, Type, Utensils } from 'lucide-react'
import { DOMAINS, WORD_LENGTHS } from '../types/game'
import type { Domain, GameOptions, WordLength } from '../types/game'

const ICONS = { general: Layers3, animals: Cat, places: Globe2, food: Utensils, science: FlaskConical, sports: Gamepad2 }

export function ControlsBar({ options, onChange, onRestart }: {
  options: GameOptions
  onChange: (options: GameOptions) => void
  onRestart: () => void
}) {
  const CategoryIcon = ICONS[options.domain]
  return (
    <div className="controls flex flex-wrap items-center justify-center">
      <label className="selector">
        <CategoryIcon size={16} aria-hidden="true" />
        <span aria-hidden="true">{DOMAINS[options.domain]}</span>
        <ChevronDown size={14} aria-hidden="true" />
        <select aria-label="Category" value={options.domain}
          onChange={(event) => onChange({ ...options, domain: event.target.value as Domain })}>
          {(Object.keys(DOMAINS) as Domain[]).map((domain) => <option key={domain} value={domain}>{DOMAINS[domain]}</option>)}
        </select>
      </label>
      <label className="selector">
        <Type size={16} aria-hidden="true" />
        <span aria-hidden="true">{options.length} letters</span>
        <ChevronDown size={14} aria-hidden="true" />
        <select aria-label="Word length" value={options.length}
          onChange={(event) => onChange({ ...options, length: Number(event.target.value) as WordLength })}>
          {WORD_LENGTHS.map((length) => <option key={length} value={length}>{length} letters</option>)}
        </select>
      </label>
      <button className="icon-button restart-button" type="button" aria-label="New round" title="New round" onClick={onRestart}>
        <RotateCcw size={16} />
      </button>
    </div>
  )
}
