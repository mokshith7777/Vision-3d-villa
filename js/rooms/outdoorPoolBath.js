/**
 * Outdoor Compound Zone:
 *   1. Realistic Luxury Swimming Pool (Glass Mosaic Tiles, Travertine Coping, Underwater Steps,
 *      Animated Caustic Water, Underwater LEDs, Teak Sun Deck, Loungers, Cantilever Umbrella, Rinse Shower)
 *   2. Decorated Outdoor Dressing & Changing Lounge (Teak Wood-Slat Pergola, Painted Feature Wall,
 *      Backlit Brass Mirror, Upholstered Bench, Interactive Teak Robe Lockers, Warm Sconces)
 *   3. 2 Full Outdoor Bathrooms (Exact Video 5 3-Zone Design)
 */
window.BuildOutdoorPoolAndBaths = function (parent, MAT, eng) {
  const deckY = 0.42;

  // ==================== 1. POOLSIDE TRAVERTINE & TEAK DECK ====================
  // Broad elevated compound leisure deck (X: -33 to +34, Z: +26 to +55)
  eng.addBox(parent, 67, deckY, 29, MAT.travertine, 0.5, deckY / 2, 40.5);
  // Warm Teak Wood Sunbathing Deck beside Pool (East & South side of pool)
  eng.addBox(parent, 38, 0.08, 8.5, MAT.teak, 14.5, deckY + 0.04, 50.2);

  // ==================== 2. REALISTIC LUXURY SWIMMING POOL (X: -2..+26, Z: +31..+45) ====================
  const pX = 12, pZ = 38, pW = 28, pD = 14;
  // Recessed Mosaic Pool Basin (Visible through translucent caustic water!)
  // Pool Floor (Turquoise/Cobalt Glass Mosaic Tiles)
  eng.addBox(parent, pW, 0.14, pD, MAT.poolMosaic, pX, 0.12, pZ);
  // Inner Pool Mosaic Walls (4 sides rising up to coping)
  eng.addBox(parent, pW, 1.3, 0.35, MAT.poolMosaicWall, pX, 0.65, pZ - pD / 2);
  eng.addBox(parent, pW, 1.3, 0.35, MAT.poolMosaicWall, pX, 0.65, pZ + pD / 2);
  eng.addBox(parent, 0.35, 1.3, pD, MAT.poolMosaicWall, pX - pW / 2, 0.65, pZ);
  eng.addBox(parent, 0.35, 1.3, pD, MAT.poolMosaicWall, pX + pW / 2, 0.65, pZ);

  // Submerged Mosaic Roman Entry Steps (West Shallow End of Pool)
  for (let i = 0; i < 3; i++) {
    eng.addBox(parent, 1.4, 0.28 + i * 0.25, 6.4, MAT.poolMosaic, pX - pW / 2 + 0.8 + i * 1.15, 0.28 + (2 - i) * 0.14, pZ);
  }

  // Bullnose Travertine Stone Pool Coping Border (all 4 edges)
  eng.addBox(parent, pW + 2.4, 0.24, 1.2, MAT.travertine, pX, deckY + 0.12, pZ - pD / 2 - 0.55);
  eng.addBox(parent, pW + 2.4, 0.24, 1.2, MAT.travertine, pX, deckY + 0.12, pZ + pD / 2 + 0.55);
  eng.addBox(parent, 1.2, 0.24, pD, MAT.travertine, pX - pW / 2 - 0.55, deckY + 0.12, pZ);
  eng.addBox(parent, 1.2, 0.24, pD, MAT.travertine, pX + pW / 2 + 0.55, deckY + 0.12, pZ);

  // Stainless Steel Pool Entry Handrail
  eng.addBox(parent, 2.2, 0.1, 0.1, MAT.mirror, pX - pW / 2 + 0.8, 2.4, pZ - 2.6);
  eng.addBox(parent, 0.1, 2.0, 0.1, MAT.mirror, pX - pW / 2 - 0.2, 1.4, pZ - 2.6);
  eng.addBox(parent, 0.1, 2.0, 0.1, MAT.mirror, pX - pW / 2 + 1.8, 1.4, pZ - 2.6);

  // Animated Translucent Crystal-Clear Pool Water Surface
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(pW - 0.4, pD - 0.4), MAT.poolWater);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(pX, deckY - 0.04, pZ);
  parent.add(waterMesh);

  // Underwater Glowing Aqua LED Pool Lights (Interactive Toggle!)
  const poolLeds = [];
  [-8, 0, 8].forEach((dx) => {
    const l1 = eng.addBox(parent, 1.6, 0.2, 0.1, MAT.ledPool, pX + dx, 0.28, pZ - pD / 2 + 0.22);
    const l2 = eng.addBox(parent, 1.6, 0.2, 0.1, MAT.ledPool, pX + dx, 0.28, pZ + pD / 2 - 0.22);
    poolLeds.push(l1, l2);
  });
  eng.registerInteractive("pool_lights", "Underwater Pool LEDs", poolLeds, (isOpen) => {
    poolLeds.forEach((m) => { m.visible = !isOpen; });
  });

  // 3 Teak Sun Loungers with Cream Cushions & Rolled Pool Towels + Side Tables
  [3, 12, 21].forEach((lx) => {
    // Teak Lounger Frame
    eng.addBox(parent, 2.6, 0.35, 6.2, MAT.teak, lx, deckY + 0.55, 50.2);
    // Cream Cushion + Angled Backrest
    eng.addBox(parent, 2.35, 0.24, 4.4, MAT.fabricCream, lx, deckY + 0.82, 49.4);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.24, 2.0), MAT.fabricCream);
    back.position.set(lx, deckY + 1.3, 52.2);
    back.rotation.x = -0.55;
    parent.add(back);
    // Rolled Turquoise Pool Towel
    eng.addBox(parent, 1.6, 0.26, 0.45, MAT.fabricPoolBlue, lx, deckY + 1.05, 48.0);
  });
  // Cantilever Shade Umbrella beside Loungers
  eng.addBox(parent, 0.26, 8.2, 0.26, MAT.metalBlack, 27.5, deckY + 4.1, 50.5);
  eng.addBox(parent, 9.2, 0.22, 9.2, MAT.fabricCream, 23.5, deckY + 8.1, 50.2);

  // Outdoor Poolside Rinse Shower (between Pool & Dressing Pavilion)
  eng.addBox(parent, 0.3, 8.0, 2.4, MAT.teak, -6.2, deckY + 4.0, 38.0);
  const rHead = eng.addBox(parent, 1.1, 0.12, 1.1, MAT.metalBlack, -5.4, deckY + 7.4, 38.0);
  const rSpray = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 7.2, 10, 1, true), MAT.water);
  rSpray.position.set(-5.4, deckY + 3.7, 38.0);
  rSpray.visible = false;
  parent.add(rSpray);
  eng.registerInteractive("pool_rinse", "Poolside Rinse Shower", rHead, (isOpen) => {
    rSpray.visible = isOpen;
  });

  // ==================== 3. DECORATED OUTDOOR DRESSING PAVILION (X: -19..-8, Z: 28..52) ====================
  // Warm Teak Wood-Slat Pergola Roof & Black Steel Columns
  const pergH = 10.6;
  [[-19, 28.5], [-8.5, 28.5], [-19, 51.5], [-8.5, 51.5]].forEach(([cx, cz]) => {
    eng.addBox(parent, 0.42, pergH, 0.42, MAT.metalBlack, cx, deckY + pergH / 2, cz);
  });
  eng.addBox(parent, 11.2, 0.35, 23.6, MAT.metalBlack, -13.75, deckY + pergH, 40.0);
  for (let pz = 29; pz <= 51; pz += 1.45) {
    eng.addBox(parent, 10.8, 0.28, 0.36, MAT.teak, -13.75, deckY + pergH - 0.1, pz);
  }

  // Painted Architectural Feature Wall (North side of Dressing Lounge) with Framed Wall Art
  eng.addBox(parent, 10.6, 9.6, 0.45, MAT.wallAccent, -13.75, deckY + 4.8, 28.5);
  // Framed Minimalist Wall Art + Warm Brass Sconce Lights
  eng.addBox(parent, 4.4, 3.2, 0.12, MAT.walnut, -13.75, deckY + 5.8, 28.8);
  eng.addBox(parent, 4.0, 2.8, 0.15, MAT.fabricCream, -13.75, deckY + 5.8, 28.82);
  eng.addBox(parent, 0.24, 1.1, 0.2, MAT.ledWarm, -16.8, deckY + 6.0, 28.85);
  eng.addBox(parent, 0.24, 1.1, 0.2, MAT.ledWarm, -10.7, deckY + 6.0, 28.85);

  // Full-Length Backlit Brass Dressing Mirror (South side of Dressing Lounge)
  eng.addBox(parent, 10.6, 9.6, 0.45, MAT.wallWarm, -13.75, deckY + 4.8, 51.5);
  eng.addBox(parent, 3.8, 7.2, 0.1, MAT.ledWarm, -13.75, deckY + 4.4, 51.2);
  eng.addBox(parent, 3.5, 6.9, 0.14, MAT.mirror, -13.75, deckY + 4.4, 51.16);

  // Plush Upholstered Changing Bench in Center of Dressing Pavilion
  eng.addBox(parent, 2.4, 1.45, 7.2, MAT.walnut, -13.6, deckY + 0.72, 40.0);
  eng.addBox(parent, 2.3, 0.38, 7.0, MAT.fabricCream, -13.6, deckY + 1.62, 40.0);

  // Teak Robe & Towel Lockers along East Privacy Screen (Interactive Opening Doors!)
  eng.addBox(parent, 2.0, 7.6, 7.8, MAT.teak, -9.6, deckY + 3.8, 33.5);
  eng.createHingedLeaf(parent, "out_locker_doors", "Dressing Robe Lockers", 2.8, 7.2, 0.16, MAT.oak, -10.65, deckY + 3.8, 29.8, -Math.PI * 0.45, "y", 1);

  // ==================== 4. TWO FULL OUTDOOR BATHROOMS (EXACT VIDEO 5 DESIGN!) ====================
  // Solid painted exterior bathhouse enclosure housing Both 3-Zone Bathrooms
  eng.addBox(parent, 12.6, 0.5, 24.4, MAT.ceiling, -25.8, deckY + 10.85, 40.0);
  // Outdoor Bathroom 1 (North half: X -31.5..-20, Z 28.5..39.3)
  window.BuildStandardBathroom(parent, MAT, eng, {
    prefix: "out_bath1", x: -25.8, y: deckY, z: 34.0, w: 10.4, d: 10.4, rotY: Math.PI * 0.5
  });
  // Outdoor Bathroom 2 (South half: X -31.5..-20, Z 40.7..51.5)
  window.BuildStandardBathroom(parent, MAT, eng, {
    prefix: "out_bath2", x: -25.8, y: deckY, z: 46.0, w: 10.4, d: 10.4, rotY: Math.PI * 0.5
  });
};
