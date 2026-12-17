# Turing Jeopardy — Design System & Architecture Specification

## 1. System Overview
Turing Jeopardy is a production-grade, zero-backend Jeopardy game show platform engineered for live computer science, engineering, and tech events. It uses a dual-screen broadcast paradigm:
- **`/stage` (The Projector Display)**: Immersive, full-screen television broadcast aesthetic designed for audience and contestant view.
- **`/host` (The Operator Console)**: Studio production switcher designed for the game master to control flow, adjudicate scores, trigger SFX, and review answers.
- **`/editor` (Question Pack Editor)**: Interactive pack creator and modifier with JSON import/export.

All communication between views runs peer-to-peer across browser windows via the browser's native **`BroadcastChannel` API**, requiring zero server infrastructure, WebSockets, or internet access during gameplay.

---

## 2. Design Tokens & Styling
Tokens are centralized in [`src/index.css`](file:///home/xeonn618/Documents/Coding/turing-jeopardy/src/index.css) using Tailwind CSS v4 `@theme`:

### 2.1 Stage Theme Palette (High-Contrast Television Broadcast)
- **Studio Bezel / Frame (`--color-studio-black`)**: `#05050A` (Deep pitch television black framing).
- **Category Header (`--color-cat-header`)**: `#0D1333` (Deep midnight indigo with `#25389C` bottom accent line).
- **Active Clue Tile (`--color-tile-active`)**: `#14248A` (Electric royal blue with `#283EC2` hairline border).
- **Tile Hover (`--color-tile-hover`)**: `#1D33B8` (Enhanced royal blue highlight).
- **Answered Tile (`--color-tile-answered`)**: `#080B1A` (Recessed empty socket; number hidden).
- **Broadcast Gold (`--color-gold`)**: `#FFD026` (Point values, active board control ring, accents).
- **Fullscreen Clue Canvas (`--color-clue-modal`)**: `#101E75` (Rich royal blue with studio black frame).
- **Contestant Podium Desk (`--color-dock-bg`)**: `#090B14` (Podium bar with `#1E2640` top divider).

### 2.2 Host Console Palette (Matte Studio Switcher)
- **Host Canvas (`--color-host-canvas`)**: `#090A0F` (Matte OLED black).
- **Control Panel (`--color-host-panel`)**: `#12141D` (Dark zinc surface).
- **Panel Hairlines (`--color-host-hairline`)**: `#232736`.
- **Award Points (`--color-award`)**: `#10B981` (Emerald green).
- **Deduct Points (`--color-deduct`)**: `#F43F5E` (Rose red).
- **Daily Double / Warning (`--color-daily-double`)**: `#F59E0B` (Amber gold).
- **Tactile Buttons (`--color-neutral-btn`)**: `#1E2230` (Hover: `#2A3042`).

---

## 3. Viewport & Component Specifications

### 3.1 Stage View (`/stage`)
- **Strict `100vh` Zero-Overflow Guarantee**: Layout strictly fits projector bounds (`h-screen w-screen overflow-hidden flex flex-col justify-between bg-[#05050A] p-3 gap-3`).
- **Dynamic Board Matrix**: Dynamically configures columns based on category count (typically 5 or 6 columns) across 6 vertical rows (1 category header + 5 point value tiles: 100 to 500 or 200 to 1000).
- **Tile-to-Clue 3D Flip (`layoutId`)**: Clicking a clue tile triggers an animated card flip and spring expansion into the fullscreen modal via Framer Motion.
- **Daily Double Interstitial**: Displays an animated kinetic banner, locks clue text until the host inputs the wager, and plays the fanfare sound effect.
- **Visual Timer Depletion Bar**: Full-width progress bar at the top of active clues transitioning smoothly from Gold (`#FFD026`) to Orange (`#F97316`) to pulsing Red (`#EF4444`) in the final 3 seconds.
- **Scoreboard Podium Dock**:
  - Live contestant podium cards with team color vertical indicator bars.
  - `AnimatedScore` hook providing smooth score roll tickers using Framer Motion springs.
  - Active Board Control indicated by a solid `#FFD026` gold border and top accent bar.
  - Dynamic feedback: wrong answer shake with floating negative delta; correct answer upward bounce with floating positive delta.
- **Final Jeopardy Mode**: Phased sequence supporting category intro, wager submission, 40-second think timer with music (plus 5s decay tail), and staged answer reveal.

### 3.2 Host Console (`/host`)
- **Utility Header**: Fast round switching (`Round 1`, `Round 2`, `Final`), active pack metadata, one-click `/stage` window launch, pack editor access, and emergency reset.
- **Mini Grid Mirror**: Interactive board overview showing clue point values, completion states, and amber badges for hidden Daily Doubles.
- **Clue Adjudication Center**: Live display of current clue, secret host answer in high-visibility emerald, code snippets, host notes, and reveal buttons.
- **Team Manager & Adjudication**: Two-line team cards preventing text truncation, inline custom score delta adjustments, instant point award/deduct, and crown toggle for Board Control.
- **SFX Soundboard Deck**: 8 tactile trigger pads mapped to keyboard hotkeys `1`–`8`, emergency stop all audio (`Esc`), and real-time master volume slider.
- **Metro-line History Tracker**: Visual timeline displaying recent actions (clue selections, score adjustments, buzzer results) in a subway transit map layout.

### 3.3 Question Pack Editor (`/editor`)
- Category tab switcher with category naming and host notes.
- Per-clue point value, question text, optional code blocks, correct answers, and Daily Double toggles.
- Final Jeopardy category, question, answer, and optional code snippet editor.
- Complete JSON export and import capabilities.

---

## 4. Audio Engine & Sound Architecture
The sound engine in [`src/utils/SoundManager.ts`](file:///home/xeonn618/Documents/Coding/turing-jeopardy/src/utils/SoundManager.ts) features:
1. **HTML5 Audio Playback**: Plays high-fidelity audio assets located in `/public/audio/`.
2. **Web Audio API Synthesis Fallback**: When audio files are absent, the engine synthesizes pure procedural tones and chords (fanfares, buzzer ticks, bells, wrong answer dissonance) so the app remains fully functional without external assets.
3. **Master Volume & Silence Guarantee**: Supports master volume attenuation and guaranteed instant audio stop across all active channels.
