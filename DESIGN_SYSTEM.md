# TURING JEOPARDY! — UI/UX OVERHAUL & DESIGN SPECIFICATION
**Target Agent:** Claude Sonnet 4.6
**Objective:** Completely strip the generic "AI cyber-dashboard" look and replace it with a high-contrast, studio-grade **Broadcast Television Game Show** aesthetic on `/stage` and a clean **Broadcast Production Switcher** aesthetic on `/host`.

---

## 0. THE "ANTI-AI SLOP" PURGE LIST (EXECUTE IMMEDIATELY)
Before styling anything, locate and **permanently delete** the following visual patterns from the codebase:

1. **DELETE ALL `//` AND TERMINAL ICONS:**
   - Remove the `>_` terminal icon next to the title.
   - Remove all double-slashes (`Turing Club // IISER Mohali`, `ROUND 01 // SINGLE JEOPARDY`, `// HOST OPERATOR CONSOLE`).
   - Remove the `#1` subtitle and green pulsing status indicator on `/stage`.
2. **DELETE ALL PILL BADGES & STATUS TAGS:**
   - Remove the `ROUND 01 // SINGLE JEOPARDY` pill container.
   - Remove the floating cyan `BOARD CONTROL` pill badge that overlaps the team name in the scoreboard dock.
   - Remove section counter tags like `(4/8)` in `SCORE OVERRIDE (4/8)` and `(KEYS 1-8)`.
3. **DELETE ALL MUDDY RADIAL/INSET GLOWS:**
   - Strip every instance of `shadow-[inset_...]`, `bg-gradient-to-br from-blue-900/40`, `backdrop-blur`, and neon cyan `border-cyan-400/50` from the Jeopardy board tiles.
   - Game show tiles must be **solid, punchy, flat-lit studio panels** with crisp borders—NOT translucent glassmorphism cards.

---

## STAGE 1: COLOUR PALETTE, TYPOGRAPHY, LAYOUT & SPACING (PRIORITY 1)

### IMPORTANT INSTRUCTION: DO NOT HARDCODE TOKENS IN EACH FILE. USE A GLOBAL STYLESHEET AND REFERENCE TOKENS FROM THERE WITH COLOR NAMES.

### 1.1 The "Studio Broadcast" Colour Palette
We are replacing washed-out slate/cyan with **"Electric Studio Royal & Broadcast Gold"**—high-saturation royal blues contrasted against pitch-black studio framing and warm gold dollar/point values.

#### A. Stage View (`/stage` — Projector Screen)
- **Studio Frame / Grid Gap Background:** `#05050A` (Pitch Television Black — acts as the physical bezel between tiles so the blue tiles pop aggressively).
- **Category Header Tile Surface:** `#0D1333` (Deep Midnight Indigo) with bottom border `2px solid #25389C`.
- **Active Clue Tile Surface:** `#14248A` (Electric Broadcast Royal Blue — solid fill, NO radial white glow).
- **Active Clue Tile Hover:** `#1D33B8` (Brighter Royal Blue) + `2px solid #FFD026`.
- **Answered / Dead Tile Surface:** `#080B1A` (Empty dark socket — text completely hidden, not just dimmed to 30% opacity!).
- **Point Value Typography Color:** `#FFD026` (Broadcast Gold) with a hard studio drop shadow: `drop-shadow(0 3px 0 rgba(0, 0, 0, 0.85))`.
- **Category Title Typography Color:** `#FFFFFF` (Pure White, uppercase, bold).
- **Clue Modal Fullscreen Surface:** `#101E75` (Rich Royal Blue) with `6px solid #05050A` outer frame.
- **Scoreboard Dock Background:** `#090B14` (Solid dark studio desk) with top border `2px solid #1E2640`.
- **Active Board Control Team Highlight:** No text pill! Use a solid `#FFD026` (Gold) `3px` border around the active team's podium card and a subtle gold top bar (`h-1.5 bg-[#FFD026]`).

#### B. Host Console (`/host` — Operator Laptop)
- **App Canvas Background:** `#090A0F` (Matte OLED Black).
- **Panel Surface:** `#12141D` (Clean Dark Zinc) with `1px solid #232736` hairlines.
- **Primary Action / Award Points (`+`):** `#10B981` (Crisp Emerald Green).
- **Deduct Points / Wrong (`-`):** `#F43F5E` (Crisp Rose Red).
- **Daily Double / Warning Accent:** `#F59E0B` (Amber Gold).
- **Neutral Button Surface:** `#1E2230` (Hover: `#2A3042`, Text: `#F1F5F9`).

