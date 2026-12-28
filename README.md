# Turing Jeopardy

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Audio: CC BY 4.0](https://img.shields.io/badge/Audio-CC%20BY%204.0-lightgrey.svg)](public/audio/LICENSE)
[![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite 6](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vite.dev/)

A web-based Jeopardy game built for live trivia nights and club events. Run the game from a host console on your laptop while displaying a clean, full-screen board on a projector or TV — with optional Wi-Fi buzzers so teams can buzz in from their phones.

## Features

- **Separate Host & Stage Views**: Put the game board on the big screen while keeping answers, host notes, and controls private on your laptop. Changes stay in sync automatically.
- **Built-in Pack Editor**: Create, edit, import, and export question packs as JSON right in the browser, with support for multiple rounds, Daily Doubles, code snippets, images, audio clues, and Final Jeopardy.
- **Team Scoring & History**: Award or deduct points, assign board control, manage Final Jeopardy wagers and responses, and follow a live timeline of game events.
- **Optional LAN Buzzers**: Let teams join over local Wi-Fi from their phones or laptops — complete with a scannable QR code on the Stage screen and automatic buzz ordering.
- **Soundboard & Timers**: Play countdown timers and sound effects from the host console (or keyboard), with volume controls and an instant stop-all button. If audio files are missing, built-in synthesized sounds play automatically.

## Views

| Route | What it's for |
| :--- | :--- |
| `/#/host` | **Host Console** — Board mirror, answers, notes, scoring, soundboard, buzzer controls, and game history. |
| `/#/stage` | **Stage View** — Full-screen board, animated clues, Daily Double banner, join QR code, buzzer banner, and team scores. |
| `/#/editor` | **Pack Editor** — Build, test, import, and export question packs as JSON. |

## Getting Started

### Prerequisites

- **Node.js** 18 or newer
- **npm**

### Run the Game

```bash
git clone https://github.com/IISERM/turing-jeopardy.git
cd turing-jeopardy
npm install
npm run dev
```

1. Open `http://localhost:5173/#/host` in your browser.
2. Open `/#/stage` in a second window (or use the projector button in the host header) and move it to your extended display or projector.

To build a production version:

```bash
npm run build
npm run preview
```

### Set Up Live Buzzers (Optional)

If you want teams to buzz in from their phones or laptops, start the included buzzer server alongside the app. Everyone just needs to be on the same local Wi-Fi network — no internet connection required.

```bash
cd buzzer-server
npm install
node server.js
```

The terminal will print a local join link (for example, `http://192.168.1.10:3000`). Teams can either open that link or scan the QR code shown on the Stage screen, enter a team name, and buzz in whenever a clue opens.

> The host console connects to `http://localhost:3000` by default. If you run the buzzer server on a different address or port, you can update it directly from the buzzer bar in `/#/host`.
>
> `buzzer-server/public-player/player.built.css` is prebuilt and tracked in git. If you edit `buzzer-server/public-player/player.css` or add new Tailwind utility classes in `index.html`/`player.js`, rebuild it from the repo root with `npm run build:buzzer-css`.

## Host Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `Space` | Start or pause the countdown timer |
| `B` | Open buzzers |
| `R` | Reset buzzers |
| `2`–`8` | Play sound effects (category reveal, clue open, Daily Double, 10s timer, correct, wrong, Final Jeopardy think music) |
| `Esc` | Stop all audio immediately |

## License & Credits

- **Source code:** Released under the [MIT License](LICENSE) — © 2026 IISER Mohali.
- **Original audio & SFX (`public/audio/`):** Composed and produced by **Vedant Moharir** (© 2026), licensed separately under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). See [public/audio/LICENSE](public/audio/LICENSE) for details.
- **Buzzer server:** Adapted from [Zenith Buzzer](https://github.com/Mohammed-Asfar/zenith-buzzer) by Mohammed Asfar, licensed under the MIT License.
