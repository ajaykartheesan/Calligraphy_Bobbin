# Gameplay & Rules – Calligraphy Bobbin (G1057)

## Objective
Guide the wooden bobbin across the parchment scroll to connect numbered seam pattern nodes in sequential order (`1` through `END`) without running out of thread or suffering repeated collisions.

## Core Mechanics
- **Seam Patterns:** Follow the dashed guide line and touch each numbered node in order. Out-of-order nodes are rejected with a HUD/canvas warning.
- **Thread Management:** Unwind thread with `Shift` and wind it back with `Space`. If the spool reaches `0`, you cannot connect nodes until you wind more thread.
- **Wind Physics:** Wind cycles through `Left`, `Right`, `Up`, and `Down` at `Gentle`, `Moderate`, or `Strong` intensity, bending unwound thread.
- **Temperature:** Cycles between `Low` (`<= 12°C`, tight/contracted thread), `Normal`, and `High` (`>= 32°C`, loose/expanded thread).
- **Obstacles & Collisions:** Solid scroll weights (`Paperweight`, `Inkstone`) block the bobbin. Moving ink blots deduct `15` points on contact; `5` collisions trigger **Game Over**.
