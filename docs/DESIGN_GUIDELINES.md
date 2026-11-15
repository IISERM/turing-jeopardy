# UI Design System & Component Guidelines

## 1. Core Philosophy: Broadcast Television Aesthetic
Turing Jeopardy avoids generic dashboard and "AI slop" styles in favor of high-contrast, broadcast-grade television game show aesthetics for the projector stage and an ergonomic broadcast production switcher for the host console.

- **No Raw Tailwind Primaries**: Avoid unvarnished `blue-500`, `red-500`, or `green-500` on large surfaces. Use the designated project theme tokens.
- **Surface Contrast over Heavy Borders**: Avoid muddy `1px border-gray-700` everywhere. Use whitespace, subtle tone separation, and translucent borders (`border-white/5` to `border-white/10`).
- **Purposeful Elevation**: Avoid indiscriminate `shadow-lg` on dark backgrounds. Rely on surface lightness stepped layers (`#090A0F` canvas -> `#12141D` panel -> `#1E2230` controls) and focused glows.
- **Tonal Semantics**: Destructive, success, or warning alerts use translucent background tints with high-contrast text and borders (e.g., `bg-emerald-500/10 text-emerald-400 border border-emerald-500/20`).

---

## 2. Global Design Tokens (Tailwind CSS v4)
All visual tokens are defined in [`src/index.css`](file:///home/xeonn618/Documents/Coding/turing-jeopardy/src/index.css) under the `@theme` directive:

| Token Name | Hex Code | Purpose |
| :--- | :--- | :--- |
| `--color-studio-black` | `#05050A` | Projector bezel and main canvas background |
| `--color-cat-header` | `#0D1333` | Deep Midnight Indigo category column headers |
| `--color-cat-border` | `#25389C` | Category header accent line |
| `--color-tile-active` | `#14248A` | Electric broadcast royal blue for active clue tiles |
| `--color-tile-hover` | `#1D33B8` | Hover state for clue tiles |
| `--color-tile-border` | `#283EC2` | Subtle tile perimeter border |
| `--color-tile-answered` | `#080B1A` | Recessed dead/completed clue slot |
| `--color-gold` | `#FFD026` | Broadcast gold for point values, board control, and accents |
| `--color-dock-bg` | `#090B14` | Solid dark studio contestant podium bar |
| `--color-dock-border` | `#1E2640` | Divider above scoreboard dock |
| `--color-clue-modal` | `#101E75` | Fullscreen clue display modal |
| `--color-host-canvas` | `#090A0F` | Matte OLED black operator background |
| `--color-host-panel` | `#12141D` | Host operator switcher panel surface |
| `--color-host-hairline` | `#232736` | Hairline dividers for host panels |
| `--color-award` | `#10B981` | Correct answer / award points action |
| `--color-deduct` | `#F43F5E` | Incorrect answer / penalty deduction action |
| `--color-daily-double` | `#F59E0B` | Amber accent for Daily Double indicators |
| `--color-neutral-btn` | `#1E2230` | Default tactile button fill |
| `--color-neutral-btn-hover`| `#2A3042` | Button hover state fill |

---

## 3. Typography Scale & Standards
Fonts are imported in [`index.html`](file:///home/xeonn618/Documents/Coding/turing-jeopardy/index.html) and assigned in `@theme`:
- **Display & Point Values (`--font-display` / `Outfit`, `Space Grotesk`)**:
  - Point values on tiles: `clamp(2.25rem, 4vw, 3.75rem)`, `font-black` (`900`), `tracking-tight`, `text-gold` with studio drop shadow `drop-shadow(0 3px 0 rgba(0, 0, 0, 0.85))`.
  - Category titles: `clamp(0.85rem, 1.3vw, 1.25rem)`, `font-extrabold` (`800`), `uppercase`, `tracking-wider`.
- **Clue Reading Body (`--font-clue` / `Plus Jakarta Sans`)**:
  - Stage clue view: `clamp(2rem, 3.8vw, 3.5rem)`, `font-bold`, centered, high-contrast pure white text against rich royal blue.
- **Technical & Numeric Readouts (`--font-mono` / `JetBrains Mono`)**:
  - Scores, timers, hotkey markers, and raw point values use `tabular-nums` to eliminate number jitter during animations.

---

## 4. Layout Architecture & Viewport Rules
- **Zero Overflow (`100vh`)**: Both `/stage` and `/host` are strictly bounded to `h-screen w-screen overflow-hidden`. Projectors and operator displays must never exhibit accidental vertical or horizontal scrollbars during live game show broadcast.
- **8-Point Spacing**: Spacing follows standard Tailwind steps (4, 8, 12, 16, 24, 32). High-density panels use `gap-2` or `gap-3`; structural sections use `p-3` or `gap-4`.
- **Component Size Limit**: Components must remain under 200 lines to preserve readability and modular maintainability. Complex features are partitioned into dedicated sub-components (e.g., `HistoryTrackerPanel` and `MetroTimelineItem`).
