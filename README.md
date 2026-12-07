# VISION — Interactive Villa Experience

A mobile-first browser-based architectural exploration prototype combining an interactive floor-plan workflow with a real-time Three.js villa scene.

## Experience
- Real-time 3D scene with orbit and first-person camera modes
- Ground, first-floor and terrace visibility controls
- Clickable room directory and camera focus
- Daylight / golden-hour / night lighting controls
- Architectural cutaway toggle and graphics quality settings
- Responsive desktop and touch-friendly UI

## Run locally
Serve this folder with any static web server. Three.js is loaded from a CDN, so an internet connection is required.

## Important project status
This is a procedural architectural concept model, not a construction-ready BIM model or a photogrammetry scan. Room sizes and geometry are illustrative. The Virtuu-style photorealistic 360° layer requires licensed panoramic captures or a commissioned photogrammetry/3D asset set; no fake panorama is presented as a real scan. The next production pass should replace the concept geometry with dimension-verified architectural drawings and optimized GLB assets while retaining the navigation and presentation shell.

## Deployment
GitHub Actions deploys the repository root to GitHub Pages on every push to `main`.
