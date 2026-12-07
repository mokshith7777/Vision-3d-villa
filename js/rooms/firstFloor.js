/**
 * First Floor Villa Suites (Exact Identical Plan to Ground Floor + Preserved Video Interiors!)
 *   - NW Suite 1: Dual-Pod 2-Person Room (Video 2)
 *   - Center-West Bay (Z: -5..+5): Open Staircase Landing (NO inside bathrooms!)
 *   - SW Suite 2: Mezzanine Loft & Secret Cinema/Gaming Base (Video 3)
 */
window.BuildFirstFloor = function (parent, MAT, eng) {
  const f1Y = window.VILLA_CONFIG.F1_Y;
  const H = 12.5;

  // Identical Spine Wall & Central Staircase Bay Partitions
  eng.addBox(parent, 0.5, H, 13.0, MAT.wall, -12, f1Y + H / 2, -15.5);
  eng.addBox(parent, 0.5, H, 13.0, MAT.wall, -12, f1Y + H / 2, 15.5);
  eng.addBox(parent, 20, H, 0.5, MAT.wall, -22, f1Y + H / 2, -5);
  eng.addBox(parent, 20, H, 0.5, MAT.wall, -22, f1Y + H / 2, 5);

  // ==================== 1ST FL SUITE 1: DUAL-POD 2-PERSON ROOM (Video 2) ====================
  const b1 = new THREE.Group();
  b1.position.set(-22, f1Y, -13.5);
  parent.add(b1);

  eng.addBox(b1, 19.4, 0.12, 16.4, MAT.oak, 0, 0.09, 0);
  eng.createHingedLeaf(b1, "f1_b1_door", "Suite Door", 3.4, 8.0, 0.2, MAT.teak, 9.7, 4.0, 4.6, Math.PI * 0.48, "y", -1);

  // Raised Platform Bed + 5 Wheeled Drawers
  eng.addBox(b1, 7.6, 2.0, 14.2, MAT.oak, -5.8, 1.0, 0.0);
  eng.addBox(b1, 6.8, 0.72, 5.6, MAT.fabricNavy, -5.8, 2.38, 3.8);
  eng.addBox(b1, 6.8, 0.72, 5.6, MAT.fabricBlush, -5.8, 2.38, -3.8);

  const drawersGrp = new THREE.Group();
  drawersGrp.position.set(-1.95, 1.0, 0.0);
  for (let i = 0; i < 5; i++) {
    const dz = -5.4 + i * 2.7;
    eng.addBox(drawersGrp, 0.22, 1.65, 2.45, MAT.whiteCab, 0, 0, dz);
    eng.addBox(drawersGrp, 3.0, 1.3, 2.25, MAT.oak, -1.55, -0.1, dz);
  }
  eng.createSlidingPart(b1, "f1_b1_drawers", "5 Bed Drawers", drawersGrp, new THREE.Vector3(3.0, 0, 0));

  // Central Divider + Board-Game Nook + Soundproof Glass
  eng.addBox(b1, 7.4, 4.2, 2.0, MAT.oak, -5.8, 7.6, 0.0);
  eng.addBox(b1, 7.4, 1.3, 2.0, MAT.oak, -5.8, 2.65, 0.0);
  eng.addBox(b1, 1.6, 0.1, 1.6, MAT.walnut, -5.8, 3.35, 0.0);

  const soundGlass = new THREE.Group();
  soundGlass.position.set(-5.8, 4.4, 0.0);
  eng.addBox(soundGlass, 7.0, 2.2, 0.16, MAT.frostedGlass, 0, 0, 0);
  eng.createSlidingPart(b1, "f1_b1_glass", "Soundproof Game Glass", soundGlass, new THREE.Vector3(0, 2.1, 0));

  // Canopy Arch + Motion-Sensor Warm LED + Sliding Sheer Privacy Curtains
  eng.addBox(b1, 0.35, 1.4, 14.4, MAT.wallWarm, -1.9, 9.5, 0.0);
  eng.addBox(b1, 0.14, 0.14, 14.0, MAT.ledWarm, -2.08, 8.8, 0.0);
  const podCurt = new THREE.Group();
  podCurt.position.set(-1.98, 5.4, 0.0);
  eng.addBox(podCurt, 0.12, 6.8, 13.8, MAT.fabricCream, 0, 0, 0);
  eng.createSlidingPart(b1, "f1_b1_curtains", "Pod Privacy Curtains", podCurt, new THREE.Vector3(0, 0, -6.2));

  // Woven Rattan Wardrobe + Full-Length Mirror
  eng.addBox(b1, 2.4, 10.4, 7.6, MAT.rattan, 8.0, 5.2, -2.2);
  eng.createHingedLeaf(b1, "f1_b1_wardrobe", "Rattan Wardrobe", 3.2, 9.8, 0.16, MAT.rattan, 6.75, 5.2, -5.8, -Math.PI * 0.45, "y", 1);
  eng.addBox(b1, 2.0, 6.8, 0.08, MAT.mirror, 8.0, 3.8, 1.65);

  // L-Shaped Integrated Dual Study Desk
  eng.addBox(b1, 10.0, 0.2, 2.4, MAT.oak, 1.2, 2.6, -6.9);
  eng.addBox(b1, 1.6, 2.0, 1.6, MAT.fabricGrey, -1.6, 1.2, -5.0);
  eng.addBox(b1, 1.6, 2.0, 1.6, MAT.fabricBlush, 3.4, 1.2, -5.0);

  // ==================== 1ST FL SUITE 2: MEZZANINE LOFT & SECRET BASE (Video 3) ====================
  const b2 = new THREE.Group();
  b2.position.set(-22, f1Y, 13.5);
  parent.add(b2);

  eng.addBox(b2, 19.4, 0.12, 16.4, MAT.oak, 0, 0.09, 0);
  eng.createHingedLeaf(b2, "f1_b2_door", "Suite Door", 3.4, 8.0, 0.2, MAT.teak, 9.7, 4.0, -4.6, -Math.PI * 0.48, "y", -1);

  // Mezzanine Platform (Y = 6.4)
  eng.addBox(b2, 18.8, 0.5, 9.0, MAT.oak, 0, 6.4, 3.4);
  eng.addBox(b2, 18.8, 1.3, 0.16, MAT.metalBlack, 0, 7.3, -1.05);
  eng.addBox(b2, 7.6, 0.8, 7.4, MAT.fabricGrey, -4.8, 7.05, 3.4);
  eng.addBox(b2, 0.35, 3.2, 7.4, MAT.metalBlack, -8.8, 8.2, 3.4);
  eng.addBox(b2, 2.8, 1.8, 2.8, MAT.fabricSage, 4.8, 7.5, 4.0);

  // Floor-to-Ceiling Wardrobe + Long Study Desk + Exam Bookshelf
  eng.addBox(b2, 2.4, 10.4, 5.6, MAT.rattan, -8.0, 5.2, -5.0);
  eng.createHingedLeaf(b2, "f1_b2_wardrobe", "Loft Wardrobe", 2.6, 9.8, 0.16, MAT.rattan, -6.75, 5.2, -7.6, Math.PI * 0.45, "y", 1);
  eng.addBox(b2, 7.0, 0.2, 2.2, MAT.oak, -1.2, 2.6, -6.8);
  eng.addBox(b2, 3.0, 10.2, 1.6, MAT.oak, 5.2, 5.1, -7.2);

  // 4-Step Pull-Out Storage Staircase
  const stepGrp = new THREE.Group();
  stepGrp.position.set(6.8, 0, -2.4);
  for (let i = 0; i < 4; i++) {
    eng.addBox(stepGrp, 2.8, 1.5, 1.4, MAT.oak, 0, 0.75 + i * 1.5, i * 1.25);
  }
  eng.createSlidingPart(b2, "f1_b2_steps", "Step Storage Drawers", stepGrp, new THREE.Vector3(-1.8, 0, 0));

  // LOWER SECRET BASE (Cinema Sofa, Pull-Down Screen, Mini-Fridge, Gaming Desk)
  eng.addBox(b2, 14.0, 6.2, 0.35, MAT.wallWarm, -2.4, 3.1, -1.05);
  eng.createHingedLeaf(b2, "f1_b2_base_door", "Secret Base Door", 2.8, 5.8, 0.18, MAT.oak, 2.4, 2.9, -1.05, -Math.PI * 0.48, "y", 1);
  eng.addBox(b2, 6.2, 1.6, 2.6, MAT.fabricCream, -4.6, 0.8, 5.6);

  const cineScreen = new THREE.Group();
  cineScreen.position.set(-4.6, 5.4, -0.65);
  eng.addBox(cineScreen, 6.0, 3.4, 0.1, MAT.screenOn, 0, -1.7, 0);
  eng.createSlidingPart(b2, "f1_b2_screen", "Cinema Screen", cineScreen, new THREE.Vector3(0, 3.0, 0));

  eng.addBox(b2, 2.4, 0.18, 4.6, MAT.metalBlack, 3.6, 2.5, 3.6);
  eng.addBox(b2, 1.8, 2.6, 1.8, MAT.metalBlack, -8.2, 1.3, 1.4);
  eng.createHingedLeaf(b2, "f1_b2_fridge", "Mini-Fridge", 1.7, 2.4, 0.12, MAT.metalBlack, -7.25, 1.3, 0.55, -Math.PI * 0.48, "y", 1);
};
