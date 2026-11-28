Build a complete, polished, production-ready web application called **"Word-X"** — a customizable remake of Wordle supporting **3 to 10 letter words** and **selectable word domains** — using **React, TypeScript, Vite, and Tailwind CSS** (with `lucide-react` for icons).

### 1. Core Features & Gameplay Mechanics
- **Configurable Word Length (3–10 Letters):**
  - Users can select any word length from `3` to `10` (default: `5`).
  - Maximum guesses: `6` attempts by default (optionally allow `7` attempts for 8–10 letter words via a setting, or keep a clean 6-row standard).
- **Selectable Word Domains (Categories):**
  - Provide a domain selector with at least these categories:
    1. `General` (Everyday English words)
    2. `Animals`
    3. `Countries & Places`
    4. `Food & Drink`
    5. `Science & Tech`
    6. `Sports & Games`
  - Display the active **Domain** and **Word Length** prominently as interactive pills/selectors in the header so players always know the current constraint.
  - Changing word length or domain mid-game (after at least 1 guess) should ask for quick confirmation before resetting the board with a new target word.
- **Exact Wordle Two-Pass Letter Evaluation (Crucial):**
  - Implement accurate duplicate-letter handling:
    - **Pass 1:** Mark exact index matches as `correct` (green) and decrement the remaining frequency count of those letters in the target word.
    - **Pass 2:** For non-exact positions, mark a tile `present` (yellow) *only* if that letter still has a remaining count > 0 in the target word (decrementing the count each time); otherwise mark `absent` (gray).
- **Hard Mode Toggle (Optional Setting):**
  - Any revealed hints must be used in subsequent guesses (green letters stay in position, yellow letters must be included).

### 2. Word Bank & Guess Validation Architecture (Important!)
- **Curated Local Word Bank (`src/data/words.ts`):**
  - Create rich, clean uppercase word arrays per domain covering **every length from 3 to 10 letters** (aim for at least 15–30+ words per length per domain, A–Z letters only, no spaces, hyphens, or accents).
  - **Runtime Length Filtering:** Do NOT hardcode length keys manually without verification. Store words cleanly per domain and filter dynamically at runtime using `word.replace(/[^A-Z]/g, '').length === selectedLength` so miscounted word lengths are impossible.
  - Avoid repeating the immediately previous target word when starting a new game.
- **Smart Guess Validation:**
  - Any target word across *all* bundled domains of length `N` is automatically a valid guess.
  - For general English guess validation across 3–10 letters, validate against a combination of the bundled word lists AND an async check (with local caching and graceful offline fallback) using the Free Dictionary API or Datamuse API (`https://api.datamuse.com/words?sp=${guess}&max=1`), plus a toggleable **"Strict Dictionary Check"** setting (on by default, or fallback to accepting any alphabetical input if offline/API unreachable so gameplay never breaks).

### 3. UI, Layout & Responsive Design
- **Responsive Dynamic Grid (3 to 10 Columns):**
  - Use CSS Grid (`gridTemplateColumns: repeat(wordLength, minmax(0, 1fr))`) inside a centered container.
  - Ensure **10-letter rows fit comfortably on a 360px mobile screen** without horizontal scrolling by dynamically scaling tile dimensions, gaps, and font sizes (`aspect-square`, `clamp()` typography, tighter gap for 8–10 letters).
- **Animations & Micro-interactions:**
  - Subtle **pop** animation when typing a letter into a tile.
  - Sequential **3D flip** reveal animation across the row when submitting a guess.
  - Horizontal **shake** animation + toast message (`"Not enough letters"`, `"Not in word list"`, etc.) on invalid submission.
  - Celebratory **bounce** animation on winning + game-over summary modal.
- **Dual Input (Physical + Virtual Keyboard):**
  - Full physical keyboard listener (`A–Z`, `Enter`, `Backspace`), ignoring modified shortcuts (`Ctrl`/`Cmd`/`Alt`).
  - Responsive on-screen QWERTY keyboard with `ENTER` and `⌫` keys.
  - **Strict Key Color Priority:** `correct` (green) > `present` (yellow) > `absent` (dark gray) > `unused`. Never downgrade a key's state once it reaches a higher priority.
- **Modals & Polish:**
  - **How to Play Modal:** Visual examples of green/yellow/gray tiles, plus explanation of Length & Domain modes.
  - **Stats & End-Game Modal:** Games played, Win %, Current Streak, Max Streak, Guess Distribution bar chart, reveal of the target word on loss, **"Play Again"** button, and **"Share Result"** button.
  - **Emoji Share Copy:** Copies spoiler-free summary to clipboard, e.g.:
    `Word-X • Animals (7 Letters) 4/6` followed by the `🟩🟨⬛` emoji grid.
  - **Dark / Light / High-Contrast Theme Toggle** persisted in `localStorage`.

### 4. State Persistence & Code Structure
- Persist active game state, user preferences (selected length, domain, theme, hard mode), and player statistics in `localStorage`.
- Organize code cleanly with modular TypeScript files:
  - `src/types/game.ts` — Types for domains, tile states, game status, stats, and settings.
  - `src/data/words.ts` — Domain word lists + helper functions to pick random words and check availability.
  - `src/utils/wordleLogic.ts` — Two-pass guess evaluator, hard-mode validator, keyboard status aggregator, and share-text builder.
  - `src/utils/dictionary.ts` — Local + cached API word validation with graceful fallback.
  - `src/hooks/useWordGame.ts` — Core game state, keyboard handlers, and `localStorage` sync.
  - `src/components/` — `Header`, `ControlsBar`, `Board`, `Row`, `Tile`, `Keyboard`, `StatsModal`, `HelpModal`, `SettingsModal`, `Toast`.

### 5. Deliverables
- Generate all project files completely with zero placeholders or `// TODO` comments.
- Ensure TypeScript compiles cleanly with strict types and the app runs immediately via `npm install && npm run dev`.