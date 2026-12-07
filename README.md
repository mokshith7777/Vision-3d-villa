# VISION — Interactive Villa Experience

A browser-based Three.js architectural walkthrough combining a navigable 3D scene, interactive SVG floor plans, room-to-room navigation, Blender model import and optional room-specific 360° photographic views.

## Current capabilities

- Aerial overview, orbit camera and first-person WASD exploration
- Ground, first-floor and terrace controls
- Interactive schematic SVG plan with clickable rooms
- Import a dimensioned architectural SVG; room IDs are clickable when they match the supported room names
- Doorway openings, threshold markers and room-to-room navigation controls
- Furniture concept placement with undo
- Two-point 3D distance measurement in model units
- Room-level finish application for named wall surfaces
- Import Blender `.glb` / `.gltf` files; source scale is preserved and model bounds are reported
- Optional named Blender floor groups: `GROUND`, `FIRST`, `TERRACE`
- Optional named room meshes/groups: `Grand_Living`, `Dining_Kitchen`, `Primary_Suite`, `Family_Lounge`, `Upper_Lounge`, `Bedroom_Suite`, `Bedroom_02`, `Terrace_Lounge`
- Room-specific 360° panorama uploads held in the current browser session; a built-in illustrative fallback makes 360 mode open before photos are supplied
- Dedicated 360 HUD with return-to-3D control, drag/swipe look controls, pinch zoom on touch devices and wheel zoom on desktop; returning restores the saved camera/FOV and walking position
- PBR material maps, directional lighting, shadows, time-of-day controls, vegetation and a pool-water surface
- Mobile-friendly controls

## Important accuracy boundary

The built-in villa is still a procedural concept model. Its 10 × 7 m room shells are illustrative model dimensions, not measured dimensions of the actual property. Do not use them for construction, quotations or approvals. Accurate room dimensions and floor plans require the approved CAD/SVG/PDF drawings or a verified measured survey. Upload a dimensioned SVG for the plan view and a Blender-exported GLB for the 3D geometry.

The imported GLB must use metres, have its origin sensibly placed, and pack its texture images. Named room meshes are used for room camera focus; named wall meshes allow room finish changes. The floor selector can isolate groups named `GROUND`, `FIRST` and `TERRACE`. Name floor collections/groups and room objects using the supported names above if you want automatic floor visibility and room focusing. GLB is preferred over glTF because it can package material textures in one file.

## 360° photographic layer

Select 360 View to open the room immediately. Until a real image is uploaded, the viewer displays an explicitly illustrative built-in preview. For photographic detail, upload an equirectangular 2:1 panorama for the currently selected room in Design Studio. The panorama is an optional photographic supplement; the 3D model remains the navigable spatial layer. Panorama files are kept in browser memory for the current session and are not uploaded to the repository or a server. The viewer does not claim to generate 12K imagery; source resolution depends on the photographs supplied and the device/browser GPU.

## Run locally

Serve this folder with a static HTTP server. Three.js and GLTFLoader are loaded as ES modules from jsDelivr, so an internet connection is required.

## Deployment

GitHub Actions deploys the repository root to GitHub Pages on every push to `main`.
