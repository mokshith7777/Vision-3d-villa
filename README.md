# Vision 3D Villa — Interactive Walkthrough

## Current implementation
- Three.js architectural walkthrough with ground floor, first floor, terrace, pool courtyard and room navigation.
- First-person movement with keyboard/touch joystick, collision handling, staircase elevation handling, day/night lighting and adjustable quality.
- New lightweight articulated visitor avatar with a third-person follow camera and basic walk-cycle animation.
- Bedroom rest interaction with predefined bed anchors in the four bedroom areas; use **Lie Down** and **Get Up** from the top controls.
- Avatar geometry is procedural and intentionally lightweight for mobile WebGL. It is not a motion-captured or photorealistic human model.

## Controls
- **Walk / Orbit**: switch navigation modes.
- **Character**: toggle first-person and third-person character view.
- **Lie Down / Get Up**: use the bed interaction while inside a supported bedroom.
- **Joystick / WASD**: move. Drag the scene to look around.

## Important design status
The current architectural geometry and room arrangement have **not** yet been replaced with a new visual-first villa design. The new avatar and interaction controls are an incremental implementation on top of the existing scene. The final exterior/interior redesign and the derived dimensioned floor plans remain outstanding and must be completed and visually checked before describing this project as photorealistic or architecturally finalized.

## Deployment
GitHub Pages deployment depends on the repository's configured Pages source or workflow. A successful source commit alone does not prove that the live site has deployed; verify the latest Actions run and live URL after publishing.
