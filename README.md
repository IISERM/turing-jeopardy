# Turing Jeopardy Engine

A studio-grade, broadcast television game show engine engineered for live programming, computer science, and technical trivia nights. Built with **React 18**, **Vite 6**, **Tailwind CSS v4**, **Framer Motion**, and **Zustand**.

---

## Highlights

- **Dual-Screen Broadcast Architecture**: Run `/stage` full-screen on a projector or external display while managing the game from `/host` on an operator laptop.
- **Zero-Backend Realtime Sync**: Operates entirely client-side using the browser's native `BroadcastChannel` API. No servers, WebSockets, or internet connection required during live events.
- **Broadcast Television Game Show Aesthetic**: High-contrast royal blue and studio gold visual design, fluid 3D tile-to-clue flips, Daily Double stingers, animated score tickers, and countdown timer bars.
- **Tactile Operator Console**:
  - Live mini-grid mirror with Daily Double indicators.
  - Instant clue adjudication showing host-only secret answers and notes.
  - Two-click team scoring (`+ Award`, `- Deduct`, custom overrides, and board control assignments).
  - 8-pad soundboard with hotkeys (`1`–`8`, `Esc`) and real-time volume slider.
  - Subway-style Metro-line history tracker logging every game event.
- **Dual-Mode Sound Engine**: Plays bundled audio clips from `/public/audio/` or automatically synthesizes Web Audio API procedural chords and tones when clips are absent.
- **Interactive Question Pack Editor**: Create, edit, and export custom trivia packs directly in the browser with support for markdown, code snippets, and Daily Doubles.

---

## Visual Architecture

```
┌─────────────────────────────────┐        BroadcastChannel        ┌─────────────────────────────────┐
│     /host (Operator Laptop)     │ ◄────────────────────────────► │    /stage (Projector Display)   │
├─────────────────────────────────┤     "TURING_JEOPARDY_SYNC"     ├─────────────────────────────────┤
│ • Mini Board Matrix & DD Tags   │                                │ • Full-Screen 100vh Matrix      │
│ • Host-Only Answers & Notes     │                                │ • 3D Tile Flip Clue Modal       │
│ • Team Scoring & Adjudication   │                                │ • Visual Timer Depletion Bar    │
│ • SFX Soundboard (Keys 1-8)     │                                │ • Daily Double Stinger Modal    │
│ • Metro-Line History Timeline   │                                │ • Dynamic Podium Scoreboard     │
└─────────────────────────────────┘                                └─────────────────────────────────┘
                                                  ▲
                                                  │
                                   ┌──────────────┴──────────────┐
                                   │   /editor (Pack Creator)    │
                                   ├─────────────────────────────┤
                                   │ • Round 1 & Round 2 Clues   │
                                   │ • Code Snippets & Wagers    │
                                   │ • Import / Export JSON      │
                                   └─────────────────────────────┘
```

---

## Routes & Views

The application provides a client-side hash router for zero-config deployment:

| Route | View | Description |
| :--- | :--- | :--- |
| `/#/stage` | **Stage View** | Designed for projectors and audience view. Features the main 5–6 column board, animated clue cards, Daily Double fanfare, and live contestant podiums. |
| `/#/host` | **Host Console** | Designed for the quizmaster. Displays the active board matrix, secret answers, team scoring cards, SFX triggers, and game history. |
| `/#/editor`| **Pack Editor** | Visual question pack editor to create, test, and export customized question packs as JSON. |

> [!TIP]
> To run a game, open `/#/host` on your laptop and `/#/stage` on your extended display in separate browser windows. They will automatically detect each other and sync in real time.

---

## Quick Start

### Prerequisites
- **Node.js** 18+ (tested with Node 20 / Node 24)
- **npm**, **pnpm**, or **yarn**

### Installation

```bash
# Clone repository
git clone https://github.com/Turing-Club/turing-jeopardy.git
cd turing-jeopardy

# Install dependencies
npm install

# Start local development server
npm run dev
```

Open `http://localhost:5173/#/host` in your browser.

