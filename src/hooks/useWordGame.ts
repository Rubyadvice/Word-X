import { useCallback, useEffect, useRef, useState } from 'react'
import { ALPHABETIC, pickTarget } from '../data/words'
import { DOMAINS, MAX_GUESSES, WORD_LENGTHS } from '../types/game'
import type { Game, GameOptions, SavedState, Settings } from '../types/game'
import { isValidGuess } from '../utils/dictionary'
import { readStorage, writeStorage } from '../utils/storage'
import { evaluateGuess, hardModeError, recordResult } from '../utils/wordleLogic'

const SAVE_KEY = 'word-x.save.v1'
const DEFAULT_SETTINGS: Settings = { theme: 'light', hardMode: false, strictDictionary: true }
const DEFAULT_STATS = { played: 0, won: 0, streak: 0, best: 0, distribution: Array<number>(MAX_GUESSES).fill(0) }

export const FLIP_DELAY = 65
export const FLIP_DURATION = 390

function newGame(options: GameOptions, previous?: string): Game {
  const { domain, length } = options
  return { domain, length, target: pickTarget(domain, length, previous), draft: '', guesses: [], status: 'playing' }
}

function initialState(): SavedState {
  const saved = readStorage<SavedState | null>(SAVE_KEY, null)
  const game = saved?.game
  if (game && Object.hasOwn(DOMAINS, game.domain) && WORD_LENGTHS.includes(game.length) &&
      typeof game.target === 'string' && game.target.length === game.length &&
      ALPHABETIC.test(game.target) && typeof game.draft === 'string' && Array.isArray(game.guesses) &&
      saved.stats?.distribution?.length === MAX_GUESSES) {
    return { ...saved, settings: { ...DEFAULT_SETTINGS, ...saved.settings } }
  }

  return { game: newGame({ domain: 'general', length: 5 }), settings: DEFAULT_SETTINGS, stats: DEFAULT_STATS }
}

export function useWordGame(inputBlocked: boolean, onGameOver: () => void) {
  const [saved, setSaved] = useState(initialState)
  const current = useRef(saved)
  const locked = useRef(false)
  const generation = useRef(0)
  const timeout = useRef<number | undefined>(undefined)
  const toastTimeout = useRef<number | undefined>(undefined)
  const [busy, setBusy] = useState<'checking' | 'revealing' | null>(null)
  const [revealRow, setRevealRow] = useState<number | null>(null)
  const [toast, setToast] = useState({ message: '', id: 0, invalid: false })
  const [celebrate, setCelebrate] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  const save = useCallback((state: SavedState) => {
    current.current = state
    setSaved(state)
    writeStorage(SAVE_KEY, state)
  }, [])

  useEffect(() => {
    writeStorage(SAVE_KEY, current.current)
    return () => {
      generation.current++
      window.clearTimeout(timeout.current)
      window.clearTimeout(toastTimeout.current)
    }
  }, [])

  const notify = useCallback((message: string, invalid = false) => {
    setToast((previous) => ({ message, invalid, id: previous.id + 1 }))
    window.clearTimeout(toastTimeout.current)
    toastTimeout.current = window.setTimeout(() => setToast((previous) => ({ ...previous, message: '' })), 2600)
  }, [])

  const updateSettings = useCallback((settings: Settings) => save({ ...current.current, settings }), [save])

  const start = useCallback((options: GameOptions) => {
    generation.current++
    window.clearTimeout(timeout.current)
    window.clearTimeout(toastTimeout.current)
    locked.current = false
    setBusy(null)
    setRevealRow(null)
    setCelebrate(false)
    setToast((previous) => ({ ...previous, message: '' }))
    setAnnouncement('New round')
    const previous = current.current
    save({ ...previous, game: newGame(options, previous.game.target) })
  }, [save])

  const submit = useCallback(async () => {
    const { game, settings } = current.current
    if (game.draft.length !== game.length) {
      notify('Not enough letters', true)
      return
    }
    if (settings.hardMode) {
      const problem = hardModeError(game.draft, game.guesses)
      if (problem) {
        notify(problem, true)
        return
      }
    }
    const token = generation.current
    locked.current = true
    setBusy('checking')
    const valid = await isValidGuess(game.draft, settings.strictDictionary)
    if (token !== generation.current) return
    if (!valid) {
      locked.current = false
      setBusy(null)
      notify('Not in word list', true)
      return
    }

    const tiles = evaluateGuess(game.draft, game.target)
    const guesses = [...game.guesses, { word: game.draft, tiles }]
    const status = game.draft === game.target ? 'won' : guesses.length === MAX_GUESSES ? 'lost' : 'playing'
    const latest = current.current
    const stats = status === 'playing' ? latest.stats : recordResult(latest.stats, status === 'won', guesses.length)
    setRevealRow(guesses.length - 1)
    setBusy('revealing')
    save({ ...latest, game: { ...game, draft: '', guesses, status }, stats })

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = reducedMotion ? 0 : (game.length - 1) * FLIP_DELAY + FLIP_DURATION
    timeout.current = window.setTimeout(() => {
      setRevealRow(null)
      setBusy(null)
      locked.current = false
      setAnnouncement(`Guess ${guesses.length}. ${tiles.map((tile, i) => `${game.draft[i]} ${tile}`).join(', ')}.`)
      if (status === 'won' && !reducedMotion) {
        setCelebrate(true)
        timeout.current = window.setTimeout(onGameOver, 620)
      } else if (status !== 'playing') {
        onGameOver()
      }
    }, duration)
  }, [notify, onGameOver, save])

  const press = useCallback((key: string) => {
    const state = current.current
    const { game } = state
    if (inputBlocked || locked.current || game.status !== 'playing') return
    if (key === 'Enter') {
      void submit()
      return
    }
    if (key === 'Backspace' && game.draft) {
      save({ ...state, game: { ...game, draft: game.draft.slice(0, -1) } })
    } else if (/^[A-Z]$/.test(key) && game.draft.length < game.length) {
      save({ ...state, game: { ...game, draft: game.draft + key } })
    }
  }, [inputBlocked, save, submit])

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (inputBlocked || event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return
      const element = event.target
      if (element instanceof HTMLElement && element.closest('input, select, textarea, dialog, [contenteditable], [data-menu]')) return
      if (event.key === 'Enter' && element instanceof HTMLElement && element.closest('button:not([data-key])')) return
      if (event.key === 'Enter' || event.key === 'Backspace' || /^[a-z]$/i.test(event.key)) {
        event.preventDefault()
        press(event.key.length === 1 ? event.key.toUpperCase() : event.key)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [inputBlocked, press])

  return { ...saved, busy, revealRow, celebrate, toast, announcement, press, start, notify, updateSettings }
}
