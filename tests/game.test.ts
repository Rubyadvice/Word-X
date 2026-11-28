import assert from 'node:assert/strict'
import { test } from 'node:test'
import { WORDS, isBundledWord, pickTarget, wordsFor } from '../src/data/words'
import { DOMAINS, WORD_LENGTHS } from '../src/types/game'
import type { Domain, Game, Guess, Stats } from '../src/types/game'
import { evaluateGuess, hardModeError, keyboardStates, recordResult, shareText } from '../src/utils/wordleLogic'

test('every category and length has at least 20 unique, eligible answers', () => {
  for (const domain of Object.keys(DOMAINS) as Domain[]) {
    const words = WORDS[domain]
    assert.equal(words.length, new Set(words).size)
    for (const word of words) {
      assert.match(word, /^[A-Z]{3,10}$/)
      assert.equal(isBundledWord(word), true)
    }
    for (const length of WORD_LENGTHS) {
      const pool = wordsFor(domain, length)
      assert.ok(pool.length >= 20, `${domain} has only ${pool.length} answers at length ${length}`)
      assert.ok(pool.every((word) => word.length === length))
      const previous = pickTarget(domain, length)
      const next = pickTarget(domain, length, previous)
      assert.ok(pool.includes(next))
      assert.notEqual(next, previous)
    }
  }
})

test('green tiles get first claim on repeated letters, with leftover yellows awarded from left to right', () => {
  assert.deepEqual(evaluateGuess('PAPAL', 'APPLE'), ['present', 'present', 'correct', 'absent', 'present'])
  assert.deepEqual(evaluateGuess('LLAMA', 'APPLE'), ['present', 'absent', 'present', 'absent', 'absent'])
  assert.deepEqual(evaluateGuess('AAAAA', 'BANAL'), ['absent', 'correct', 'absent', 'correct', 'absent'])
})

test('hard mode retains fixed positions and the highest confirmed multiplicity across rows', () => {
  const guesses: Guess[] = ['LLAMA', 'LALLY'].map((word) => ({ word, tiles: evaluateGuess(word, 'BALLO') }))
  assert.equal(hardModeError('BLALL', guesses), 'Keep A in position 2')
  assert.equal(hardModeError('BALMY', guesses), 'Keep L in position 4')
  const repeated = [{ word: 'LLAMA', tiles: evaluateGuess('LLAMA', 'BALLO') }]
  assert.equal(hardModeError('ALARM', repeated), 'Use 2 copies of L')
  assert.equal(hardModeError('BALLO', guesses), undefined)
})

test('keyboard feedback keeps the best color across duplicate letters and guesses', () => {
  const guesses: Guess[] = ['PAPAL', 'LLAMA', 'APPLE'].map((word) => ({ word, tiles: evaluateGuess(word, 'APPLE') }))
  assert.deepEqual(keyboardStates(guesses), {
    P: 'correct', A: 'correct', L: 'correct', M: 'absent', E: 'correct',
  })
  assert.equal(keyboardStates(guesses.slice(0, 2)).A, 'present')
})

test('stats count only completed rounds, and losses reset the current streak', () => {
  const initial: Stats = { played: 0, won: 0, streak: 0, best: 0, distribution: [0, 0, 0, 0, 0, 0] }
  const first = recordResult(initial, true, 2)
  const second = recordResult(first, true, 6)
  assert.deepEqual(recordResult(second, false, 6),
    { played: 3, won: 2, streak: 0, best: 2, distribution: [0, 1, 0, 0, 0, 1] })
})

test('share output reports the result and reveals no answer or guess letters', () => {
  const game: Game = {
    domain: 'animals', length: 5, status: 'lost', draft: '', target: 'TIGER',
    guesses: [{ word: 'TRAIN', tiles: evaluateGuess('TRAIN', 'TIGER') }],
  }
  assert.equal(shareText(game), 'Word-X • Animals (5 Letters) X/6\n\n🟩🟨⬛🟨⬛')
  assert.match(shareText({ ...game, status: 'won' }), /1\/6/)
})