### Production Build

```bash
# Type check and bundle for production
npm run build

# Preview production build locally
npm run preview
```

---

## Operator Controls & Keyboard Shortcuts

| Shortcut | Context | Action |
| :--- | :--- | :--- |
| **Spacebar** | `/host` (Clue Open) | Start / pause clue countdown timer |
| **`1`** | `/host` | Play Intro Theme (loopable) |
| **`2`** | `/host` | Play Category Reveal SFX |
| **`3`** | `/host` | Play Clue Tile Select SFX |
| **`4`** | `/host` | Play Daily Double Fanfare |
| **`5`** | `/host` | Play Timer Tick SFX |
| **`6`** | `/host` | Play Correct Answer Chime |
| **`7`** | `/host` | Play Incorrect Answer Buzzer |
| **`8`** | `/host` | Play Final Jeopardy Think Music (30s) |
| **`Esc`** | `/host` | Emergency silence — immediately stop all audio |

---

## Question Pack Format

Question packs are clean, portable JSON files. A sample question pack is provided in [`src/data/samplePack.ts`](file:///home/xeonn618/Documents/Coding/turing-jeopardy/src/data/samplePack.ts).

```json
{
  "id": "turing-cup-2026",
  "title": "Turing Tech & CS Jeopardy",
  "author": "Turing Club",
  "createdAt": "2026-11-15",
  "round1": [
    {
      "id": "cat-os",
      "title": "OPERATING SYSTEMS",
      "clues": [
        {
          "id": "os-100",
          "points": 100,
          "clueText": "This synchronization primitive allows threads to lock exclusive access to a shared resource.",
          "codeSnippet": "pthread_mutex_lock(&lock);",
          "answerText": "What is a Mutex (Mutual Exclusion)?",
          "hostNotes": "Accept Lock or Binary Semaphore.",
          "isDailyDouble": false
        }
      ]
    }
  ],
  "finalJeopardy": {
    "categoryTitle": "ALAN TURING & FOUNDATIONS",
    "clueText": "Introduced in his 1936 paper, this abstract mathematical model forms the foundation of modern computability theory.",
    "answerText": "What is a Turing Machine?"
  }
}
```

---

## Project Structure

```
├── docs/                         # Project architecture & design docs
│   ├── AGENTS.md                 # Agent rules & tech stack specifications
│   ├── DESIGN_GUIDELINES.md      # UI guidelines, anti-slop rules & tokens
│   └── DESIGN_SYSTEM.md          # Comprehensive design system & component spec
├── public/                       # Static public assets
│   ├── audio/                    # Game sound effect clips (optional)
│   └── packs/                    # Media assets & static packs
├── src/
│   ├── components/
│   │   ├── editor/               # Question pack editor components
│   │   ├── host/                 # Host console components (mini grid, scoring, SFX, history)
│   │   └── stage/                # Stage projector components (board grid, modals, podiums)
│   ├── data/
│   │   └── samplePack.ts         # Default computer science question pack
│   ├── store/
│   │   └── useGameStore.ts       # Zustand store with BroadcastChannel sync & event logging
│   ├── types/
│   │   └── game.ts               # Core TypeScript models and interfaces
│   ├── utils/
│   │   └── SoundManager.ts       # Web Audio API & HTML5 hybrid sound manager
│   ├── App.tsx                   # Client-side hash route dispatcher
│   ├── index.css                 # Tailwind CSS v4 `@theme` design tokens
│   └── main.tsx                  # React DOM root entry point
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Documentation

- [Design System & Architecture Specification](file:///home/xeonn618/Documents/Coding/turing-jeopardy/docs/DESIGN_SYSTEM.md)
- [UI Design Guidelines](file:///home/xeonn618/Documents/Coding/turing-jeopardy/docs/DESIGN_GUIDELINES.md)
- [Agent & Contributor Rules](file:///home/xeonn618/Documents/Coding/turing-jeopardy/docs/AGENTS.md)

---

## License

Created by **Turing Club**. Released under the MIT License.
