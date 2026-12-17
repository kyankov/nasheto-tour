# nasheto-tour

A tiny, dependency-free **onboarding tour** for web and Capacitor apps: it highlights a part of the screen,
explains what it does, and can **tap for the user** (a little animated finger) to show navigation.
On first visit it asks once — *“Want a quick tour?”* — and afterwards lives behind a small **“i”** button.

**[Live demo →](https://kyankov.github.io/nasheto-tour/)** (the demo page runs under a strict CSP with Trusted Types enforced)

It runs in production in five apps of [Nasheto Studio](https://nasheto.app) — *Bulgaria in your pocket*, Lotos,
Knizhovnik and others — on phones (Android, via Capacitor) and on the web.

## The user journey

```mermaid
flowchart TD
    A["First visit to the app"] --> B{"“Want a quick tour?”<br/>(asked once per device)"}
    B -->|"Not now"| I["Small “i” button<br/>stays in the header"]
    B -->|"Yes"| C["Step: spotlight + card<br/>explains one part of the screen"]
    C --> D{"Navigation step?"}
    D -->|"yes"| E["Animated finger taps for the user<br/>opens the menu / types the search"]
    D -->|"no"| F["Next / Back / Esc<br/>keyboard and touch"]
    E --> F
    F -->|"more steps"| C
    F -->|"done"| I
    I -->|"tap “i” any time"| C
```

**The problem it solves:** many users of these apps are not tech-savvy (some are retirees). A wall of help text
is skipped; a 30-second guided walk that *shows* where things are is not.

| Phone — the tour types into the search for you | Desktop, dark theme | The finger opens a menu |
|---|---|---|
| ![](screenshots/darzhava-search.png) | ![](screenshots/darzhava-desktop-dark.png) | ![](screenshots/lotos-finger.png) |

## Why another tour library

Popular libraries (Intro.js, Shepherd) are good, but for these apps they did not fit:

- **Licensing** — Intro.js requires a paid licence for commercial use; the apps are commercial.
- **Strict security headers** — the apps ship `Content-Security-Policy` without `'unsafe-inline'` and with
  `require-trusted-types-for 'script'`. This module never touches `innerHTML`, builds every node with
  `createElement`/`textContent`, and injects its styles through `adoptedStyleSheets` (with a `<style>` fallback).
- **One file, no build step** — a plain script that sets `window.Обиколка`; works in Vite (`import "./obikolka.js"`)
  and in a classic `<script>` tag. ~210 lines.

## Features

- Spotlight + card that stays inside the **visible** viewport (also when the page overflows on narrow phones)
- “Tap for me” steps — a finger moves to the target and clicks it; meant **for navigation only**, never for actions that save data
- Steps whose target is not on screen are **dropped up front**, so the counter always reads 1, 2, 3…
- Keyboard: `→` next, `←` back, `Esc` close, focus kept inside the card
- `prefers-reduced-motion` respected; light/dark via CSS variables
- Bulgarian and English built in

## Usage

```html
<button id="tour-btn" type="button" aria-label="Tour">i</button>
<script src="obikolka.js"></script>
<script>
  const steps = () => [
    { към: null, заглавие: "Welcome", текст: "A 30-second tour." },                     // centred card
    { към: "#search", заглавие: "Search", текст: "Type a word…" },
    { към: "#tab-archive", цъкни: true, заглавие: "Archive", текст: "I'll open it for you." },
    { към: "#archive", заглавие: "The archive", текст: "Older notes live here." },
  ];
  document.getElementById("tour-btn").onclick = () => Обиколка.пусни(steps(), { език: "en" });
  Обиколка.първиПът("my-app-1", steps, { език: "en" });   // asks once per device (bump the key to ask again)
</script>
```

A step: `{ към, заглавие, текст, отиди?, цъкни?, място? }` — target selector (or function, or `null` for centred),
title, text, an optional async `отиди()` to prepare the screen (e.g. open a page), `цъкни: true` to tap the target on
“Next”, and `място: "горе"` to place the card above the target.

Theme it with CSS variables: `--обиколка-акцент` (accent), `--обиколка-върху` (text on accent),
`--обиколка-фон`, `--обиколка-текст`, `--обиколка-ръб`, `--обиколка-завеса` (backdrop).

> The API uses Bulgarian identifiers because the apps are written for Bulgarian users and the whole codebase
> uses them. JavaScript supports Unicode identifiers natively.

## How it was built

Designed and written in tandem with an AI agent (Claude Code), then tested in a real Chrome (Puppeteer) on
360 px and 390 px phones and on desktop, in light and dark themes, in two languages, before it shipped to all five apps.
The tests caught four real issues before release (a card covering search results, a header that no longer fit at
360 px, a jumping step counter, a word broken mid-line).

## Licence

MIT © 2026 Kostadin Yankov
