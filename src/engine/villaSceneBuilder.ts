import * as THREE from 'three';
import { VillaMaterialSet } from './pbrMaterials';
import { VILLA_MEASUREMENTS, DOOR_HOTSPOTS } from '../data/villaSchema';

export interface InteractiveEntry {
  key: string;
  label: string;
  isOpen: boolean;
  onToggle?: (isOpen: boolean) => void;
  onAnimate?: (isOpen: boolean, dt: number) => void;
}

export interface BuiltVillaScene {
  houseGroup: THREE.Group;
  groundGroup: THREE.Group;
  firstFloorGroup: THREE.Group;
  roofGroup: THREE.Group;
  outdoorGroup: THREE.Group;
  hotspotGroup: THREE.Group;
  interactives: Record<string, InteractiveEntry>;
  raycastTargets: THREE.Object3D[];
}

export function buildCompleteVillaScene(scene: THREE.Scene, mat: VillaMaterialSet): BuiltVillaScene {
  const { PLINTH_Y, F1_Y, ROOF_Y } = VILLA_MEASUREMENTS;
  const houseGroup = new THREE.Group();
  const groundGroup = new THREE.Group();
  const firstFloorGroup = new THREE.Group();
  const roofGroup = new THREE.Group();
  const outdoorGroup = new THREE.Group();
  const hotspotGroup = new THREE.Group();

  houseGroup.add(groundGroup, firstFloorGroup, roofGroup, outdoorGroup, hotspotGroup);
  scene.add(houseGroup);

  const interactives: Record<string, InteractiveEntry> = {};
  const raycastTargets: THREE.Object3D[] = [];

  function addBox(
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    cast = true
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function registerInteractive(
    key: string,
    label: string,
    targets: THREE.Object3D[],
    onToggle?: (isOpen: boolean) => void,
    onAnimate?: (isOpen: boolean, dt: number) => void
  ) {
    interactives[key] = { key, label, isOpen: false, onToggle, onAnimate };
    for (const t of targets) {
      t.userData.interactiveKey = key;
      t.userData.interactiveLabel = label;
      raycastTargets.push(t);
    }
  }

  // ==================== 1. LANDSCAPING, COMPOUND & FOLIAGE ====================
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), mat.grass);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  addBox(scene, 28, 0.04, 29, mat.travertine, 1.2, 0.02, 4.2, false);
  addBox(scene, 26, 0.04, 5.5, mat.travertine, 26, 0.02, 0, false);

  // Compound Wall + Entry Pillar Lights
  addBox(scene, 30, 1.6, 0.22, mat.wallWarm, 0.9, 0.8, -10.4);
  addBox(scene, 30, 1.6, 0.22, mat.wallWarm, 0.9, 0.8, 18.8);
  addBox(scene, 0.22, 1.6, 29.2, mat.wallWarm, -14.0, 0.8, 4.2);
  addBox(scene, 0.22, 1.6, 7.4, mat.wallWarm, 15.8, 0.8, -6.7);
  addBox(scene, 0.22, 1.6, 15.8, mat.wallWarm, 15.8, 0.8, 10.9);
  [-3.0, 3.0].forEach((pz) => {
    addBox(scene, 0.5, 2.1, 0.5, mat.travertine, 15.8, 1.05, pz);
    addBox(scene, 0.28, 0.16, 0.28, mat.ledWarm, 15.8, 2.18, pz, false);
  });

  // Layered Realistic Trees
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4d3624, roughness: 0.9 });
  const leafDark = new THREE.MeshStandardMaterial({ color: 0x2f5726, roughness: 0.82 });
  const leafLight = new THREE.MeshStandardMaterial({ color: 0x457338, roughness: 0.80 });
  const treeSpots = [
    [-12.4, -8.8], [-12.4, 17.0], [13.8, -8.8], [13.8, 17.0],
    [-16.5, -2.0], [-16.5, 8.0], [18.5, -7.5], [18.5, 7.5],
    [-6.0, -12.5], [4.0, -12.5], [-6.0, 21.0], [6.0, 21.0]
  ];
  treeSpots.forEach(([tx, tz], idx) => {
    const sc = 0.9 + (idx % 3) * 0.2;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * sc, 0.22 * sc, 2.6 * sc, 7), trunkMat);
    trunk.position.set(tx, 1.3 * sc, tz);
    trunk.castShadow = true;
    scene.add(trunk);

    const c1 = new THREE.Mesh(new THREE.SphereGeometry(1.35 * sc, 10, 8), leafDark);
    c1.position.set(tx, 3.1 * sc, tz);
    c1.scale.set(1.15, 0.82, 1.15);
    c1.castShadow = true;
    scene.add(c1);

    const c2 = new THREE.Mesh(new THREE.SphereGeometry(1.0 * sc, 10, 8), leafLight);
    c2.position.set(tx + 0.45 * sc, 3.7 * sc, tz - 0.3 * sc);
    c2.castShadow = true;
    scene.add(c2);
  });

  // ==================== 2. TWO-STORY VILLA ARCHITECTURE ====================
  const wallH = F1_Y - PLINTH_Y;
  const gMidY = PLINTH_Y + wallH / 2;
  const f1MidY = F1_Y + wallH / 2;

  // Ground Plinth & Marble Floor
  addBox(groundGroup, 19.6, PLINTH_Y, 13.4, mat.travertine, 0, PLINTH_Y / 2, 0);
  addBox(groundGroup, 19.4, 0.04, 13.2, mat.marble, 0, PLINTH_Y + 0.02, 0, false);

  for (let i = 0; i < 3; i++) {
    addBox(groundGroup, 0.52, 0.14, 4.2, mat.marble, 10.05 + i * 0.44, PLINTH_Y - 0.08 - i * 0.15, 0);
    addBox(groundGroup, 3.6, 0.14, 0.52, mat.travertine, 2.4, PLINTH_Y - 0.08 - i * 0.15, 6.95 + i * 0.44);
  }

  // Ground Walls
  addBox(groundGroup, 19.6, wallH, 0.2, mat.wallPlaster, 0, gMidY, -6.7);
  addBox(groundGroup, 0.2, wallH, 13.4, mat.wallPlaster, -9.8, gMidY, 0);
  addBox(groundGroup, 10.4, wallH, 0.2, mat.wallPlaster, -4.6, gMidY, 6.7);
  addBox(groundGroup, 5.6, wallH, 0.2, mat.wallPlaster, 7.0, gMidY, 6.7);
  addBox(groundGroup, 3.6, 0.9, 0.2, mat.wallPlaster, 2.4, PLINTH_Y + wallH - 0.45, 6.7);
  addBox(groundGroup, 0.2, wallH, 4.9, mat.wallPlaster, 9.8, gMidY, -4.25);
  addBox(groundGroup, 0.2, wallH, 4.9, mat.wallPlaster, 9.8, gMidY, 4.25);
  addBox(groundGroup, 0.2, 0.9, 3.6, mat.wallPlaster, 9.8, PLINTH_Y + wallH - 0.45, 0);

  // Ground Suite Partitions
  addBox(groundGroup, 0.16, wallH, 3.9, mat.wallPlaster, -3.6, gMidY, -4.75);
  addBox(groundGroup, 0.16, wallH, 3.9, mat.wallPlaster, -3.6, gMidY, 4.75);
  addBox(groundGroup, 6.2, wallH, 0.16, mat.wallPlaster, -6.7, gMidY, -1.5);
  addBox(groundGroup, 6.2, wallH, 0.16, mat.wallPlaster, -6.7, gMidY, 1.5);

  // First Floor Slab + Stairwell Cutout
  addBox(firstFloorGroup, 13.9, 0.18, 13.4, mat.marble, 2.85, F1_Y - 0.09, 0);
  addBox(firstFloorGroup, 5.7, 0.18, 6.7, mat.marble, -6.95, F1_Y - 0.09, -3.35);
  addBox(firstFloorGroup, 5.7, 0.18, 5.25, mat.marble, -6.95, F1_Y - 0.09, 4.075);
  addBox(firstFloorGroup, 1.3, 0.18, 1.45, mat.marble, -9.15, F1_Y - 0.09, 0.725);

  // Open-Riser Teak Floating Staircase
  for (let i = 0; i < 18; i++) {
    const frac = (i + 1) / 18;
    const sx = -8.3 + (-4.15 - -8.3) * frac;
    const sy = PLINTH_Y + (F1_Y - PLINTH_Y) * frac - 0.04;
    addBox(groundGroup, 0.28, 0.07, 1.32, mat.teak, sx, sy, 0.72);
    addBox(groundGroup, 0.04, 0.02, 1.2, mat.ledWarm, sx - 0.1, sy - 0.04, 0.72, false);
  }
  addBox(firstFloorGroup, 4.4, 1.05, 0.04, mat.glass, -6.3, F1_Y + 0.52, 0.0, false);
  addBox(firstFloorGroup, 4.4, 0.05, 0.06, mat.metalBlack, -6.3, F1_Y + 1.06, 0.0);
  addBox(firstFloorGroup, 0.04, 1.05, 1.45, mat.glass, -8.5, F1_Y + 0.52, 0.725, false);

  // First Floor Walls & East Terrace
  addBox(firstFloorGroup, 19.6, wallH, 0.2, mat.wallPlaster, 0, f1MidY, -6.7);
  addBox(firstFloorGroup, 19.6, wallH, 0.2, mat.wallPlaster, 0, f1MidY, 6.7);
  addBox(firstFloorGroup, 0.2, wallH, 5.6, mat.wallPlaster, -9.8, f1MidY, -3.9);
  addBox(firstFloorGroup, 0.2, wallH, 5.6, mat.wallPlaster, -9.8, f1MidY, 3.9);
  addBox(groundGroup, 0.18, 6.2, 2.2, mat.glass, -9.8, PLINTH_Y + 3.5, 0, false);

  addBox(firstFloorGroup, 0.16, wallH, 3.9, mat.wallPlaster, -3.6, f1MidY, -4.75);
  addBox(firstFloorGroup, 0.16, wallH, 3.9, mat.wallPlaster, -3.6, f1MidY, 4.75);
  addBox(firstFloorGroup, 6.2, wallH, 0.16, mat.wallPlaster, -6.7, f1MidY, -1.5);
  addBox(firstFloorGroup, 6.2, wallH, 0.16, mat.wallPlaster, -6.7, f1MidY, 1.5);

  addBox(firstFloorGroup, 2.2, 0.16, 13.4, mat.teak, 10.9, F1_Y - 0.08, 0);
  addBox(firstFloorGroup, 0.05, 1.05, 13.4, mat.glass, 11.95, F1_Y + 0.52, 0, false);
  addBox(firstFloorGroup, 0.07, 0.05, 13.4, mat.metalBlack, 11.95, F1_Y + 1.06, 0);
  addBox(firstFloorGroup, 0.16, wallH, 4.0, mat.wallPlaster, 9.8, f1MidY, -4.7);
  addBox(firstFloorGroup, 0.16, wallH, 4.0, mat.wallPlaster, 9.8, f1MidY, 4.7);
  addBox(firstFloorGroup, 0.16, 0.85, 5.4, mat.wallPlaster, 9.8, F1_Y + wallH - 0.42, 0);

  // Roof Slab
  addBox(roofGroup, 20.8, 0.25, 14.4, mat.ceiling, 0.3, ROOF_Y + 0.12, 0);
  addBox(roofGroup, 20.8, 0.72, 0.16, mat.wallWarm, 0.3, ROOF_Y + 0.48, -7.12);
  addBox(roofGroup, 20.8, 0.72, 0.16, mat.wallWarm, 0.3, ROOF_Y + 0.48, 7.12);

  // ==================== 3. DETAILED MULTI-PART INTERIOR FURNITURE ====================
  // Ground Hall: L-Sectional Sofa + Coffee Table + Walnut OLED Media Wall
  addBox(groundGroup, 3.2, 0.42, 1.05, mat.fabricCream, 5.6, PLINTH_Y + 0.25, 3.6);
  addBox(groundGroup, 3.2, 0.52, 0.24, mat.fabricCream, 5.6, PLINTH_Y + 0.62, 4.02);
  addBox(groundGroup, 1.05, 0.42, 2.2, mat.fabricCream, 6.68, PLINTH_Y + 0.25, 2.1);
  addBox(groundGroup, 1.45, 0.36, 0.92, mat.travertine, 4.8, PLINTH_Y + 0.22, 1.9);
  addBox(groundGroup, 3.2, 0.55, 0.52, mat.walnut, 3.5, PLINTH_Y + 0.32, -6.15);
  const tvScreen = addBox(groundGroup, 2.1, 1.18, 0.08, mat.screenOn, 3.5, PLINTH_Y + 1.55, -6.42, false);
  registerInteractive('gh_tv', '85" OLED Smart TV', [tvScreen], (isOpen) => {
    tvScreen.material = isOpen ? mat.screenOff : mat.screenOn;
  });

  // Ground Suite 1: Oak Flooring + Loft Bed + Sliding Dev Cave + Window Bench
  addBox(groundGroup, 5.9, 0.03, 4.9, mat.oak, -6.7, PLINTH_Y + 0.03, -4.1, false);
  addBox(groundGroup, 2.2, 0.18, 2.7, mat.oak, -8.4, PLINTH_Y + 2.1, -3.2);
  addBox(groundGroup, 2.0, 0.24, 2.5, mat.fabricCream, -8.4, PLINTH_Y + 2.31, -3.2);
  addBox(groundGroup, 2.2, 0.42, 0.06, mat.metalBlack, -8.4, PLINTH_Y + 2.42, -4.52);
  const caveDoor = addBox(groundGroup, 0.1, 2.0, 2.6, mat.oak, -7.25, PLINTH_Y + 1.02, -3.2);
  const caveBaseZ = caveDoor.position.z;
  registerInteractive('g_b1_cave_doors', 'Dev Cave Sliding Doors', [caveDoor], undefined, (isOpen, dt) => {
    const targetZ = caveBaseZ + (isOpen ? -1.7 : 0);
    caveDoor.position.z += (targetZ - caveDoor.position.z) * Math.min(1, dt * 8);
  });
  addBox(groundGroup, 3.1, 0.52, 0.72, mat.whiteLacquer, -6.6, PLINTH_Y + 0.28, -6.1);
  addBox(groundGroup, 3.0, 0.12, 0.68, mat.fabricSage, -6.6, PLINTH_Y + 0.6, -6.1);

  // Ground Master Suite 2: 90cm Walk-In Closet Bed + Rolling Drawers + L-Wardrobe + Vanity
  addBox(groundGroup, 5.9, 0.03, 4.9, mat.oak, -6.7, PLINTH_Y + 0.03, 4.1, false);
  addBox(groundGroup, 2.6, 0.9, 2.3, mat.oak, -8.0, PLINTH_Y + 0.47, 3.4);
  addBox(groundGroup, 2.4, 0.26, 2.1, mat.fabricCream, -8.0, PLINTH_Y + 1.05, 3.4);
  const rollingDrawer = addBox(groundGroup, 2.2, 0.72, 0.14, mat.walnut, -8.0, PLINTH_Y + 0.44, 4.58);
  const rollBaseZ = rollingDrawer.position.z;
  registerInteractive('g_b2_closet_drawers', 'Rolling Walk-In Closet Drawers', [rollingDrawer], undefined, (isOpen, dt) => {
    const tgt = rollBaseZ + (isOpen ? 0.95 : 0);
    rollingDrawer.position.z += (tgt - rollingDrawer.position.z) * Math.min(1, dt * 8);
  });
  const mWardrobe = addBox(groundGroup, 0.7, 3.05, 3.0, mat.whiteLacquer, -4.3, PLINTH_Y + 1.54, 4.7);
  registerInteractive('g_b2_wardrobe', 'L-Shaped Bronze Wardrobe', [mWardrobe]);
  addBox(groundGroup, 2.2, 0.1, 0.68, mat.oak, -5.6, PLINTH_Y + 0.78, 6.1);
  addBox(groundGroup, 0.9, 1.0, 0.05, mat.mirror, -5.0, PLINTH_Y + 1.45, 6.48, false);

  // 1st Floor Hall: Terrace Lounge + 8-Seater Marble Dining Table & Chairs
  addBox(firstFloorGroup, 2.2, 0.42, 3.0, mat.fabricTaupe, 6.4, F1_Y + 0.24, -1.8);
  addBox(firstFloorGroup, 2.6, 0.1, 1.15, mat.marble, 1.8, F1_Y + 0.74, -4.6);
  addBox(firstFloorGroup, 0.14, 0.72, 0.85, mat.walnut, 0.8, F1_Y + 0.36, -4.6);
  addBox(firstFloorGroup, 0.14, 0.72, 0.85, mat.walnut, 2.8, F1_Y + 0.36, -4.6);

  // 1st Floor Suite 1: Dual-Pod Platform Bed + 5 Drawers + Rattan Wardrobe
  addBox(firstFloorGroup, 5.9, 0.03, 4.9, mat.oak, -6.7, F1_Y + 0.03, -4.1, false);
  addBox(firstFloorGroup, 2.3, 0.62, 4.3, mat.oak, -8.4, F1_Y + 0.33, -4.1);
  addBox(firstFloorGroup, 2.0, 0.22, 1.75, mat.fabricNavy, -8.4, F1_Y + 0.75, -2.95);
  addBox(firstFloorGroup, 2.0, 0.22, 1.75, mat.fabricBlush, -8.4, F1_Y + 0.75, -5.25);
  const f1Drawers = addBox(firstFloorGroup, 0.14, 0.5, 4.0, mat.whiteLacquer, -7.22, F1_Y + 0.32, -4.1);
  const dBaseX = f1Drawers.position.x;
  registerInteractive('f1_b1_drawers', '5 Wheeled Bed Drawers', [f1Drawers], undefined, (isOpen, dt) => {
    const tgt = dBaseX + (isOpen ? 0.78 : 0);
    f1Drawers.position.x += (tgt - f1Drawers.position.x) * Math.min(1, dt * 8);
  });
  const rattanWard = addBox(firstFloorGroup, 0.7, 3.1, 2.3, mat.rattan, -4.3, F1_Y + 1.56, -4.7);
  registerInteractive('f1_b1_wardrobe', 'Woven Rattan Wardrobe', [rattanWard]);

  // 1st Floor Suite 2: Mezzanine Loft + Secret Cinema Screen
  addBox(firstFloorGroup, 5.9, 0.03, 4.9, mat.oak, -6.7, F1_Y + 0.03, 4.1, false);
  addBox(firstFloorGroup, 5.6, 0.16, 2.6, mat.oak, -6.7, F1_Y + 1.95, 5.1);
  addBox(firstFloorGroup, 2.2, 0.24, 2.2, mat.fabricCream, -8.1, F1_Y + 2.15, 5.1);
  const cineScreen = addBox(firstFloorGroup, 1.8, 1.02, 0.05, mat.screenOn, -7.6, F1_Y + 1.25, 3.9, false);
  const cBaseY = cineScreen.position.y;
  registerInteractive('f1_b2_screen', 'Secret Base Cinema Screen', [cineScreen], undefined, (isOpen, dt) => {
    const tgt = cBaseY + (isOpen ? 0.85 : 0);
    cineScreen.position.y += (tgt - cineScreen.position.y) * Math.min(1, dt * 8);
  });

  // ==================== 4. OUTDOOR SWIMMING POOL & DRESSING / BATH PAVILION ====================
  const deckY = 0.13;
  addBox(outdoorGroup, 20.4, deckY, 8.8, mat.travertine, 0.15, deckY / 2, 12.3, false);
  addBox(outdoorGroup, 11.4, 0.03, 2.6, mat.teak, 4.4, deckY + 0.015, 15.2, false);

  addBox(outdoorGroup, 8.5, 0.05, 4.25, mat.poolMosaic, 3.65, 0.04, 11.6, false);
  addBox(outdoorGroup, 9.2, 0.08, 0.36, mat.travertine, 3.65, deckY + 0.04, 9.35);
  addBox(outdoorGroup, 9.2, 0.08, 0.36, mat.travertine, 3.65, deckY + 0.04, 13.85);
  addBox(outdoorGroup, 0.36, 0.08, 4.25, mat.travertine, -0.78, deckY + 0.04, 11.6);
  addBox(outdoorGroup, 0.36, 0.08, 4.25, mat.travertine, 8.08, deckY + 0.04, 11.6);

  const waterSurface = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 4.15), mat.poolWater);
  waterSurface.rotation.x = -Math.PI / 2;
  waterSurface.position.set(3.65, deckY - 0.01, 11.6);
  outdoorGroup.add(waterSurface);

  const poolLeds: THREE.Mesh[] = [];
  [-2.2, 0, 2.2].forEach((dx) => {
    poolLeds.push(addBox(outdoorGroup, 0.48, 0.06, 0.04, mat.ledPool, 3.65 + dx, 0.08, 9.52, false));
  });
  registerInteractive('pool_lights', 'Underwater Pool LEDs', poolLeds, (isOpen) => {
    poolLeds.forEach((l) => { l.visible = !isOpen; });
  });

  // Sun Loungers + Cantilever Umbrella
  [1.0, 3.7, 6.4].forEach((lx) => {
    addBox(outdoorGroup, 0.78, 0.12, 1.85, mat.teak, lx, deckY + 0.16, 15.2);
    addBox(outdoorGroup, 0.70, 0.08, 1.35, mat.fabricCream, lx, deckY + 0.25, 14.95);
  });
  addBox(outdoorGroup, 0.08, 2.5, 0.08, mat.metalBlack, 8.4, deckY + 1.25, 15.2);
  addBox(outdoorGroup, 2.8, 0.08, 2.8, mat.fabricCream, 7.2, deckY + 2.48, 15.2);

  // Pergola Dressing Lounge & Twin 3-Zone Bathhouse
  for (let pz = 8.8; pz <= 15.5; pz += 0.45) {
    addBox(outdoorGroup, 3.2, 0.08, 0.11, mat.teak, -4.2, deckY + 3.2, pz);
  }
  addBox(outdoorGroup, 3.2, 2.9, 0.14, mat.wallAccent, -4.2, deckY + 1.45, 8.7);
  addBox(outdoorGroup, 1.1, 2.1, 0.04, mat.mirror, -4.2, deckY + 1.35, 15.6, false);
  addBox(outdoorGroup, 0.72, 0.45, 2.15, mat.walnut, -4.2, deckY + 0.22, 12.2);
  addBox(outdoorGroup, 0.68, 0.12, 2.08, mat.fabricCream, -4.2, deckY + 0.5, 12.2);
  const bathBlock = addBox(outdoorGroup, 3.2, 3.1, 7.0, mat.bathTile, -7.8, deckY + 1.55, 12.2);
  registerInteractive('out_bath1_shower', '3-Zone Bathhouse Rain Shower', [bathBlock]);

  // ==================== 5. DOORWANDER-STYLE IN-WORLD 3D FLOOR HOTSPOTS ====================
  for (const spot of DOOR_HOTSPOTS) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.32, 24), mat.hotspotRing);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(spot.position[0], spot.position[1], spot.position[2]);
    ring.userData.doorTargetRoomId = spot.targetRoomId;
    ring.userData.doorLabel = spot.label;
    hotspotGroup.add(ring);
    raycastTargets.push(ring);
  }

  return {
    houseGroup,
    groundGroup,
    firstFloorGroup,
    roofGroup,
    outdoorGroup,
    hotspotGroup,
    interactives,
    raycastTargets
  };
}