---

### 1.2 Typography Scale (Google Fonts)
Import these three fonts in `index.html`:
- **Display / Point Values & Category Headers (`--font-display`):** `'Outfit'` or `'Space Grotesk'` (Weights: `800`, `900`).
  - *Point Values on Tiles:* `clamp(2.25rem, 4vw, 3.75rem)`, `font-black` (`900`), `tracking-tight`, `tabular-nums`, color `#FFD026`.
  - *Category Headers:* `clamp(0.85rem, 1.3vw, 1.25rem)`, `font-extrabold` (`800`), `uppercase`, `tracking-wider`, `leading-tight`, `text-center`, max 3 lines, pure white `#FFFFFF`.
- **Clue Reading Font (`--font-clue`):** `'Instrument Serif'` or `'Playfair Display'` or `'Plus Jakarta Sans'` (Weight: `700`).
  - *Active Clue Text:* `clamp(2rem, 3.8vw, 3.5rem)`, `font-bold`, `leading-[1.25]`, `text-white`, max-width `42ch`, centered.
- **Host UI & Score Numbers (`--font-mono`):** `'JetBrains Mono'` (Weight: `600`, `700`).
  - All team scores and countdown timers MUST use `tabular-nums` so numbers never jitter horizontally when counting up or down.

---

### 1.3 Layout & Viewport Architecture (`100vh` Zero-Overflow Guarantee)

#### A. Fixing `/stage` (Projector View)
Currently, `/stage` wastes 15% of the top screen on a giant header banner, pushes the 5th column off-screen, and cuts off the Category headers.
**Replace the `/stage` layout with a strict `h-screen w-screen overflow-hidden flex flex-col justify-between bg-[#05050A] p-3 gap-3` structure:**

1. **NO Top Header Banner During Gameplay:**
   - Remove the giant `TURING CLUB LH QUIZ NIGHT` top bar completely from the active board view (move title/branding to a pre-game "Lobby/Title Screen" toggleable from `/host`).
   - Giving that vertical space back to the board allows all **6 rows** (1 Category Header Row + 5 Point Rows) to fit comfortably on a 16:9 projector.
2. **The Board Grid (`flex-1 grid grid-cols-5 grid-rows-6 gap-2.5 min-h-0`):**
   - If the loaded pack has $N$ categories (5 or 6), dynamically set `grid-template-columns: repeat(N, minmax(0, 1fr))`.
   - **Row 1 (Categories):** Every column's top cell is the Category Header (`bg-[#0D1333] border-b-2 border-[#25389C] rounded-md p-2 flex items-center justify-center text-center`).
   - **Rows 2–6 (Point Tiles `100` to `500`):** Sharp, authoritative studio rectangles (`rounded-md`, NOT `rounded-2xl` pills). Solid `#14248A` fill, `border border-[#283EC2]`, centered gold numbers (`#FFD026`).
   - **Answered Tile State:** When a tile is completed, render an empty dark recessed slot (`bg-[#080B1A] border border-white/5`) with **no number text**.
3. **The Bottom Podium Scoreboard Dock (`h-24 shrink-0 grid grid-flow-col auto-cols-fr gap-3`):**
   - Each team card looks like a physical **TV Contestant Podium**:
     - Left: Coloured vertical accent bar (`w-1.5 rounded-full`) matching the team's color.
     - Top line: Full Team Name (`text-sm font-bold uppercase tracking-wider text-slate-300 truncate`).
     - Bottom line: Large Score (`text-3xl font-black font-mono tabular-nums text-white`, or `text-rose-400` if negative).
     - Active Control State: The team currently in control of the board gets a crisp `ring-2 ring-[#FFD026] bg-[#14192E]` podium highlight—**no floating pill badges**.

#### B. Fixing `/host` (Operator Console)
Organize `/host` into a clean **2-Column Studio Switcher** (`h-screen w-screen overflow-hidden grid grid-cols-12 gap-3 p-3 bg-[#090A0F]`):

1. **Top Utility Strip (Full Width, `h-11` compact bar):**
   - Left: Pack Name + Round Selector segmented tabs (`Lobby` | `Round 1` | `Round 2` | `Final`).
   - Right: `Load/Edit Pack`, `Launch /stage`, `Reset`.
