import type { CSSProperties } from 'react'
import { FLIP_DELAY } from '../hooks/useWordGame'
import type { Guess, WordLength } from '../types/game'
import { Tile } from './Tile'

export function Row({ length, index, guess, draft, active, reveal, celebrate, shake }: {
  length: WordLength
  index: number
  guess?: Guess
  draft?: string
  active: boolean
  reveal: boolean
  celebrate: boolean
  shake?: number
}) {
  const word = guess?.word ?? draft ?? ''
  const description = guess ? guess.tiles.map((tile, i) => `${word[i]} ${tile}`).join(', ') : draft ? draft.split('').join(' ') : 'empty'

  return (
    <div className={`board-row${active ? ' board-row-active' : ''}${shake ? ' row-shake' : ''}`}
      key={shake ? `shake-${shake}` : 'row'}
      style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` } as CSSProperties}
      role="img" aria-label={`Guess ${index + 1}, ${description}`}>
      {Array.from({ length }, (_, i) => (
        <Tile key={i} letter={word[i]} state={guess?.tiles[i]} delay={reveal ? i * FLIP_DELAY : undefined}
          bounceDelay={celebrate ? i * 30 : undefined} />
      ))}
    </div>
  )
}
