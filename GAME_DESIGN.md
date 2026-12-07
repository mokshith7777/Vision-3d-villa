# VISION Villa — Product Specification

## Product direction
A browser-first architectural digital experience combining DoorWander-style planning and interaction with the visual ambition of a Virtuu-style photographic digital twin. The primary scene is navigable real-time 3D; high-resolution 360° room captures are a separate enhancement layer and must never be misrepresented as free-roam geometry.

## Known brief
- Contemporary luxury villa
- Ground floor + first floor + terrace
- Landscaped garden / forest-edge environment
- Pool and outdoor living areas
- Mobile and desktop support
- Planning, camera views, room placement and property exploration

## Core experience
1. Exterior overview with orbit camera
2. First-person walk mode
3. Level selector for ground, first floor and terrace
4. Floor-plan room directory with camera focus
5. Daylight, golden-hour and night presets
6. Room detail cards and conceptual area labels
7. Mobile-responsive controls and quality tiers

## Production architecture
- Three.js real-time renderer
- PBR material pipeline and physically based lighting
- GLB asset pipeline for the final villa, furniture, vegetation and props
- Navigation graph and collision volumes for production walk mode
- 360° equirectangular panoramas for photographic room tours
- Shared room identifiers between plan, 3D model and panorama hotspots
- Responsive UI for touch and keyboard/mouse

## Accuracy and realism requirements
The current repository starts with a procedural concept model. It is not a photogrammetry scan, BIM model or verified architectural drawing. Do not claim exact construction dimensions or photorealistic scan fidelity. Before final property delivery, import dimension-verified CAD/BIM geometry and optimized GLB models; capture licensed 360° panoramas for rooms where photographic realism is required.

## Acceptance gates
- No missing local assets or broken imports
- GitHub Pages workflow passes
- All floor controls and plan selection work
- Orbit and walk camera modes respond
- Lighting and quality controls work
- Mobile layout remains usable
- Visual realism is evaluated on target Android devices as well as desktop
