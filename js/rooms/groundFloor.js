/**
 * Ground Floor Builder:
 *   - Bedroom 1 (12 x 13 ft, NW): Loft Bed & Hidden Full-Stack Dev Cave (Video 1 + 55" Smart TV)
 *   - Master Bedroom 2 (12 x 13 ft, SW): Walk-In Closet Bed, Suitcase Platform & Office (Video 4)
 *   - Ground Bathroom 1 (6 x 6 ft) & Master Bathroom 2 (6 x 7 ft): Universal 3-Zone Design (Video 5)
 *   - Ground Hall & Kitchen: Clean Architectural Shell (Navigation Hub; awaiting your reference videos)
 */
window.BuildGroundFloor = function (parent, MAT, eng) {
  const gY = window.HOUSE_CONFIG.PLINTH_Y;
  const H = 11.4;

  // ==================== PARTITION WALLS ====================
  // North-South spine wall at X = -8.5 separating West bedrooms/baths from Ground Hall
  // Doorway openings left clear for Bed 1 (Z: -5.5 to -3.2) and Master Bed 2 (Z: +4.0 to +6.5)
  eng.addBox(parent, 0.4, H, 9.5, MAT.wall, -8.5, gY + H / 2, -10.25);
  eng.addBox(parent, 0.4, H, 7.2, MAT.wall, -8.5, gY + H / 2, 0.4);
  eng.addBox(parent, 0.4, H, 8.5, MAT.wall, -8.5, gY + H / 2, 10.75);

  // Horizontal partitions dividing NW Bed 1 | Baths | SW Master Bed 2
  eng.addBox(parent, 13.0, H, 0.4, MAT.wall, -15.0, gY + H / 2, -3.0); // Bed 1 / Baths
  eng.addBox(parent, 13.0, H, 0.4, MAT.wall, -15.0, gY + H / 2, 3.0);  // Baths / Master Bed 2
  eng.addBox(parent, 0.4, H, 6.0, MAT.wall, -15.0, gY + H / 2, 0.0);   // Bath 1 / Bath 2

  // ==================== BEDROOM 1: LOFT & DEV CAVE (Video 1: TJ8IRmofFmM) ====================
  const b1 = new THREE.Group();
  b1.position.set(-15.0, gY, -9.0); // Center of 13(EW) x 12(NS) room
  parent.add(b1);

  // Warm Oak Flooring
  eng.addBox(b1, 12.6, 0.1, 11.6, MAT.oak, 0, 0.08, 0);

  // Entry Door (SE corner of room, X = +6.5, Z = +4.4)
  eng.createHingedLeaf(b1, "g_b1_door", "Room Door", 2.9, 7.2, 0.18, MAT.teak, 6.3, 3.6, 3.2, Math.PI * 0.48, "y", -1);

  // Partial-Height Wardrobe near Door + Side Full-Length Mirror
  eng.addBox(b1, 2.0, 7.5, 5.0, MAT.whiteCab, 5.2, 3.75, -1.8);
  eng.createHingedLeaf(b1, "g_b1_wardrobe", "Entry Wardrobe", 2.4, 7.1, 0.14, MAT.oak, 4.15, 3.75, -4.2, -Math.PI * 0.48, "y", 1);
  eng.addBox(b1, 1.8, 6.0, 0.08, MAT.mirror, 5.2, 3.4, 0.74); // Full-length mirror on South panel

  // 55" Wall-Mounted Smart TV (replacing projector per preference) on East wall above Wardrobe
  const tvFrame = eng.addBox(b1, 0.18, 2.6, 4.4, MAT.metalBlack, 6.2, 9.2, -1.8);
  const tvScreen = eng.addBox(b1, 0.22, 2.4, 4.15, MAT.screenOn, 6.14, 9.2, -1.8);
  eng.registerInteractive("g_b1_tv", "55\" Smart TV", [tvFrame, tvScreen], (isOpen) => {
    tvScreen.material = isOpen ? MAT.screenOff : MAT.screenOn;
  });

  // Elevated Steel & Wood-Clad Loft Bed (SW corner of room: 7 ft along West, 5 ft along South)
  const loftX = -3.7, loftZ = 2.1;
  eng.addBox(b1, 5.2, 0.55, 7.2, MAT.oak, loftX, 6.5, loftZ); // Deck
  eng.addBox(b1, 4.8, 0.75, 6.8, MAT.fabricCream, loftX, 7.15, loftZ); // Mattress
  eng.addBox(b1, 1.3, 0.35, 2.2, MAT.fabricGrey, loftX - 1.5, 7.65, loftZ); // Pillow
  eng.addBox(b1, 5.2, 1.3, 0.15, MAT.metalBlack, loftX, 7.45, loftZ - 3.55); // Safety rail
  eng.addBox(b1, 0.45, 0.12, 6.2, MAT.fabricGrey, loftX + 2.4, 7.0, loftZ); // Charging ledge
  // Climbing Ladder
  for (let i = 0; i < 6; i++) {
    eng.addBox(b1, 1.3, 0.12, 0.22, MAT.metalBlack, loftX + 2.75, 1.0 + i * 1.05, loftZ + 2.8);
  }

  // Hidden Under-Bed Full-Stack Dev Cave (Triple Monitors, Desk, Mini-Fridge, Collectibles)
  eng.addBox(b1, 2.0, 0.15, 4.6, MAT.walnut, -5.1, 2.5, 2.4); // Gaming Desk
  eng.addBox(b1, 0.12, 1.15, 2.2, MAT.screenOn, -5.7, 3.35, 2.4); // Center Ultrawide
  eng.addBox(b1, 0.12, 1.35, 0.85, MAT.screenOn, -5.5, 3.4, 0.7); // Vertical Code Monitor
  eng.addBox(b1, 0.12, 1.1, 1.1, MAT.screenOn, -5.5, 3.3, 4.1); // Terminal Monitor
  // Mini-Fridge inside Dev Cave (interactive door)
  eng.addBox(b1, 1.6, 2.6, 1.6, MAT.metalBlack, -5.2, 1.3, -0.5);
  eng.createHingedLeaf(b1, "g_b1_fridge", "Mini-Fridge", 1.5, 2.4, 0.12, MAT.metalBlack, -4.35, 1.3, -1.25, -Math.PI * 0.48, "y", 1);

  // Sliding Fire-Resistant Partition Doors concealing the Dev Cave
  const caveDoor = new THREE.Group();
  caveDoor.position.set(-1.15, 3.1, 2.1);
  eng.addBox(caveDoor, 0.18, 6.2, 6.8, MAT.oak, 0, 0, 0);
  eng.addBox(caveDoor, 0.24, 1.8, 0.12, MAT.metalBlack, 0.08, 0, -2.6);
  eng.createSlidingPart(b1, "g_b1_cave_doors", "Dev Cave Sliding Doors", caveDoor, new THREE.Vector3(0, 0, -4.6));

  // Built-in Floating Study Desk + Pegboard (NW wall)
  eng.addBox(b1, 2.0, 0.16, 4.4, MAT.oak, -5.2, 2.5, -3.4);
  eng.addBox(b1, 0.12, 2.5, 4.0, MAT.whiteCab, -6.15, 4.4, -3.4); // Pegboard

  // Cushioned Window Reading Bench + Low Exam Storage Cabinets (North Wall)
  eng.addBox(b1, 7.2, 1.65, 2.0, MAT.whiteCab, 0.2, 0.85, -4.8);
  eng.addBox(b1, 7.1, 0.35, 1.9, MAT.fabricSage, 0.2, 1.85, -4.8);
  const benchDrawer = new THREE.Group();
  benchDrawer.position.set(0.2, 0.85, -3.8);
  eng.addBox(benchDrawer, 3.2, 1.2, 0.18, MAT.oak, 0, 0, 0);
  eng.createSlidingPart(b1, "g_b1_bench", "Window Bench Cabinets", benchDrawer, new THREE.Vector3(0, 0, 1.2));

  // ==================== BOTH GROUND FLOOR BATHROOMS (Video 5) ====================
  window.BuildStandardBathroom(parent, MAT, eng, {
    prefix: "g_bath1", x: -18.2, y: gY, z: 0.0, w: 6.0, d: 5.6, rotY: 0
  });
  window.BuildStandardBathroom(parent, MAT, eng, {
    prefix: "g_bath2", x: -11.8, y: gY, z: 0.0, w: 6.0, d: 5.6, rotY: 0
  });

  // ==================== MASTER BEDROOM 2 (Video 4: aHBKArCOcC8) ====================
  const b2 = new THREE.Group();
  b2.position.set(-15.0, gY, 9.0); // Center of 13(EW) x 12(NS) room
  parent.add(b2);

  eng.addBox(b2, 12.6, 0.1, 11.6, MAT.oak, 0, 0.08, 0);
  eng.createHingedLeaf(b2, "g_b2_door", "Room Door", 2.9, 7.2, 0.18, MAT.teak, 6.3, 3.6, -4.2, -Math.PI * 0.48, "y", -1);

  // 90 cm (3 ft) Raised Steel & Wood Platform Bed (Walk-In Closet underneath!)
  eng.addBox(b2, 6.6, 2.9, 6.2, MAT.oak, -2.5, 1.45, -1.8);
  eng.addBox(b2, 6.2, 0.75, 5.8, MAT.fabricCream, -2.5, 3.25, -1.8); // Mattress
  eng.addBox(b2, 0.35, 3.6, 6.2, MAT.wallWarm, -5.8, 3.6, -1.8); // Half-height headboard

  // 2 Massive Pull-Out Fluted Rolling Walk-In Closet Drawers under Bed
  const rollingCloset = new THREE.Group();
  rollingCloset.position.set(-2.5, 1.4, 1.35);
  eng.addBox(rollingCloset, 5.6, 2.4, 0.25, MAT.walnut, 0, 0, 0);
  eng.addBox(rollingCloset, 5.2, 2.0, 3.4, MAT.oak, 0, -0.1, -1.75);
  eng.createSlidingPart(b2, "g_b2_closet_drawers", "Rolling Closet Drawers", rollingCloset, new THREE.Vector3(0, 0, 2.8));

  // 2 Small Step-Drawers beside Bed (Socks & Accessories)
  const stepDrawers = new THREE.Group();
  stepDrawers.position.set(1.6, 0.9, -2.2);
  eng.addBox(stepDrawers, 1.6, 1.8, 2.2, MAT.oak, 0, 0, 0);
  eng.createSlidingPart(b2, "g_b2_steps", "Step Drawers", stepDrawers, new THREE.Vector3(1.2, 0, 0));

  // L-Shaped Wardrobe with Bronze Bands (Quilts, Hanging Clothes, Handbags, Dresses)
  eng.addBox(b2, 2.0, 9.2, 7.8, MAT.whiteCab, 4.9, 4.6, 1.4);
  eng.createHingedLeaf(b2, "g_b2_wardrobe", "L-Shaped Wardrobe", 2.8, 8.8, 0.14, MAT.whiteCab, 3.85, 4.6, -2.3, -Math.PI * 0.45, "y", 1);

  // 4-Compartment Suitcase Storage Platform with Lifting Lids (South Wall)
  eng.addBox(b2, 7.4, 2.2, 2.2, MAT.oak, -1.8, 1.1, 4.6);
  const lidPivot = new THREE.Group();
  lidPivot.position.set(-1.8, 2.25, 5.65);
  const sLid = eng.addBox(lidPivot, 7.2, 0.16, 2.1, MAT.oak, 0, 0, -1.05);
  b2.add(lidPivot);
  let lidA = 0;
  eng.registerInteractive("g_b2_suitcases", "Suitcase Platform Lids", sLid, null, (isOpen, dt) => {
    const tgt = isOpen ? -Math.PI * 0.38 : 0;
    lidA += (tgt - lidA) * Math.min(1, dt * 8);
    lidPivot.rotation.x = lidA;
  });

  // Husband's Window Study Desk + Wife's Floating Dressing Table (South-East Extension)
  eng.addBox(b2, 3.4, 0.18, 2.0, MAT.oak, 1.6, 2.5, 4.5); // Husband desk
  eng.addBox(b2, 2.2, 0.4, 1.6, MAT.whiteCab, 3.2, 2.5, 2.2); // Floating dressing table
  eng.addBox(b2, 0.1, 2.0, 2.0, MAT.ledWarm, 3.8, 4.3, 2.2);  // LED mirror glow
  eng.addBox(b2, 0.14, 1.8, 1.8, MAT.mirror, 3.74, 4.3, 2.2);
};
