import type { CSSProperties, Ref } from 'react'
import { MAX_GUESSES } from '../types/game'
import type { Game } from '../types/game'
import { Row } from './Row'

export function Board({ game, revealRow, celebrate, shake, boardRef }: {
  game: Game
  revealRow: number | null
  celebrate: boolean
  shake?: number
  boardRef: Ref<HTMLDivElement>
}) {
  return (
    <div ref={boardRef} tabIndex={-1} className="board" data-length={game.length} data-compact={game.length >= 8}
      style={{ '--columns': game.length } as CSSProperties} role="group" aria-label={`${game.length}-letter game board`}>
      {Array.from({ length: MAX_GUESSES }, (_, index) => {
        const active = game.status === 'playing' && game.guesses.length === index
        return <Row key={index} index={index} length={game.length} guess={game.guesses[index]}
          active={active} draft={active ? game.draft : undefined} reveal={revealRow === index}
          celebrate={celebrate && index === game.guesses.length - 1} shake={active ? shake : undefined} />
      })}
    </div>
  )
}
