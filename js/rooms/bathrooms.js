/**
 * Universal 3-Zone Modern Bathroom Builder (Reference Video 5: HISO7dwHI_E)
 * Applied identically to ALL bathrooms in the house (Ground Bath 1, Master Bath 2, 1st Fl Bath).
 *
 * Features from Video 5:
 *   1. Waterproof gypsum ceiling with warm LED perimeter cove & recessed exhaust/heater unit
 *   2. Light-colored glossy marble-veined wall & floor tiles (minimal grout lines)
 *   3. 3-Zone Layout:
 *      - Dry Zone: Half-wall entry partition, custom floating dark-walnut vanity (zero floor legs),
 *        integrated cream-marble basin, oval backlit LED smart mirror, 3 recessed backlit niches
 *      - Middle Zone: Black-framed fluted glass divider door, smart floor-mounted toilet
 *        (interactive opening lid + blue interior bowl glow), high-pressure handheld spray,
 *        matte-black heated towel rack with folded towels
 *      - Wet Shower Zone: Frosted glass partition, lowered waterproof floor with rectangular
 *        linear drain, concealed matte-black rain shower (interactive water spray),
 *        3-tier backlit niche built around soundproofed pipe column, interactive folding shower seat
 */
window.BuildStandardBathroom = function (parent, MAT, eng, opts) {
  const { prefix, x, y, z, w, d, rotY = 0 } = opts;
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  parent.add(g);

  const H = 10.6; // Waterproof gypsum ceiling height

  // Light-colored glossy tile floor + lowered wet shower zone
  eng.addBox(g, w, 0.14, d * 0.66, MAT.bathFloor, 0, 0.07, d * 0.17);
  eng.addBox(g, w, 0.06, d * 0.34, MAT.bathFloor, 0, 0.03, -d * 0.33); // Lowered shower floor

  // Waterproof Gypsum Ceiling + Warm Perimeter LED Cove + Recessed Exhaust/Heater Module
  eng.addBox(g, w, 0.25, d, MAT.ceiling, 0, H, 0);
  eng.addBox(g, 0.14, 0.08, d - 0.6, MAT.ledWarm, w / 2 - 0.25, H - 0.16, 0);
  eng.addBox(g, 1.5, 0.08, 0.85, MAT.whiteCab, 0, H - 0.15, 0.2);

  // Glossy Light-Colored Wall Cladding (Left, Right, Back Wet Wall)
  eng.addBox(g, 0.15, H, d, MAT.bathTile, -w / 2 + 0.08, H / 2, 0);
  eng.addBox(g, 0.15, H, d, MAT.bathTile, w / 2 - 0.08, H / 2, 0);
  eng.addBox(g, w, H, 0.15, MAT.bathTile, 0, H / 2, -d / 2 + 0.08);

  // ==================== ZONE 1: DRY VANITY AREA (Front +Z) ====================
  // Half-wall partition with black trim at front-right
  eng.addBox(g, w * 0.46, 3.6, 0.24, MAT.bathTile, w * 0.27, 1.8, d / 2 - 0.15);
  eng.addBox(g, w * 0.48, 0.08, 0.28, MAT.metalBlack, w * 0.27, 3.64, d / 2 - 0.15);

  // Custom Floating Vanity (Wall-mounted, 1.2 ft clear floor space underneath for easy mopping!)
  const vanZ = d * 0.32;
  const vanX = w / 2 - 1.05;
  eng.addBox(g, 1.7, 1.45, 2.3, MAT.walnut, vanX, 2.0, vanZ);
  // Thick cream-marble integrated basin countertop
  eng.addBox(g, 1.8, 0.32, 2.4, MAT.marble, vanX, 2.86, vanZ);
  // Matte-black faucet
  eng.addBox(g, 0.12, 0.55, 0.12, MAT.metalBlack, vanX + 0.45, 3.25, vanZ);
  // Interactive Vanity Drawer (slides out with towels)
  const vanDrawer = new THREE.Group();
  vanDrawer.position.set(vanX - 0.1, 1.95, vanZ);
  eng.addBox(vanDrawer, 1.5, 0.9, 1.9, MAT.walnut, 0, 0, 0);
  eng.addBox(vanDrawer, 0.6, 0.35, 1.0, MAT.fabricCream, 0, 0.2, 0);
  eng.createSlidingPart(g, `${prefix}_vanity`, "Vanity Drawer", vanDrawer, new THREE.Vector3(-1.1, 0, 0));

  // Oval Backlit LED Smart Mirror above Floating Vanity
  const mirrorBack = eng.addBox(g, 0.08, 2.1, 2.4, MAT.ledWarm, w / 2 - 0.2, 5.2, vanZ);
  eng.addBox(g, 0.1, 1.9, 2.2, MAT.mirror, w / 2 - 0.24, 5.2, vanZ);

  // 3 Recessed Backlit Toiletries Niches beside Vanity
  for (let i = 0; i < 3; i++) {
    const ny = 3.8 + i * 1.15;
    eng.addBox(g, 0.42, 0.95, 0.9, MAT.wallWarm, w / 2 - 0.25, ny, vanZ - 1.55);
    eng.addBox(g, 0.35, 0.06, 0.85, MAT.ledWarm, w / 2 - 0.25, ny + 0.42, vanZ - 1.55);
    eng.addBox(g, 0.18, 0.45, 0.18, MAT.fabricCream, w / 2 - 0.28, ny - 0.2, vanZ - 1.55);
  }

  // ==================== ZONE 2: MIDDLE SMART TOILET ZONE ====================
  // Black-framed Fluted Glass Divider Door separating Dry Vanity & Wet Zone
  const divZ = d * 0.08;
  eng.addBox(g, w * 0.48, H, 0.25, MAT.bathTile, w * 0.26, H / 2, divZ);
  eng.createHingedLeaf(
    g, `${prefix}_fluted_door`, "Fluted Glass Door",
    w * 0.44, 7.6, 0.14, MAT.flutedGlass,
    -w / 2 + 0.2, 3.8, divZ, -Math.PI * 0.48, "y", 1
  );

  // Smart Floor-Mounted Toilet (Solid mountain-stability base + interactive lid + blue glow)
  const wcX = w / 2 - 1.25;
  const wcZ = -d * 0.06;
  eng.addBox(g, 1.6, 1.35, 1.35, MAT.whiteCab, wcX, 0.72, wcZ);
  // Blue smart bidet interior bowl glow
  eng.addBox(g, 0.9, 0.08, 0.85, MAT.ledCool, wcX - 0.15, 1.42, wcZ);
  // Interactive Smart Toilet Lid
  const lidPivot = new THREE.Group();
  lidPivot.position.set(wcX + 0.65, 1.48, wcZ);
  const lidMesh = eng.addBox(lidPivot, 1.45, 0.12, 1.28, MAT.whiteCab, -0.72, 0, 0);
  g.add(lidPivot);
  let lidAng = 0;
  eng.registerInteractive(`${prefix}_toilet`, "Smart Toilet Lid", lidMesh, null, (isOpen, dt) => {
    const tgt = isOpen ? -Math.PI * 0.46 : 0;
    lidAng += (tgt - lidAng) * Math.min(1, dt * 8);
    lidPivot.rotation.z = lidAng;
  });

  // High-Pressure Handheld Cleaning Spray beside Toilet
  eng.addBox(g, 0.18, 0.45, 0.16, MAT.metalBlack, w / 2 - 0.26, 2.3, wcZ + 0.85);

  // Matte-Black Heated Towel Rack with Folded Towels above Toilet
  eng.addBox(g, 0.14, 2.8, 1.7, MAT.metalBlack, w / 2 - 0.24, 5.8, wcZ);
  eng.addBox(g, 0.22, 1.1, 0.75, MAT.fabricCream, w / 2 - 0.32, 5.4, wcZ - 0.2);

  // ==================== ZONE 3: LOWERED WET SHOWER AREA (-Z) ====================
  const shZ = -d * 0.34;
  // Frosted Glass Shower Partition with Black Frame
  eng.addBox(g, w * 0.56, 7.6, 0.12, MAT.frostedGlass, w * 0.2, 3.85, -d * 0.18);
  eng.addBox(g, w * 0.56, 0.12, 0.18, MAT.metalBlack, w * 0.2, 7.65, -d * 0.18);

  // Rectangular Matte-Black Linear Floor Drain
  eng.addBox(g, 2.2, 0.04, 0.28, MAT.metalBlack, 0, 0.08, -d / 2 + 0.65);

  // Soundproofed Pipe Column + 3-Tier Recessed Backlit Shower Niche
  const colX = w / 2 - 0.55;
  eng.addBox(g, 0.9, H, 1.4, MAT.bathTile, colX, H / 2, shZ);
  for (let i = 0; i < 3; i++) {
    const ny = 3.5 + i * 1.1;
    eng.addBox(g, 0.5, 0.88, 0.85, MAT.wallWarm, colX - 0.28, ny, shZ);
    eng.addBox(g, 0.45, 0.06, 0.8, MAT.ledWarm, colX - 0.28, ny + 0.38, shZ);
    eng.addBox(g, 0.18, 0.42, 0.18, MAT.whiteCab, colX - 0.3, ny - 0.18, shZ);
  }

  // Concealed Matte-Black Rain Shower System + Interactive Water Spray
  const head = eng.addBox(g, 1.0, 0.1, 1.0, MAT.metalBlack, 0.1, 7.8, shZ);
  eng.addBox(g, 1.1, 0.1, 0.1, MAT.metalBlack, 0.65, 7.85, shZ);
  const mixer = eng.addBox(g, 0.16, 0.65, 0.5, MAT.metalBlack, w / 2 - 0.26, 3.8, shZ);
  const spray = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, 7.4, 10, 1, true), MAT.water);
  spray.position.set(0.1, 3.9, shZ);
  spray.visible = false;
  g.add(spray);
  eng.registerInteractive(`${prefix}_shower`, "Rain Shower", [head, mixer], (isOpen) => {
    spray.visible = isOpen;
  });

  // Wall-Mounted Folding Shower Seat (Interactive Fold Down / Up!)
  const seatPivot = new THREE.Group();
  seatPivot.position.set(w / 2 - 0.32, 1.75, shZ + 0.3);
  const seatMesh = eng.addBox(seatPivot, 1.3, 0.16, 1.35, MAT.whiteCab, -0.65, 0, 0);
  g.add(seatPivot);
  let seatAng = Math.PI * 0.48; // Starts folded neatly against wall
  eng.registerInteractive(`${prefix}_seat`, "Folding Shower Seat", seatMesh, null, (isOpen, dt) => {
    const tgt = isOpen ? 0 : Math.PI * 0.48;
    seatAng += (tgt - seatAng) * Math.min(1, dt * 8);
    seatPivot.rotation.z = seatAng;
  });

  // Forest-View Black-Framed Shower Window on Back Wall
  eng.addBox(g, 2.2, 3.2, 0.22, MAT.metalBlack, -w * 0.15, 5.4, -d / 2 + 0.12);
  eng.addBox(g, 1.9, 2.9, 0.25, MAT.glass, -w * 0.15, 5.4, -d / 2 + 0.12);
};
