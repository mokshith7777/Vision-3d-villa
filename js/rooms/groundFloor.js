/**
 * Ground Floor Villa Suites (Exact Video Interiors Preserved Unchanged!)
 *   - NW Suite 1: Loft Bed & Hidden Full-Stack Dev Cave + 55" Smart TV (Video 1)
 *   - Center-West Bay (Z: -5..+5): Open Staircase Atrium (Replaces old inside bathrooms!)
 *   - SW Master Suite 2: Walk-In Closet Bed, Rolling Drawers, Suitcase Platform & Office (Video 4)
 */
window.BuildGroundFloor = function (parent, MAT, eng) {
  const gY = window.VILLA_CONFIG.PLINTH_Y;
  const H = 12.5;

  // Spine wall at X = -12 separating West Suites from Grand Hall
  // Central Staircase Bay (Z: -5 to +5) is WIDE OPEN to the Ground Hall!
  eng.addBox(parent, 0.5, H, 13.0, MAT.wall, -12, gY + H / 2, -15.5); // Suite 1 wall (door Z: -9..-5.5)
  eng.addBox(parent, 0.5, H, 13.0, MAT.wall, -12, gY + H / 2, 15.5);  // Suite 2 wall (door Z: +5.5..+9)

  // Horizontal painted walls framing the Central Staircase Bay (Z = -5 and Z = +5)
  eng.addBox(parent, 20, H, 0.5, MAT.wall, -22, gY + H / 2, -5);
  eng.addBox(parent, 20, H, 0.5, MAT.wall, -22, gY + H / 2, 5);

  // ==================== GROUND SUITE 1: LOFT & DEV CAVE (Video 1 + 55" TV) ====================
  const b1 = new THREE.Group();
  b1.position.set(-22, gY, -13.5);
  parent.add(b1);

  eng.addBox(b1, 19.4, 0.12, 16.4, MAT.oak, 0, 0.09, 0);
  eng.createHingedLeaf(b1, "g_b1_door", "Suite Door", 3.4, 8.0, 0.2, MAT.teak, 9.7, 4.0, 4.6, Math.PI * 0.48, "y", -1);

  // Partial-Height Wardrobe + Full-Length Mirror
  eng.addBox(b1, 2.4, 8.2, 6.2, MAT.whiteCab, 8.2, 4.1, -2.2);
  eng.createHingedLeaf(b1, "g_b1_wardrobe", "Entry Wardrobe", 3.0, 7.8, 0.16, MAT.oak, 6.95, 4.1, -5.2, -Math.PI * 0.48, "y", 1);
  eng.addBox(b1, 2.1, 6.6, 0.08, MAT.mirror, 8.2, 3.6, 0.94);

  // 55" Wall-Mounted Smart TV
  const tvFrame = eng.addBox(b1, 0.2, 3.0, 5.2, MAT.metalBlack, 9.55, 10.0, -2.2);
  const tvScreen = eng.addBox(b1, 0.24, 2.75, 4.9, MAT.screenOn, 9.48, 10.0, -2.2);
  eng.registerInteractive("g_b1_tv", '55" Smart TV', [tvFrame, tvScreen], (isOpen) => {
    tvScreen.material = isOpen ? MAT.screenOff : MAT.screenOn;
  });

  // Elevated Wood-Clad Loft Bed (SW corner)
  const loftX = -5.8, loftZ = 2.8;
  eng.addBox(b1, 7.2, 0.6, 9.0, MAT.oak, loftX, 7.0, loftZ);
  eng.addBox(b1, 6.6, 0.8, 8.4, MAT.fabricCream, loftX, 7.7, loftZ);
  eng.addBox(b1, 1.6, 0.4, 2.6, MAT.fabricGrey, loftX - 2.0, 8.25, loftZ);
  eng.addBox(b1, 7.2, 1.4, 0.16, MAT.metalBlack, loftX, 8.0, loftZ - 4.45);
  eng.addBox(b1, 0.55, 0.14, 7.6, MAT.fabricGrey, loftX + 3.35, 7.5, loftZ);
  for (let i = 0; i < 6; i++) {
    eng.addBox(b1, 1.5, 0.14, 0.24, MAT.metalBlack, loftX + 3.85, 1.1 + i * 1.12, loftZ + 3.4);
  }

  // Hidden Under-Bed Full-Stack Dev Cave (Triple Monitors + Mini-Fridge)
  eng.addBox(b1, 2.4, 0.18, 5.8, MAT.walnut, -8.0, 2.6, 3.0);
  eng.addBox(b1, 0.14, 1.3, 2.8, MAT.screenOn, -8.7, 3.55, 3.0);
  eng.addBox(b1, 0.14, 1.55, 1.0, MAT.screenOn, -8.5, 3.6, 0.8);
  eng.addBox(b1, 0.14, 1.25, 1.3, MAT.screenOn, -8.5, 3.5, 5.2);
  eng.addBox(b1, 1.8, 2.8, 1.8, MAT.metalBlack, -8.2, 1.4, -0.8);
  eng.createHingedLeaf(b1, "g_b1_fridge", "Mini-Fridge", 1.7, 2.6, 0.12, MAT.metalBlack, -7.25, 1.4, -1.65, -Math.PI * 0.48, "y", 1);

  const caveDoor = new THREE.Group();
  caveDoor.position.set(-2.2, 3.35, 2.8);
  eng.addBox(caveDoor, 0.2, 6.7, 8.8, MAT.oak, 0, 0, 0);
  eng.addBox(caveDoor, 0.26, 2.0, 0.14, MAT.metalBlack, 0.1, 0, -3.4);
  eng.createSlidingPart(b1, "g_b1_cave_doors", "Dev Cave Sliding Doors", caveDoor, new THREE.Vector3(0, 0, -5.8));

  // Floating Study Desk + Pegboard + Window Reading Bench
  eng.addBox(b1, 2.4, 0.18, 5.4, MAT.oak, -8.2, 2.6, -4.4);
  eng.addBox(b1, 0.14, 2.8, 5.0, MAT.whiteCab, -9.4, 4.8, -4.4);
  eng.addBox(b1, 10.2, 1.75, 2.4, MAT.whiteCab, 0.4, 0.9, -6.8);
  eng.addBox(b1, 10.0, 0.38, 2.3, MAT.fabricSage, 0.4, 1.98, -6.8);

  const benchDrawer = new THREE.Group();
  benchDrawer.position.set(0.4, 0.9, -5.6);
  eng.addBox(benchDrawer, 4.4, 1.3, 0.2, MAT.oak, 0, 0, 0);
  eng.createSlidingPart(b1, "g_b1_bench", "Window Bench Cabinets", benchDrawer, new THREE.Vector3(0, 0, 1.5));

  // ==================== GROUND MASTER SUITE 2 (Video 4) ====================
  const b2 = new THREE.Group();
  b2.position.set(-22, gY, 13.5);
  parent.add(b2);

  eng.addBox(b2, 19.4, 0.12, 16.4, MAT.oak, 0, 0.09, 0);
  eng.createHingedLeaf(b2, "g_b2_door", "Suite Door", 3.4, 8.0, 0.2, MAT.teak, 9.7, 4.0, -4.6, -Math.PI * 0.48, "y", -1);

  // 90 cm Raised Wood-Clad Platform Bed (Walk-In Closet underneath)
  eng.addBox(b2, 8.6, 3.0, 7.6, MAT.oak, -4.0, 1.5, -2.4);
  eng.addBox(b2, 8.0, 0.85, 7.0, MAT.fabricCream, -4.0, 3.42, -2.4);
  eng.addBox(b2, 0.4, 4.0, 7.6, MAT.wallWarm, -8.4, 4.0, -2.4);

  const rollingCloset = new THREE.Group();
  rollingCloset.position.set(-4.0, 1.45, 1.45);
  eng.addBox(rollingCloset, 7.4, 2.5, 0.28, MAT.walnut, 0, 0, 0);
  eng.addBox(rollingCloset, 7.0, 2.1, 4.2, MAT.oak, 0, -0.1, -2.15);
  eng.createSlidingPart(b2, "g_b2_closet_drawers", "Rolling Closet Drawers", rollingCloset, new THREE.Vector3(0, 0, 3.6));

  const stepDrawers = new THREE.Group();
  stepDrawers.position.set(1.4, 0.95, -2.6);
  eng.addBox(stepDrawers, 2.0, 1.9, 2.8, MAT.oak, 0, 0, 0);
  eng.createSlidingPart(b2, "g_b2_steps", "Step Drawers", stepDrawers, new THREE.Vector3(1.5, 0, 0));

  // L-Shaped Wardrobe
  eng.addBox(b2, 2.4, 10.2, 10.2, MAT.whiteCab, 7.8, 5.1, 2.0);
  eng.createHingedLeaf(b2, "g_b2_wardrobe", "L-Shaped Wardrobe", 3.4, 9.6, 0.16, MAT.whiteCab, 6.55, 5.1, -2.9, -Math.PI * 0.45, "y", 1);

  // Suitcase Storage Platform with Lifting Lids
  eng.addBox(b2, 10.0, 2.3, 2.6, MAT.oak, -3.2, 1.15, 6.7);
  const lidPivot = new THREE.Group();
  lidPivot.position.set(-3.2, 2.35, 7.95);
  const sLid = eng.addBox(lidPivot, 9.8, 0.18, 2.5, MAT.oak, 0, 0, -1.25);
  b2.add(lidPivot);
  let lidA = 0;
  eng.registerInteractive("g_b2_suitcases", "Suitcase Platform Lids", sLid, null, (isOpen, dt) => {
    const tgt = isOpen ? -Math.PI * 0.38 : 0;
    lidA += (tgt - lidA) * Math.min(1, dt * 8);
    lidPivot.rotation.x = lidA;
  });

  // Husband's Study Desk + Wife's Floating Dressing Table
  eng.addBox(b2, 4.4, 0.2, 2.4, MAT.oak, 2.2, 2.6, 6.5);
  eng.addBox(b2, 2.8, 0.45, 2.0, MAT.whiteCab, 4.6, 2.6, 2.8);
  eng.addBox(b2, 0.12, 2.4, 2.4, MAT.ledWarm, 5.4, 4.7, 2.8);
  eng.addBox(b2, 0.16, 2.15, 2.15, MAT.mirror, 5.32, 4.7, 2.8);
};
