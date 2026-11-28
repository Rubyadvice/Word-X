import { ALPHABETIC, isBundledWord } from '../data/words'
import { readStorage, writeStorage } from './storage'

const CACHE_KEY = 'word-x.dictionary.v1'
const MAX_ENTRIES = 500
const TTL = 7 * 24 * 60 * 60 * 1000
type CachedWord = { valid: boolean; expires: number }

export async function isValidGuess(word: string, strict: boolean): Promise<boolean> {
  if (!ALPHABETIC.test(word) || word.length < 3 || word.length > 10) return false
  if (!strict || isBundledWord(word)) return true

  const entries = readStorage<Record<string, CachedWord> | null>(CACHE_KEY, {}) ?? {}
  const cached = entries[word]
  if (cached?.expires > Date.now()) return cached.valid
  if (navigator.onLine === false) return true

  try {
    const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word.toLowerCase()}`, {
      signal: AbortSignal.timeout(2500),
    })
    if (!response.ok && response.status !== 404) return true
    const data: unknown = await response.json()
    const valid = Array.isArray(data) && data.some((entry) =>
      typeof entry?.word === 'string' && entry.word.toUpperCase() === word)
    const missing = response.status === 404 && typeof data === 'object' && data !== null &&
      'title' in data && data.title === 'No Definitions Found'
    if (!valid && !missing) return true
    const recent = Object.entries(entries).filter(([key, entry]) => key !== word && entry.expires > Date.now())
    const next = Object.fromEntries(recent.slice(-(MAX_ENTRIES - 1)))
    next[word] = { valid, expires: Date.now() + TTL }
    writeStorage(CACHE_KEY, next)
    return valid
  } catch {
    return true
  }
}
