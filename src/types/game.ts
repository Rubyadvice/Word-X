export const DOMAINS = {
  general: 'General',
  animals: 'Animals',
  places: 'Countries & Places',
  food: 'Food & Drink',
  science: 'Science & Tech',
  sports: 'Sports & Games',
} as const

export const WORD_LENGTHS = [3, 4, 5, 6, 7, 8, 9, 10] as const
export const MAX_GUESSES = 6

export type Domain = keyof typeof DOMAINS
export type WordLength = typeof WORD_LENGTHS[number]
export type Theme = 'light' | 'dark' | 'contrast'
export type TileState = 'correct' | 'present' | 'absent'
export type GameStatus = 'playing' | 'won' | 'lost'

export interface GameOptions {
  domain: Domain
  length: WordLength
}

export interface Settings {
  theme: Theme
  hardMode: boolean
  strictDictionary: boolean
}

export interface Guess {
  word: string
  tiles: TileState[]
}

export interface Game extends GameOptions {
  target: string
  draft: string
  guesses: Guess[]
  status: GameStatus
}

export interface Stats {
  played: number
  won: number
  streak: number
  best: number
  distribution: number[]
}

export interface SavedState {
  game: Game
  settings: Settings
  stats: Stats
}
