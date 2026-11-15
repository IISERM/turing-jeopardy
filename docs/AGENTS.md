# Turing Club Agent Guidelines & Rules

## 1. Tech Stack & Architecture
- **Stack**: TypeScript (strict 5.6+), React 18, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), Zustand, Framer Motion, Lucide React.
- **Architecture**: Dual-screen broadcast architecture (`/stage` on projector/display, `/host` operator console on laptop) with zero-latency synchronization over `BroadcastChannel`.
- **Routing**: Client-side hash/path router (`#/stage`, `#/host`, `#/editor`).
- **Component Limit**: Keep UI components under 200 lines. Split sub-components into separate modular files.

## 2. Token & Execution Discipline (CRITICAL)
- **NO WHOLE-FILE READS over 250 lines**: Use line-range reads or grep symbol search first.
- **NO NARRATION**: Output code diffs and concise bullet points only. Do not explain basic TypeScript or React concepts.
- **TERMINAL QUIET MODE**: When running shell commands, always append `--silent`, `--quiet`, or `| tail -n 30` to prevent log flooding.
- **DO NOT read or modify lockfiles, SVG paths, or build directories**.
- **Ask before installing new npm packages**.
