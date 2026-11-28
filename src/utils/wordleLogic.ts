import { DOMAINS, MAX_GUESSES } from '../types/game'
import type { Game, Guess, Stats, TileState } from '../types/game'

export function evaluateGuess(guess: string, target: string): TileState[] {
  const remaining = new Map<string, number>()
  const tiles = Array.from(target, (letter, index): TileState => {
    if (guess[index] === letter) return 'correct'
    remaining.set(letter, (remaining.get(letter) ?? 0) + 1)
    return 'absent'
  })

  return tiles.map((state, index) => {
    if (state === 'correct') return state
    const letter = guess[index]
    const count = remaining.get(letter) ?? 0
    if (!count) return 'absent'
    remaining.set(letter, count - 1)
    return 'present'
  })
}

export function hardModeError(word: string, guesses: Guess[]): string | undefined {
  const required = new Map<string, number>()
  for (const guess of guesses) {
    const rowCounts = new Map<string, number>()
    for (const [index, tile] of guess.tiles.entries()) {
      const letter = guess.word[index]
      if (tile === 'correct' && word[index] !== letter) {
        return `Keep ${letter} in position ${index + 1}`
      }
      if (tile !== 'absent') {
        rowCounts.set(letter, (rowCounts.get(letter) ?? 0) + 1)
      }
    }
    for (const [letter, count] of rowCounts) {
      required.set(letter, Math.max(count, required.get(letter) ?? 0))
    }
  }

  for (const [letter, count] of required) {
    if (word.split(letter).length - 1 < count) {
      return count === 1 ? `Your guess must contain ${letter}` : `Use ${count} copies of ${letter}`
    }
  }
}

const PRIORITY = { absent: 1, present: 2, correct: 3 } satisfies Record<TileState, number>

export function keyboardStates(guesses: Guess[]): Partial<Record<string, TileState>> {
  const keyboard: Partial<Record<string, TileState>> = {}
  for (const guess of guesses) {
    guess.tiles.forEach((state, index) => {
      const letter = guess.word[index]
      const previous = keyboard[letter]
      if (!previous || PRIORITY[state] > PRIORITY[previous]) keyboard[letter] = state
    })
  }
  return keyboard
}

const EMOJI = { correct: '🟩', present: '🟨', absent: '⬛' }

export function shareText(game: Game): string {
  const result = game.status === 'won' ? game.guesses.length : 'X'
  const board = game.guesses.map(({ tiles }) => tiles.map((state) => EMOJI[state]).join(''))
  return [`Word-X • ${DOMAINS[game.domain]} (${game.length} Letters) ${result}/${MAX_GUESSES}`, '', ...board].join('\n')
}

export function recordResult(stats: Stats, won: boolean, attempts: number): Stats {
  const streak = won ? stats.streak + 1 : 0
  return {
    played: stats.played + 1,
    won: stats.won + Number(won),
    streak,
    best: Math.max(streak, stats.best),
    distribution: stats.distribution.map((count, index) =>
      count + Number(won && attempts === index + 1)),
  }
}
