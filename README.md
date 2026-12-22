# G1057 – Calligraphy Bobbin

A 2D web game built with HTML, CSS, and vanilla JavaScript, featuring a traditional Japanese calligraphy and parchment-inspired aesthetic.

## Project Scope

- **Playable Levels:** At least 5 playable levels (planned)
- **Development Plan:** 23 phases
- **Current Status:** Phase 1 — Basic project structure and title screen

## Project Structure

```text
Calligraphy_Bobbin/
├── index.html          # Main entry point (title screen)
├── README.md           # Project documentation
├── css/
│   └── style.css       # Calligraphy & parchment styling (responsive)
├── js/
│   └── game.js         # Title screen initialization
├── assets/
│   ├── images/         # Background, UI, and parchment textures
│   ├── audio/          # Sound effects and music
│   └── sprites/        # Game sprites and animations
└── docs/               # Design notes and phase documentation
```

## How to Run

1. **Open directly in a browser:**
   Double-click `index.html` or open it in any modern web browser.
2. **Or serve locally (recommended):**
   Run a local static server from the project root, for example:
   ```bash
   npx serve .
   ```
   or with Python:
   ```bash
   python -m http.server 8080
   ```
   Then open `http://localhost:8080` in your browser.