2. **Left Column (`col-span-7 flex flex-col gap-3 min-h-0`):**
   - **Top Half — Mini Board Matrix:** Clean 5×6 grid showing category titles on top and point tiles below. Answered tiles are dark (`opacity-25`). Unanswered Daily Doubles have a solid amber border (`border-2 border-amber-400`) and a small `DD` corner tag.
   - **Bottom Half — Active Clue & Answer Monitor (Always Visible!):**
     - When no tile is selected: Shows *"Select a tile on the board to project clue."*
     - When a tile is active: Split card showing **CLUE ON PROJECTOR** (left) and **CORRECT ANSWER (HOST ONLY)** (right, in large `text-2xl font-bold text-emerald-400`), plus `Reveal Answer on Stage` and `Close / Dead Tile` buttons.
3. **Right Column (`col-span-5 flex flex-col justify-between gap-3 min-h-0`):**
   - **Team Adjudication Cards (2-Line Layout per Team so names NEVER truncate):**
     - **Line 1:** Team Color Dot + **Full Team Name** (editable on click) + Current Score (`font-mono text-xl font-bold ml-auto`) + Crown icon button (sets Board Control).
     - **Line 2:** Full-width action buttons: `[ - Deduct ]` (Rose), Custom score input, `[ + Award ]` (Emerald).
   - **Compact SFX Deck (Bottom Card):**
     - Clean 4×2 grid of tactile dark studio pads (`bg-[#1A1D29] hover:bg-[#252A3B] border border-white/10 rounded-md p-2.5 flex justify-between items-center`). Keyboard hotkey badge (`1`–`8`) in muted mono on the right; red `Stop All Audio [Esc]` bar and volume slider at the top.

---

## STAGE 2: CHOREOGRAPHED GAMESHOW ANIMATIONS (PRIORITY 2)
*Only implement Stage 2 after Stage 1 layout, colors, and typography are verified and locked.*

### 2.1 Board Fill Cascade (Round Start)
- When the Host clicks `Reveal Board` (or switches rounds), animate the 25–30 point tiles popping in using Framer Motion `staggerChildren: 0.03` (random or diagonal wave order) with `scale: [0.85, 1]`, `opacity: [0, 1]`, synced to the `Board Whoosh` audio trigger.

### 2.2 Tile-to-Clue 3D Flip & Expand (`layoutId`)
- Use Framer Motion's shared `layoutId={`tile-${clue.id}`}` between the grid tile and the Clue Modal:
  - When a tile is clicked, it briefly flashes gold (`bg-[#FFD026] text-black` for `120ms`), then smoothly expands from its exact grid coordinates to fill the screen (`transition={{ type: "spring", stiffness: 260, damping: 25 }}`).

### 2.3 "Daily Double" Dramatic Stinger
- When a Daily Double tile is clicked, **do not show the clue text yet**.
- Expand the modal with a kinetic gold-and-royal-blue stripe background, slamming the words **`DAILY DOUBLE`** onto the screen (`scale: [2.5, 1]`, spring bounce) while playing the fanfare SFX.
- Display the active team's name and wager amount live once the Host locks in the wager, then flip the card vertically (`rotateX: 180deg`) to reveal the clue text.

### 2.4 Live Score Counter Roll & Wrong-Answer Screen Shake
- **Animated Number Ticker:** Create a small `<AnimatedScore value={team.score} />` hook using Framer Motion's `useSpring` + `useTransform` so scores smoothly roll up/down over `400ms` instead of jumping instantly.
- **Wrong Answer Feedback (`- Deduct`):**
  - When a team answers wrong, trigger a horizontal keyframe shake (`x: [0, -10, 10, -8, 8, -4, 4, 0]` over `350ms`) on that specific Team's Podium Card along with a brief crimson border flash (`ring-4 ring-rose-500`) and a floating `-300` indicator that fades upward.
- **Correct Answer Feedback (`+ Award`):**
  - Pulse the winning Team's Podium Card upward (`y: [0, -6, 0]`), flash an emerald glow (`ring-4 ring-emerald-400`), float `+300` upward, and smoothly slide the gold **Board Control** border ring to their podium using `layoutId="board-control-ring"`.

### 2.5 Visual Countdown Depletion Bar
- At the top edge of the active Clue Modal on `/stage`, render a full-width `h-2` segmented timer bar.
- When the Host hits `Spacebar` to start the countdown, the bar smoothly shrinks from `100%` to `0%`, shifting color from `#FFD026` (Gold) -> `#F97316` (Orange) -> `#EF4444` (Red pulse) in the final 3 seconds.