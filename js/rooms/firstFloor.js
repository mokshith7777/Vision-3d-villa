/**
 * First Floor Builder:
 *   - Bedroom 1 (13 x 16 ft, NW): Dual-Pod 2-Person Bedroom (Video 2: xLLmDv3H7s8)
 *   - Bedroom 2 (13 x 12 ft, SW): Mezzanine Loft & Secret Cinema/Gaming Base (Video 3: OIoU_EbVH8Q)
 *   - 1st Floor Bathroom (7 x 8 ft, North-Center): Universal 3-Zone Design (Video 5: HISO7dwHI_E)
 *   - Grand Hall & Open Kitchen: Open Navigation Hub + Balcony (awaiting your hall/kitchen videos)
 */
window.BuildFirstFloor = function (parent, MAT, eng) {
  const f1Y = window.HOUSE_CONFIG.F1_Y;
  const H = 11.4;

  // ==================== FIRST FLOOR PARTITION WALLS ====================
  // North-South spine wall at X = -8.5 separating West bedrooms from Open Stair Landing & Grand Hall
  // Wide unobstructed doorway openings into Bed 1 (Z: -3.5 to -0.5) and Bed 2 (Z: +2.0 to +5.0)
  eng.addBox(parent, 0.4, H, 11.5, MAT.wall, -8.5, f1Y + H / 2, -9.25);
  eng.addBox(parent, 0.4, H, 2.5, MAT.wall, -8.5, f1Y + H / 2, 0.75);
  eng.addBox(parent, 0.4, H, 10.0, MAT.wall, -8.5, f1Y + H / 2, 10.0);

  // Wall between Bed 1 (NW) and Bed 2 (SW) at Z = 1.0
  eng.addBox(parent, 13.0, H, 0.4, MAT.wall, -15.0, f1Y + H / 2, 1.0);

  // ==================== BEDROOM 1: DUAL-POD 2-PERSON ROOM (Video 2: xLLmDv3H7s8) ====================
  const b1 = new THREE.Group();
  b1.position.set(-15.0, f1Y, -7.0); // Center of 13(EW) x 16(NS) room
  parent.add(b1);

  eng.addBox(b1, 12.6, 0.1, 15.6, MAT.oak, 0, 0.08, 0);
  eng.createHingedLeaf(b1, "f1_b1_door", "Room Door", 2.9, 7.2, 0.18, MAT.teak, 6.3, 3.6, 3.8, Math.PI * 0.48, "y", -1);

  // Raised Carpeted Platform Bed + 5 Hidden Wheeled Drawers underneath
  eng.addBox(b1, 5.8, 1.9, 13.4, MAT.oak, -3.4, 0.95, 0.0);
  // Brother Mattress (South half) & Sister Mattress (North half)
  eng.addBox(b1, 5.2, 0.65, 5.4, MAT.fabricNavy, -3.4, 2.25, 3.4);
  eng.addBox(b1, 5.2, 0.65, 5.4, MAT.fabricBlush, -3.4, 2.25, -3.4);

  // 5 Wheeled Drawers under Bed Platform (Slide out together)
  const drawersGrp = new THREE.Group();
  drawersGrp.position.set(-0.45, 0.95, 0.0);
  for (let i = 0; i < 5; i++) {
    const dz = -5.2 + i * 2.6;
    eng.addBox(drawersGrp, 0.2, 1.55, 2.35, MAT.whiteCab, 0, 0, dz);
    eng.addBox(drawersGrp, 2.4, 1.2, 2.1, MAT.oak, -1.25, -0.1, dz);
  }
  eng.createSlidingPart(b1, "f1_b1_drawers", "5 Bed Drawers", drawersGrp, new THREE.Vector3(2.4, 0, 0));

  // Central Tall Divider Cabinet with Pass-Through Board-Game Nook & Sliding Soundproof Glass
  eng.addBox(b1, 5.6, 3.6, 1.8, MAT.oak, -3.4, 6.8, 0.0); // Upper divider bookshelves
  eng.addBox(b1, 5.6, 1.2, 1.8, MAT.oak, -3.4, 2.5, 0.0); // Lower game table base
  // Checkered Board Game inside Nook
  eng.addBox(b1, 1.4, 0.08, 1.4, MAT.walnut, -3.4, 3.15, 0.0);
  // Sliding Frosted Soundproof Glass Partition
  const soundGlass = new THREE.Group();
  soundGlass.position.set(-3.4, 4.1, 0.0);
  eng.addBox(soundGlass, 5.4, 1.9, 0.14, MAT.frostedGlass, 0, 0, 0);
  eng.createSlidingPart(b1, "f1_b1_glass", "Soundproof Game Glass", soundGlass, new THREE.Vector3(0, 1.8, 0));

  // Gypsum Arch Canopy with Warm Motion-Sensor LED + Sliding Sheer Privacy Curtains
  eng.addBox(b1, 0.3, 1.2, 13.6, MAT.wallWarm, -0.5, 8.6, 0.0);
  eng.addBox(b1, 0.12, 0.12, 13.2, MAT.ledWarm, -0.65, 8.0, 0.0);
  const podCurt = new THREE.Group();
  podCurt.position.set(-0.55, 5.0, 0.0);
  eng.addBox(podCurt, 0.1, 6.2, 12.8, MAT.fabricCream, 0, 0, 0);
  eng.createSlidingPart(b1, "f1_b1_curtains", "Pod Privacy Curtains", podCurt, new THREE.Vector3(0, 0, -5.8));

  // Floor-to-Ceiling Woven Rattan Wardrobe + Overhead Book Cabinets (East Wall)
  eng.addBox(b1, 2.0, 9.5, 6.6, MAT.rattan, 5.1, 4.75, -1.8);
  eng.createHingedLeaf(b1, "f1_b1_wardrobe", "Rattan Wardrobe", 2.8, 9.0, 0.14, MAT.rattan, 4.05, 4.75, -4.9, -Math.PI * 0.45, "y", 1);
  eng.addBox(b1, 1.6, 6.2, 0.08, MAT.mirror, 5.1, 3.5, 1.56); // Full-length mirror

  // L-Shaped Integrated Dual Study Desk along North Window
  eng.addBox(b1, 7.6, 0.18, 2.2, MAT.oak, 0.8, 2.5, -6.5);
  eng.addBox(b1, 1.4, 1.8, 1.4, MAT.fabricGrey, -1.2, 1.1, -4.8); // Chair 1
  eng.addBox(b1, 1.4, 1.8, 1.4, MAT.fabricBlush, 2.4, 1.1, -4.8); // Chair 2

  // ==================== BEDROOM 2: MEZZANINE LOFT & SECRET BASE (Video 3: OIoU_EbVH8Q) ====================
  const b2 = new THREE.Group();
  b2.position.set(-15.0, f1Y, 8.0); // Center of 13(EW) x 14(NS) room
  parent.add(b2);

  eng.addBox(b2, 12.6, 0.1, 13.6, MAT.oak, 0, 0.08, 0);
  eng.createHingedLeaf(b2, "f1_b2_door", "Room Door", 2.9, 7.2, 0.18, MAT.teak, 6.3, 3.6, -4.6, -Math.PI * 0.48, "y", -1);

  // Metal-Pipe & Eco-Wood Mezzanine Platform (South half of room, Y = 5.8 ft)
  eng.addBox(b2, 12.2, 0.45, 7.6, MAT.oak, 0, 5.8, 2.8);
  eng.addBox(b2, 12.2, 1.2, 0.14, MAT.metalBlack, 0, 6.65, -0.95); // Upper safety railing
  // Upper Loft Bed + Padded Black Headboard + Olive Lounge Chair
  eng.addBox(b2, 5.6, 0.7, 6.4, MAT.fabricGrey, -3.0, 6.4, 2.8);
  eng.addBox(b2, 0.3, 2.8, 6.4, MAT.metalBlack, -5.9, 7.4, 2.8);
  eng.addBox(b2, 2.2, 1.6, 2.2, MAT.fabricSage, 3.2, 6.8, 3.6); // Corner lounge chair

  // Upper Wardrobe + Study Desk + Floor-to-Ceiling Exam Bookshelf (North Wall)
  eng.addBox(b2, 2.0, 9.5, 4.6, MAT.rattan, -5.1, 4.75, -4.1);
  eng.createHingedLeaf(b2, "f1_b2_wardrobe", "Loft Wardrobe", 2.1, 8.8, 0.14, MAT.rattan, -4.05, 4.75, -6.2, Math.PI * 0.45, "y", 1);
  eng.addBox(b2, 5.2, 0.18, 2.0, MAT.oak, -0.8, 2.5, -5.6); // Long Study Desk
  eng.addBox(b2, 2.4, 9.2, 1.4, MAT.oak, 3.4, 4.6, -5.9);   // Floor-to-ceiling Bookshelf

  // 4-Step Pull-Out Storage Staircase up to Mezzanine
  const stepGrp = new THREE.Group();
  stepGrp.position.set(4.5, 0, -1.8);
  for (let i = 0; i < 4; i++) {
    eng.addBox(stepGrp, 2.2, 1.35, 1.3, MAT.oak, 0, 0.68 + i * 1.35, i * 1.15);
  }
  eng.createSlidingPart(b2, "f1_b2_steps", "Step Storage Drawers", stepGrp, new THREE.Vector3(-1.4, 0, 0));

  // LOWER SECRET BASE (Under Mezzanine: Cinema Sofa, Pull-Down Screen, Mini-Fridge, Gaming Desk)
  eng.addBox(b2, 9.2, 5.6, 0.3, MAT.wallWarm, -1.5, 2.8, -0.95); // Secret Base front wall
  eng.createHingedLeaf(b2, "f1_b2_base_door", "Secret Base Door", 2.4, 5.2, 0.16, MAT.oak, 1.8, 2.6, -0.95, -Math.PI * 0.48, "y", 1);
  // Bouclé Cinema Sofa inside Secret Base
  eng.addBox(b2, 4.6, 1.4, 2.2, MAT.fabricCream, -3.2, 0.7, 4.6);
  // Pull-Down Cinema Screen (Interactive)
  const cineScreen = new THREE.Group();
  cineScreen.position.set(-3.2, 4.8, -0.6);
  eng.addBox(cineScreen, 4.4, 2.8, 0.08, MAT.screenOn, 0, -1.4, 0);
  eng.createSlidingPart(b2, "f1_b2_screen", "Cinema Screen", cineScreen, new THREE.Vector3(0, 2.4, 0));
  // Gaming Desk & Mini-Fridge inside Secret Base
  eng.addBox(b2, 2.0, 0.16, 3.8, MAT.metalBlack, 2.4, 2.4, 3.2);
  eng.addBox(b2, 1.6, 2.4, 1.6, MAT.metalBlack, -5.2, 1.2, 1.2);
  eng.createHingedLeaf(b2, "f1_b2_fridge", "Mini-Fridge", 1.5, 2.2, 0.12, MAT.metalBlack, -4.35, 1.2, 0.45, -Math.PI * 0.48, "y", 1);

  // ==================== 1ST FLOOR BATHROOM (Same 3-Zone Video 5 Design) ====================
  window.BuildStandardBathroom(parent, MAT, eng, {
    prefix: "f1_bath", x: -5.0, y: f1Y, z: -11.0, w: 6.4, d: 7.2, rotY: 0
  });
};
