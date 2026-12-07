# VISION: Vice City Villa Life Simulator
## Product direction

Rebuild the current room-based architectural walkthrough as a mobile-first, third-person life-simulation game. The visual direction is an original neon coastal-city / 1980s crime-drama atmosphere inspired by the broad mood of GTA: Vice City (sunset gradients, palms, ocean air, saturated cyan/magenta lighting, chrome, warm interiors). Do not copy GTA maps, characters, logos, music, missions, or assets.

## Non-negotiable player requirements

- One persistent, visible, human-scale player character. Third-person follow camera is the default; first-person is an optional camera mode.
- Continuous physical movement between all connected spaces. No room-spawn teleports, no furniture teleports, and no invisible navigation jumps.
- Walk, sprint, turn, stop, and climb stairs with stable floor elevation and collision.
- Doors are approached from a valid side, opened with an animation, traversed, and closed without the player clipping through the leaf.
- Every supported interaction uses a common loop: detect nearby target, show a clear prompt, move to a valid interaction point, play an authored animation, update world state, return control.
- Beds: approach the correct side, climb only via visible steps where needed, align to the mattress, lie down, then get up and descend by the same physical route.
- Chairs, benches, sofas and loungers: approach a valid seat anchor, align heading and height, sit with a seated pose, then stand at a clear exit anchor. Never snap to the seat.
- Other interactables: lights/switches, TV/screens, curtains, wardrobes/drawers, taps/showers, pool controls and other suitable furniture.
- Collision must cover walls, doors, furniture, railings, floors and ceilings. Interaction animations must not pass through solid geometry.
- Mobile controls: left movement joystick, right-side camera drag, context-sensitive action button, sprint, camera toggle, pause/settings. Desktop keyboard and mouse remain supported.
- One map / navigation screen for the whole villa and grounds, with floor filters, player marker, legend, discoverable destinations and route guidance.
- Interface must make available actions obvious; do not bury controls in a long room-specific button strip.

## Experience structure

### Main HUD
- Top-left: compact location + floor label.
- Top-right: map, camera, pause/settings.
- Bottom-left: movement joystick.
- Bottom-right: context action, sprint and camera/look affordances.
- Context prompt: one primary action plus optional secondary action, based on distance, facing and line of sight.
- Pause screen: Resume, Map, Controls, Graphics, Restart position.

### Map and access
- Unified compound map for ground floor, first floor, terrace, pool, pavilion and outdoor bathrooms.
- Selecting a destination sets a waypoint and highlights a physically traversable route; it must not teleport the player.
- Room labels and destination markers are searchable and filterable.
- A route is only shown if the navigation graph has a valid connection. Missing paths are reported rather than silently jumping.

### Character and animation
- Replace the current primitive cylinder/sphere visitor with a rigged humanoid GLB using a permissive licence and a documented source.
- Animation states: idle, walk, run, turn, stair ascent/descent, door open, sit, seated idle, stand, bed climb, lie down, get up, interact.
- Use animation blending and root-motion-aware alignment. Interaction anchors are authored per object, not guessed from mesh centers.
- Camera collision, shoulder offset, damping and indoor sensitivity must be tuned for mobile.

### World and visual direction
- Preserve the architectural intent and room inventory while rebuilding the presentation around readable circulation and game-scale geometry.
- Vice City-inspired coastal compound mood: sunset / night lighting presets, palm-lined approach, water reflections, warm practical lights, cyan/magenta accents and a restrained neon sign system.
- Original materials and assets only. No copied game assets or copyrighted soundtrack.
- Mobile quality tiers: low, balanced, high. Reduce shadow maps, post-processing, foliage and reflection resolution on constrained devices.

## Technical architecture target

- Keep the current Three.js browser build as the initial runtime so it remains deployable on GitHub Pages and usable from Android browsers.
- Split engine responsibilities into focused modules:
  - `world/scene.js`: scene, lighting, environment and world assembly.
  - `world/rooms/*`: room and compound geometry.
  - `player/controller.js`: input, acceleration, movement and camera modes.
  - `player/avatar.js`: rigged character and animation state machine.
  - `physics/collision.js`: capsule collision, floor probes, stairs and interaction clearance.
  - `navigation/graph.js`: connected walkable nodes, edges, waypoint routing and map data.
  - `interactions/registry.js`: interactable metadata, anchors, requirements and state.
  - `interactions/runner.js`: approach, align, animate, commit state and release control.
  - `ui/hud.js`: mobile HUD, prompts, map, pause and settings.
  - `save/state.js`: versioned local save for player position, world toggles and settings.
- Interactables are data-driven. Each defines id, label, category, activation radius, approach anchors, facing direction, animation, duration, state mutation and safe exit anchor.
- Do not replace all current files in one blind rewrite. Migrate subsystem by subsystem and retain a working bootable build after each phase.

## Delivery phases and acceptance gates

1. **Audit + foundation**: inventory geometry, room transforms, doors, stairs, furniture, script load order and current controls. Document coordinate conventions and mobile performance baseline.
2. **Game HUD + input**: replace walkthrough-style control strip with a consistent game HUD; touch joystick, camera drag, sprint, map, pause and context action. No dead controls.
3. **Player controller + camera**: stable third-person character movement, first-person toggle, camera collision, floor transitions and collision regression tests.
4. **Navigation**: connected walkable graph across rooms/floors/outdoor areas; waypoint routing with no teleport fallback.
5. **Interaction framework**: data-driven target detection, valid approach anchors, facing, action prompts, animation locks and safe exit.
6. **Furniture actions**: doors, chairs/sofas/benches/loungers, beds and supported switches/devices; test each action at multiple approach angles.
7. **Visual overhaul**: original Vice City-inspired coastal lighting, exterior dressing, material pass, vegetation and performance tiers.
8. **Persistence + QA**: save/load, touch and desktop test matrix, no-console-error checks, collision checks, GitHub Pages deployment verification.

## Acceptance criteria (must be tested before calling it complete)

- Player can walk from spawn to every room and outdoor destination without teleporting.
- All floors are reachable by physically traversing stairs.
- Character remains grounded and does not pass through walls, furniture or doors.
- Doors open and close without trapping the character.
- Every implemented seat interaction ends with the character correctly seated and can return to standing.
- Every implemented bed interaction uses visible access steps and ends aligned to the mattress; getting up returns to the floor.
- Context prompts appear only when the player is close enough and facing a valid target.
- Mobile controls work in portrait and landscape; desktop controls remain functional.
- Map destinations correspond to real walkable routes.
- No broken script imports, runtime exceptions or failed GitHub Pages workflow.
- Report tested, untested and unfinished systems separately. A successful deployment is not proof of gameplay correctness.

## Current known baseline

The existing project is a Three.js r128 global-script application with procedural rooms, a simple geometric avatar, room-specific navigation buttons, capsule-like AABB collision, first-/third-person camera toggles and scripted bed climbing. It is not yet a full game. Existing room navigation calls `goToRoom`, which directly assigns the player position; this must be removed from player-facing navigation when physical route traversal is ready.
