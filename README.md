# Mezzanine Studio Loft

A first-person, camera-only architectural walkthrough of a warm modern mezzanine studio loft. Built with React, TypeScript, Vite and Three.js.

## Development
```bash
npm install
npm run dev
```

## Quality checks
```bash
npm run typecheck
npm run build
npm run preview
```

The production build is written to `dist/`. GitHub Pages deployment is handled by `.github/workflows/deploy.yml`.

## Controls
- Desktop: click the scene for pointer lock; WASD / arrow keys to move; mouse to look; Shift to move faster; Escape to release pointer lock.
- Touch: drag the scene to look; on-screen scene controls provide lighting and camera presets.
- Approach interactive furniture and look toward it to reveal actions.

## Architecture
The scene uses a 1-unit = 1-meter scale, PBR-style standard/physical materials, ACES tone mapping, sRGB output, shadow mapping, procedural loft geometry, and camera-only movement. The architectural layout is a reference-based concept reconstruction; exact measured dimensions were not supplied with the video.
