import { Check, Copy, RotateCcw, Trophy } from 'lucide-react'
import { useState } from 'react'
import type { Game, Stats } from '../types/game'
import { shareText } from '../utils/wordleLogic'
import { Modal } from './Modal'

export function StatsModal({ game, stats, onClose, onReplay }: {
  game: Game
  stats: Stats
  onClose: () => void
  onReplay: () => void
}) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'manual'>('idle')
  const won = game.status === 'won'
  const finished = game.status !== 'playing'
  const share = shareText(game)
  const values = [
    { label: 'Played', value: stats.played },
    { label: 'Win %', value: stats.played ? Math.round(100 * stats.won / stats.played) : 0 },
    { label: 'Current streak', value: stats.streak },
    { label: 'Max streak', value: stats.best },
  ]
  const highest = Math.max(1, ...stats.distribution)

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(share)
      setCopyState('copied')
    } catch {
      setCopyState('manual')
    }
  }

  return (
    <Modal title={won ? 'You got it!' : finished ? 'Out of guesses' : 'Statistics'} onClose={onClose}>
      {finished && <div className={`result-summary${won ? ' result-won' : ''}`}>
        {won && <Trophy size={20} aria-hidden="true" />}
        <span>{won ? `Solved in ${game.guesses.length} ${game.guesses.length === 1 ? 'try' : 'tries'}` : 'The word was'}</span>
        <strong>{game.target}</strong>
      </div>}
      <dl className="stat-values">
        {values.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <h3>Guess distribution</h3>
      <ol className="distribution">
        {stats.distribution.map((count, index) => (
          <li key={index} aria-label={`${index + 1} guesses, ${count} wins`}>
            <span aria-hidden="true">{index + 1}</span>
            <span aria-hidden="true" className={`distribution-bar${won && game.guesses.length === index + 1 ? ' distribution-current' : ''}`}
              style={{ width: `max(23px, ${count / highest * 100}%)` }}>{count}</span>
          </li>
        ))}
      </ol>
      {finished && <div className="modal-actions">
        <button className="button button-secondary" type="button" onClick={() => void copyResult()}>
          {copyState === 'copied' ? <Check size={16} /> : <Copy size={16} />}
          {copyState === 'copied' ? 'Copied!' : 'Share result'}
        </button>
        <button className="button button-primary" type="button" onClick={onReplay}><RotateCcw size={16} />Play again</button>
      </div>}
      <span className="sr-only" role="status">{copyState === 'copied' ? 'Result copied to clipboard' : ''}</span>
      {copyState === 'manual' && <label className="manual-share">
        Copy your result
        <textarea readOnly rows={4} value={share} onFocus={(event) => event.target.select()} />
      </label>}
    </Modal>
  )
}
