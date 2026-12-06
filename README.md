# Vision 3D Villa — Professional Concept Studio

Live application: https://mokshith7777.github.io/Vision-3d-villa/

An editable browser-based architectural concept workspace for an 8-cent contemporary luxury villa, including the full site, Ground Floor, First Floor, Terrace and forest-inspired landscape.

## Working features
- Interactive Three.js 3D model with orbit, pan, zoom, fit and full-screen view
- Ground / First / Terrace level switching
- 3D orbit, top-down plan, front elevation and section/cutaway camera modes
- Daylight, golden-hour, evening and clay visual presets
- Editable plot width/depth, road-facing side, building footprint, floor height and wall thickness
- Room concepts, wall segments, door/window openings, furniture, terrace pergola, garden and trees
- Select objects and edit position, dimensions and material
- Add partition walls, door/window objects, beds, sofas, dining elements, trees and reflecting pool
- Layer visibility, point-to-point measurement, room schedule and basic element counts
- Local browser save, JSON import, undo/redo
- Export JSON project data, SVG concept plan, printable HTML design brief and OBJ geometry

## Project documents
- [Engineer handover brief](docs/ENGINEER-HANDOVER.md)
- [Feature status and verification notes](docs/FEATURE-STATUS.md)

## Default site setup
The starter rectangle is 50 × 69.7 ft = approximately 3,485 sq ft = 8 cents. These are editable placeholders, not surveyed plot dimensions. The building envelope starts at 34 × 42 ft. Replace all site and building inputs with verified design data before relying on dimensions.

## Run locally
Serve this directory over HTTP (ES modules do not generally work from file://):

```bash
python -m http.server 8000
```

Open http://localhost:8000.

## Professional-use limitation
This is an interactive concept design and visualization tool, not a BIM authoring system, structural analysis package, permit submission or construction-document generator. Room geometry, wall sizes, openings, schedules and quantities are illustrative. No structural calculations, local code checks, MEP routing, drainage calculations or clash detection are performed. A qualified local architect and engineers must verify the actual survey, setbacks, FAR/FSI, structure, services, safety and construction details before construction or procurement.

## Technology
HTML/CSS/JavaScript ES modules, Three.js 0.160.0, OrbitControls, OBJExporter and GitHub Pages.
