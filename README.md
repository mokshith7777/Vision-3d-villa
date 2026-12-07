# Vision 3D Villa v3 — Photorealistic First-Person Architectural Walkthrough

## What's Upgraded (100% Preserved Villa Geometry)
- **Zero Geometry Changes:** Every room file (`groundFloor.js`, `firstFloor.js`, `bathrooms.js`, `outdoorPoolBath.js`) and all villa/stair/terrace/pool dimensions remain 100% identical.
- **Human Eye-Level First-Person Camera:** Calibrated to **5'6" (1.68 m)** above the walking surface with zero visible avatar/body/hands. Includes subtle walking head-bob, smooth acceleration/deceleration, damped look rotation, and stable standing vision.
- **Physically Accurate Capsule Collision (`js/collision.js`):** Prevents passing through walls, pillars, furniture, railings, closed doors, or compound boundaries, while dynamically allowing passage through opened doors and smoothly traversing the central floating staircase and entrance/poolside steps.
- **Photorealistic PBR Pipeline:** Added `PMREMGenerator` environment reflections, `PCFSoftShadowMap` directional sunlight shadows, exposure control, Android mobile WebGL context-loss recovery, and `Auto / High / Medium / Low` quality scaling.
- **User Controls:** Desktop WASD + mouse drag, mobile virtual analog joystick + touch look, plus sliders for **Eye Height**, **Look Sensitivity**, **Walk Speed**, **Exposure**, **Sun/Daylight**, and a **Natural Head-Bob** toggle.

## Deploy to `mokshith7777/Vision-3d-villa` (`main` branch)
Unzip `vision-3d-villa-v3.zip` into your repository root, commit, and push to `main`.
