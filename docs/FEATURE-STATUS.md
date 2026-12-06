# Feature status and verification notes

| Area | Current status | Notes |
|---|---|---|
| Responsive desktop/mobile workspace | Implemented | Side inspector stacks below the viewport on narrow screens |
| Three.js 3D scene | Implemented | CDN dependency; browser requires WebGL |
| Site width/depth and road-side controls | Implemented | Defaults are provisional 8-cent area geometry |
| Ground / First / Terrace switching | Implemented | Site context remains visible |
| Plan / elevation / section camera modes | Implemented | Section mode is a simple facade cutaway, not a technical section drawing |
| Visual presets | Implemented | Daylight, golden hour, evening, clay |
| Object selection and property inspector | Implemented | Position, dimensions and material |
| Add concept objects | Implemented | Wall, door, window, bed, sofa, dining element, tree, reflecting pool |
| Layer visibility | Implemented | Walls, openings, furniture, landscape, dimensions |
| Measurement tool | Implemented | Two-point straight-line distance in the scene |
| Local save / JSON import | Implemented | Browser localStorage and JSON file import |
| JSON / SVG / HTML / OBJ export | Implemented | SVG is a simplified ground-floor concept plan; OBJ is geometry only |
| Room schedule / quantities | Implemented | Indicative room areas and model object counts |
| Undo / redo | Implemented | Snapshot-based; verify on the target browser before relying on long edit histories |
| BIM / IFC / Revit interoperability | Not implemented | Requires a dedicated BIM data model and exporter |
| Structural analysis / code compliance | Not implemented | Requires qualified professional engineering review |
| Construction-ready drawing set | Not implemented | Requires surveyed inputs and coordinated professional documentation |

## Automated checks performed in this build

- JavaScript module syntax check with `node --check`.
- Static HTML element-reference scan for app controls.

## Manual checks still required after deployment

- Verify WebGL and CDN module loading on current Android Chrome and desktop browsers.
- Exercise all floor/view controls and layer toggles.
- Test object selection, editing, adding and deletion.
- Test local save, JSON import and each export format.
- Test responsive layout on phone and tablet.