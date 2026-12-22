# G1057 – Calligraphy Bobbin

A 2D web game built with HTML5 Canvas, CSS, and vanilla JavaScript, inspired by traditional Japanese calligraphy and washi parchment scrolls.

## Overview & Main Objective

Guide a wooden calligraphy bobbin across delicate parchment scrolls, connecting numbered seam patterns in sequence while managing thread capacity, shifting winds, moving ink blot obstacles, and thermal expansion/contraction cycles.

## Features

- **Traditional Calligraphy & Parchment UI:** Washi scroll framing, sumi-ink typography, vermilion hanko seal, and responsive desktop/mobile layout.
- **5 Playable Levels:** Progressive unlocking saved in `localStorage`.
- **Wind-Driven Thread Physics:** Shifting wind directions (`Left`, `Right`, `Up`, `Down`) and strengths (`Gentle`, `Moderate`, `Strong`).
- **Thermal Expansion & Contraction:** Dynamic temperature cycles that loosen thread at high temperatures (`>= 32°C`) and tighten it at low temperatures (`<= 12°C`).
- **Moving Ink Blot Obstacles & Solid Weights:** AABB collision resolution, danger-warning rings, and score penalties.
- **Scoring & Ranking System:** Speed bonuses, thread-efficiency accuracy bonuses, `Bronze` / `Silver` / `Gold` / `Grandmaster` ratings, and per-level best scores in `localStorage`.
- **Web Audio API Sound & Music:** Synthesized pentatonic background music and sound effects with mute toggles and master volume control.

## Levels

1. **Level 1 – Dawn Studio:** Beginner-friendly introduction with `120` spool capacity, 3 seam patterns, slow winds, and 2 ink blots.
2. **Level 2 – Wind Corridor:** Stronger, faster-changing winds (`4.5s` interval), `100` spool capacity, 4 seam patterns, and medium-speed ink blots.
3. **Level 3 – Ink Blot Chamber:** 5 fast-moving ink blots, `80` spool capacity, and 5 seam patterns.
4. **Level 4 – Thermal Workshop:** Rapid hot/cold temperature cycles (`0.45` speed), `80` spool capacity, and 5 seam patterns.
5. **Level 5 – Grandmaster Finale:** All 7 seam patterns (including *Imperial Wave* and *Grandmaster Seal*), `75` spool capacity, fierce winds (`2.8s` interval), rapid thermal shifts, and 5 ink blots.

## Controls & Gameplay Rules

- **Move Bobbin:** `Arrow Keys`, `WASD`, Mouse click/drag, or Touch drag.
- **Wind Thread:** Hold `Space` (restores spool capacity up to max).
- **Unwind Thread:** Hold `Shift` (extends thread; cannot unwind when empty).
- **Pause / Resume:** Click **Pause** / **Resume** in the HUD.
- **Rules:** Connect numbered seam nodes in order (`1` → `END`) while avoiding ink blots and solid obstacles. 5 collisions trigger Game Over.

## Scoring & Ranking

- **Base Points:** `100` to `500` points per seam pattern.
- **Bonuses:** Speed bonus (completing patterns under `12s`) and thread-efficiency accuracy bonus.
- **Penalties:** `-2` to `-15` points on boundary, obstacle, or ink blot collisions.
- **Ratings:** `Bronze` (`< 250`), `Silver` (`250+`), `Gold` (`450+`), `Grandmaster` (`1200+`).

## How to Run

1. **Open directly:** Double-click `index.html` in any modern web browser.
2. **Serve locally:**
   ```bash
   python -m http.server 8080
   ```
   Then open `http://localhost:8080`.

## Technologies Used

- HTML5 (Canvas 2D)
- CSS3 (Responsive Flexbox & Custom Properties)
- Vanilla JavaScript (ES6+, Web Audio API, `localStorage`)

## Project Structure

```text
Calligraphy_Bobbin/
├── index.html
├── README.md
├── .gitignore
├── css/
│   └── style.css
├── js/
│   ├── audio.js
│   ├── bobbin.js
│   ├── collision.js
│   ├── game.js
│   ├── levels.js
│   ├── obstacles.js
│   ├── physics.js
│   ├── scoring.js
│   ├── seam.js
│   ├── temperature.js
│   └── thread.js
├── assets/
│   ├── audio/
│   ├── images/
│   └── sprites/
└── docs/
    ├── CONTROLS.md
    ├── GAMEPLAY.md
    ├── LEVELS.md
    └── TESTING.md
```

## Developer & Repository

- **Project Code:** G1057 – Calligraphy Bobbin
- **Development:** Completed across 23 structured phases.
