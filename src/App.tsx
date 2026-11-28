import { ChartNoAxesColumnIncreasing, Check, Minus } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Board } from './components/Board'
import { ControlsBar } from './components/ControlsBar'
import { Header } from './components/Header'
import { HelpModal } from './components/HelpModal'
import { Keyboard } from './components/Keyboard'
import { Modal } from './components/Modal'
import { SettingsModal } from './components/SettingsModal'
import { StatsModal } from './components/StatsModal'
import { Toast } from './components/Toast'
import { useWordGame } from './hooks/useWordGame'
import { MAX_GUESSES } from './types/game'
import type { GameOptions } from './types/game'
import { keyboardStates } from './utils/wordleLogic'

type Panel = 'help' | 'stats' | 'settings' | null

export function App() {
  const boardRef = useRef<HTMLDivElement>(null)
  const [panel, setPanel] = useState<Panel>(null)
  const [pending, setPending] = useState<GameOptions | null>(null)
  const openResults = useCallback(() => {
    setPending(null)
    setPanel('stats')
  }, [])
  const { game, settings, stats, busy, revealRow, celebrate, toast, announcement, press, start, updateSettings } =
    useWordGame(Boolean(panel || pending), openResults)

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme
  }, [settings.theme])

  const finished = game.status !== 'playing'
  const revealed = game.guesses.slice(0, revealRow ?? game.guesses.length)
  const statusText = busy === 'checking' ? 'Checking word…' :
    finished && !busy ? game.status === 'won' ? 'Word solved' : 'Round complete' :
    `${revealed.length} of ${MAX_GUESSES} guesses used`

  function startRound(options: GameOptions) {
    start(options)
    setPending(null)
    setPanel(null)
    requestAnimationFrame(() => boardRef.current?.focus({ preventScroll: true }))
  }

  function requestRound(options: GameOptions) {
    if (game.status === 'playing' && game.guesses.length > 0) setPending(options)
    else startRound(options)
  }

  return (
    <>
      <Header onHelp={() => setPanel('help')} onStats={() => setPanel('stats')} onSettings={() => setPanel('settings')} />
      <main className="game-layout">
        <section className="game-heading" aria-labelledby="game-title">
          <h1 id="game-title">Guess the word<span>.</span></h1>
          <p>You have six guesses to find the hidden word.</p>
          <ControlsBar options={game} onChange={requestRound} onRestart={() => requestRound(game)} />
        </section>
        <section className="play-area" aria-label="Current round">
          <div className="round-status">
            <span>{statusText}</span>
            <span className="attempts" aria-hidden="true">
              {Array.from({ length: MAX_GUESSES }, (_, i) => <i key={i} className={i < revealed.length ? 'attempt-used' : ''} />)}
            </span>
          </div>
          <div className="board-area">
            <Toast {...toast} />
            <Board boardRef={boardRef} game={game} revealRow={revealRow} celebrate={celebrate} shake={toast.invalid && toast.message ? toast.id : undefined} />
          </div>
          <span className="sr-only" role="status" aria-atomic="true">{announcement}</span>
          <div className="keyboard-area">
            {finished && !busy ?
              <button className="button button-primary result-button" type="button" onClick={openResults}>
                <ChartNoAxesColumnIncreasing size={18} /> View results
              </button> :
              <Keyboard states={keyboardStates(revealed)} onKey={press} disabled={Boolean(busy)} />}
          </div>
        </section>
        <div className="legend" aria-label="Tile colors">
          <span><i className="feedback-correct"><Check size={12} /></i> Right spot</span>
          <span><i className="feedback-present"><span aria-hidden="true">•</span></i> Wrong spot</span>
          <span><i className="feedback-absent"><Minus size={12} /></i> Absent</span>
        </div>
      </main>
      {panel === 'help' && <HelpModal onClose={() => setPanel(null)} />}
      {panel === 'stats' && <StatsModal game={game} stats={stats} onClose={() => setPanel(null)} onReplay={() => startRound(game)} />}
      {panel === 'settings' && <SettingsModal settings={settings} onChange={updateSettings} onClose={() => setPanel(null)} />}
      {pending && <Modal title="Start a new round?" onClose={() => setPending(null)}>
        <p>Your guesses in this round will be cleared.</p>
        <div className="modal-actions">
          <button type="button" className="button button-secondary" onClick={() => setPending(null)}>Keep playing</button>
          <button type="button" className="button button-primary" onClick={() => startRound(pending)}>Start new round</button>
        </div>
      </Modal>}
    </>
  )
}
