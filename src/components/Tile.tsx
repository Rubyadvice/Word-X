import type { CSSProperties } from 'react'
import type { TileState } from '../types/game'

export function Tile({ letter, state, delay, bounceDelay }: {
  letter?: string
  state?: TileState
  delay?: number
  bounceDelay?: number
}) {
  const style = { '--tile-delay': `${delay ?? bounceDelay ?? 0}ms` } as CSSProperties
  return (
    <div className={`tile ${state ? `feedback-${state}` : letter ? 'tile-filled' : ''}${delay !== undefined ? ' tile-flip' : ''}${bounceDelay !== undefined ? ' tile-bounce' : ''}`} style={style}>
      {letter}
    </div>
  )
}
