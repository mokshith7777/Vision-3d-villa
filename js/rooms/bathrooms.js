/**
 * Universal 3-Zone Modern Bathroom Builder (Reference Video 5: HISO7dwHI_E)
 * Preserved 100% faithfully and placed in the Outdoor Compound Bathhouse Pavilion.
 */
window.BuildStandardBathroom = function (parent, MAT, eng, opts) {
  const { prefix, x, y, z, w, d, rotY = 0 } = opts;
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  parent.add(g);

  const H = 10.6;

  // Glossy Light Tile Floor + Lowered Wet Shower Area
  eng.addBox(g, w, 0.14, d * 0.66, MAT.bathFloor, 0, 0.07, d * 0.17);
  eng.addBox(g, w, 0.06, d * 0.34, MAT.bathFloor, 0, 0.03, -d * 0.33);

  // Waterproof Gypsum Ceiling + Warm Perimeter LED Cove + Recessed Heater/Exhaust
  eng.addBox(g, w, 0.25, d, MAT.ceiling, 0, H, 0);
  eng.addBox(g, 0.16, 0.08, d - 0.8, MAT.ledWarm, w / 2 - 0.3, H - 0.16, 0);
  eng.addBox(g, 1.8, 0.08, 1.0, MAT.whiteCab, 0, H - 0.15, 0.2);

  // Glossy Light-Colored Wall Tiles
  eng.addBox(g, 0.2, H, d, MAT.bathTile, -w / 2 + 0.1, H / 2, 0);
  eng.addBox(g, 0.2, H, d, MAT.bathTile, w / 2 - 0.1, H / 2, 0);
  eng.addBox(g, w, H, 0.2, MAT.bathTile, 0, H / 2, -d / 2 + 0.1);

  // ZONE 1: DRY VANITY AREA
  eng.addBox(g, w * 0.44, 3.8, 0.26, MAT.bathTile, w * 0.28, 1.9, d / 2 - 0.18);
  eng.addBox(g, w * 0.46, 0.08, 0.3, MAT.metalBlack, w * 0.28, 3.84, d / 2 - 0.18);

  const vanZ = d * 0.32;
  const vanX = w / 2 - 1.25;
  eng.addBox(g, 2.0, 1.55, 2.8, MAT.walnut, vanX, 2.1, vanZ);
  eng.addBox(g, 2.1, 0.34, 2.9, MAT.marble, vanX, 3.0, vanZ);
  eng.addBox(g, 0.12, 0.6, 0.12, MAT.metalBlack, vanX + 0.5, 3.4, vanZ);

  const vanDrawer = new THREE.Group();
  vanDrawer.position.set(vanX - 0.1, 2.05, vanZ);
  eng.addBox(vanDrawer, 1.7, 0.95, 2.3, MAT.walnut, 0, 0, 0);
  eng.addBox(vanDrawer, 0.7, 0.38, 1.2, MAT.fabricCream, 0, 0.22, 0);
  eng.createSlidingPart(g, `${prefix}_vanity`, "Vanity Drawer", vanDrawer, new THREE.Vector3(-1.3, 0, 0));

  eng.addBox(g, 0.08, 2.4, 2.8, MAT.ledWarm, w / 2 - 0.22, 5.5, vanZ);
  eng.addBox(g, 0.12, 2.2, 2.6, MAT.mirror, w / 2 - 0.26, 5.5, vanZ);

  for (let i = 0; i < 3; i++) {
    const ny = 4.0 + i * 1.25;
    eng.addBox(g, 0.45, 1.0, 1.0, MAT.wallWarm, w / 2 - 0.28, ny, vanZ - 1.9);
    eng.addBox(g, 0.38, 0.06, 0.95, MAT.ledWarm, w / 2 - 0.28, ny + 0.45, vanZ - 1.9);
    eng.addBox(g, 0.2, 0.48, 0.2, MAT.fabricCream, w / 2 - 0.3, ny - 0.2, vanZ - 1.9);
  }

  // ZONE 2: MIDDLE SMART TOILET ZONE
  const divZ = d * 0.08;
  eng.addBox(g, w * 0.46, H, 0.28, MAT.bathTile, w * 0.27, H / 2, divZ);
  eng.createHingedLeaf(
    g, `${prefix}_fluted_door`, "Fluted Glass Door",
    w * 0.45, 8.0, 0.14, MAT.flutedGlass,
    -w / 2 + 0.22, 4.0, divZ, -Math.PI * 0.48, "y", 1
  );

  const wcX = w / 2 - 1.45;
  const wcZ = -d * 0.06;
  eng.addBox(g, 1.8, 1.45, 1.5, MAT.whiteCab, wcX, 0.76, wcZ);
  eng.addBox(g, 1.0, 0.08, 0.95, MAT.ledCool, wcX - 0.15, 1.52, wcZ);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(wcX + 0.75, 1.58, wcZ);
  const lidMesh = eng.addBox(lidPivot, 1.65, 0.12, 1.4, MAT.whiteCab, -0.82, 0, 0);
  g.add(lidPivot);
  let lidAng = 0;
  eng.registerInteractive(`${prefix}_toilet`, "Smart Toilet Lid", lidMesh, null, (isOpen, dt) => {
    const tgt = isOpen ? -Math.PI * 0.46 : 0;
    lidAng += (tgt - lidAng) * Math.min(1, dt * 8);
    lidPivot.rotation.z = lidAng;
  });

  eng.addBox(g, 0.2, 0.48, 0.18, MAT.metalBlack, w / 2 - 0.28, 2.4, wcZ + 1.0);
  eng.addBox(g, 0.16, 3.0, 2.0, MAT.metalBlack, w / 2 - 0.26, 6.0, wcZ);
  eng.addBox(g, 0.24, 1.2, 0.85, MAT.fabricCream, w / 2 - 0.34, 5.6, wcZ - 0.2);

  // ZONE 3: LOWERED WET SHOWER AREA
  const shZ = -d * 0.34;
  eng.addBox(g, w * 0.56, 8.0, 0.14, MAT.frostedGlass, w * 0.2, 4.05, -d * 0.18);
  eng.addBox(g, w * 0.56, 0.14, 0.2, MAT.metalBlack, w * 0.2, 8.05, -d * 0.18);
  eng.addBox(g, 2.6, 0.04, 0.32, MAT.metalBlack, 0, 0.08, -d / 2 + 0.75);

  const colX = w / 2 - 0.65;
  eng.addBox(g, 1.0, H, 1.6, MAT.bathTile, colX, H / 2, shZ);
  for (let i = 0; i < 3; i++) {
    const ny = 3.8 + i * 1.2;
    eng.addBox(g, 0.55, 0.95, 0.95, MAT.wallWarm, colX - 0.32, ny, shZ);
    eng.addBox(g, 0.48, 0.06, 0.9, MAT.ledWarm, colX - 0.32, ny + 0.42, shZ);
    eng.addBox(g, 0.2, 0.45, 0.2, MAT.whiteCab, colX - 0.34, ny - 0.2, shZ);
  }

  const head = eng.addBox(g, 1.2, 0.12, 1.2, MAT.metalBlack, 0.1, 8.2, shZ);
  eng.addBox(g, 1.2, 0.1, 0.12, MAT.metalBlack, 0.75, 8.25, shZ);
  const mixer = eng.addBox(g, 0.18, 0.7, 0.55, MAT.metalBlack, w / 2 - 0.28, 4.0, shZ);
  const spray = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.85, 7.8, 10, 1, true), MAT.water);
  spray.position.set(0.1, 4.1, shZ);
  spray.visible = false;
  g.add(spray);
  eng.registerInteractive(`${prefix}_shower`, "Rain Shower", [head, mixer], (isOpen) => {
    spray.visible = isOpen;
  });

  const seatPivot = new THREE.Group();
  seatPivot.position.set(w / 2 - 0.35, 1.85, shZ + 0.35);
  const seatMesh = eng.addBox(seatPivot, 1.45, 0.18, 1.5, MAT.whiteCab, -0.72, 0, 0);
  g.add(seatPivot);
  let seatAng = Math.PI * 0.48;
  eng.registerInteractive(`${prefix}_seat`, "Folding Shower Seat", seatMesh, null, (isOpen, dt) => {
    const tgt = isOpen ? 0 : Math.PI * 0.48;
    seatAng += (tgt - seatAng) * Math.min(1, dt * 8);
    seatPivot.rotation.z = seatAng;
  });

  eng.addBox(g, 2.6, 3.6, 0.24, MAT.metalBlack, -w * 0.15, 5.6, -d / 2 + 0.14);
  eng.addBox(g, 2.3, 3.3, 0.28, MAT.glass, -w * 0.15, 5.6, -d / 2 + 0.14);
};
