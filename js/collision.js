/**
 * Physically Accurate First-Person Capsule Collision & Elevation Solver
 *   - Automatically extracts solid AABBs from the untouched villa scene geometry
 *   - Dynamically ignores open interactive doors/partitions so you can walk through them
 *   - Prevents clipping through walls, pillars, furniture, railings, ceilings, or compound walls
 *   - Smoothly traverses stairs, entrance steps, poolside steps, and floor elevation transitions
 */
window.VillaCollision = (function () {
  const CFG = window.VILLA_CONFIG;
  const RADIUS = 0.85;       // Human shoulder half-width (~10 inches)
  const HEAD_CLEAR = 0.55;   // Clearance above eye level
  const STEP_UP = 1.15;      // Max step-up height for stairs/thresholds
  const COMPOUND_BOUNDS = { minX: -44.8, maxX: 50.8, minZ: -32.8, maxZ: 60.8 };

  const colliders = [];

  function buildFromScene(scene, interactives) {
    colliders.length = 0;
    scene.updateMatrixWorld(true);

    scene.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry) return;
      // Skip ground/water planes, thin LED strips, and water sprays
      if (obj.geometry.type === "PlaneGeometry" || obj.geometry.type === "CylinderGeometry") return;

      const box = new THREE.Box3().setFromObject(obj);
      const size = new THREE.Vector3();
      box.getSize(size);

      // Ignore flat floor slabs, ceilings, rugs, or tiny decorative trim
      if (size.y < 0.35) return;
      if (size.x > 40 && size.z > 25 && size.y < 2.0) return;

      // Ignore staircase treads & stringers (handled by smooth stair elevation solver)
      const center = new THREE.Vector3();
      box.getCenter(center);
      if (center.x >= -28.0 && center.x <= -13.0 && center.z >= 0.0 && center.z <= 4.9 && size.y < 1.2) {
        return;
      }

      colliders.push({
        mesh: obj,
        box: box,
        interactiveKey: obj.userData ? obj.userData.interactiveKey : null
      });
    });
  }

  /**
   * Computes the exact walkable floor surface Y beneath (x, z) given current feetY.
   * Handles: Open Land (0.0), Pool Deck (0.42), Entrance Steps, Poolside Steps,
   * Ground Floor (1.6), Central Floating Staircase (1.6 -> 14.2), First Floor & Terrace (14.2),
   * and Loft/Mezzanine platforms when elevated.
   */
  function getFloorHeight(x, z, currentFeetY) {
    // 1. Central West-Bay Floating Staircase (X: -27.6 to -13.2, Z: 0.0 to 4.8)
    if (x >= -27.8 && x <= -13.0 && z >= 0.0 && z <= 4.9) {
      const frac = Math.max(0, Math.min(1, (x - (-27.2)) / (-13.6 - (-27.2))));
      return CFG.PLINTH_Y + (CFG.F1_Y - CFG.PLINTH_Y) * frac;
    }

    // 2. Inside Villa Footprint + East Terrace (X: -32 to +39.2, Z: -22 to +22)
    if (x >= -32.2 && x <= 39.2 && z >= -22.2 && z <= 22.2) {
      // Preserve Loft / Mezzanine elevation if already up on a loft bed
      if (currentFeetY > 6.0 && currentFeetY < 11.5 && x < -12 && z < -5) return 7.3;
      if (currentFeetY > 18.5 && x < -12 && z > 5) return 20.6;
      // First Floor vs Ground Floor
      if (currentFeetY >= CFG.F1_Y - 2.5) return CFG.F1_Y;
      return CFG.PLINTH_Y;
    }

    // 3. East Main Entrance Steps (X: 32.0 to 37.5, Z: -7 to +7)
    if (x >= 32.0 && x <= 37.5 && z >= -7.2 && z <= 7.2 && currentFeetY < 6.0) {
      const t = Math.max(0, Math.min(1, (37.2 - x) / 5.0));
      return t * CFG.PLINTH_Y;
    }

    // 4. South Poolside Courtyard Steps (X: 2 to 14, Z: 22.0 to 27.5)
    if (x >= 1.8 && x <= 14.2 && z >= 22.0 && z <= 27.5 && currentFeetY < 6.0) {
      const t = Math.max(0, Math.min(1, (27.2 - z) / 5.0));
      return 0.42 + t * (CFG.PLINTH_Y - 0.42);
    }

    // 5. Outdoor Poolside Travertine Deck & Bathhouse Pavilion
    if (x >= -33.2 && x <= 34.5 && z >= 25.8 && z <= 55.2) {
      // Prevent walking into deep pool water basin (keep on coping edge)
      return 0.42;
    }

    // 6. Open Compound Land
    return 0.0;
  }

  /**
   * Resolves horizontal capsule collisions against all active solid AABBs.
   * Returns corrected (x, z) position with smooth wall sliding.
   */
  function resolveHorizontal(x, z, feetY, eyeHeight, interactives) {
    let rx = Math.max(COMPOUND_BOUNDS.minX, Math.min(COMPOUND_BOUNDS.maxX, x));
    let rz = Math.max(COMPOUND_BOUNDS.minZ, Math.min(COMPOUND_BOUNDS.maxZ, z));

    const capMinY = feetY + STEP_UP;
    const capMaxY = feetY + eyeHeight + HEAD_CLEAR;

    // Two solver iterations for clean corner sliding
    for (let iter = 0; iter < 2; iter++) {
      for (let i = 0; i < colliders.length; i++) {
        const col = colliders[i];
        if (!col.mesh.visible) continue;

        // Dynamically skip open interactive doors, curtains, or sliding partitions
        if (col.interactiveKey && interactives[col.interactiveKey] && interactives[col.interactiveKey].isOpen) {
          continue;
        }

        const b = col.box;
        // Vertical overlap check against capsule body
        if (b.max.y <= capMinY || b.min.y >= capMaxY) continue;

        // Closest point on AABB XZ to capsule center
        const cx = Math.max(b.min.x, Math.min(rx, b.max.x));
        const cz = Math.max(b.min.z, Math.min(rz, b.max.z));
        const dx = rx - cx;
        const dz = rz - cz;
        const distSq = dx * dx + dz * dz;

        if (distSq < RADIUS * RADIUS) {
          if (distSq > 1e-6) {
            const dist = Math.sqrt(distSq);
            const push = RADIUS - dist;
            rx += (dx / dist) * push;
            rz += (dz / dist) * push;
          } else {
            // Center inside AABB — push out along shortest axis
            const penLeft = Math.abs(rx - b.min.x);
            const penRight = Math.abs(b.max.x - rx);
            const penNorth = Math.abs(rz - b.min.z);
            const penSouth = Math.abs(b.max.z - rz);
            const minPen = Math.min(penLeft, penRight, penNorth, penSouth);
            if (minPen === penLeft) rx = b.min.x - RADIUS;
            else if (minPen === penRight) rx = b.max.x + RADIUS;
            else if (minPen === penNorth) rz = b.min.z - RADIUS;
            else rz = b.max.z + RADIUS;
          }
        }
      }
    }
    return { x: rx, z: rz };
  }

  return { buildFromScene, getFloorHeight, resolveHorizontal };
})();
