import type { TileState } from '../types/game'
import { Modal } from './Modal'
import { Tile } from './Tile'

const EXAMPLES = [
  { word: 'CRANE', index: 0, state: 'correct', note: 'C is in the word and in the right spot.' },
  { word: 'BLEND', index: 1, state: 'present', note: 'L is in the word, in another spot.' },
  { word: 'TOAST', index: 2, state: 'absent', note: 'There are no A’s in the word.' },
] satisfies Array<{ word: string; index: number; state: TileState; note: string }>

export function HelpModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="How to play" onClose={onClose}>
      <p>Guess the hidden word in six tries. The tiles show how close each guess is.</p>
      <div className="examples">
        {EXAMPLES.map(({ word, index, state, note }) => <div key={word}>
          <div className="example-row" aria-hidden="true">
            {[...word].map((letter, i) => <Tile key={i} letter={letter} state={i === index ? state : undefined} />)}
          </div>
          <p>{note}</p>
        </div>)}
      </div>
      <p>Pick a category to narrow the possible answers and choose a length from 3 to 10 letters. You can guess words from any category.</p>
      <button type="button" className="button button-primary modal-full" onClick={onClose}>Back to the game</button>
    </Modal>
  )
}
