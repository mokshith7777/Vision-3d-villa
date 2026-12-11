import * as THREE from 'three';
import {
  box,
  cushion,
  pillow,
  lathe,
  tube,
  sweep,
  buildFrame,
  mesh,
  place,
  mulberry32,
  BASEBOARD_PROFILE,
  createRugTexture,
  createArtTexture
} from '../room-kit.js';

export function buildGreatRoom({ travertineMat, woodMat, frameMat, warmGlowMat }) {
  const group = new THREE.Group();
  group.name = 'great-room-and-kitchen';

  const FLOOR_Y = 1.345;
  const rng = mulberry32(101);

  // Materials tuned for interior PBR contrast
  const linenMat = new THREE.MeshStandardMaterial({ color: '#e8e0d2', roughness: 0.92 });
  const oatMat = new THREE.MeshStandardMaterial({ color: '#d5c7b2', roughness: 0.9 });
  const terracottaFabMat = new THREE.MeshStandardMaterial({ color: '#b86847', roughness: 0.88 });
  const oliveFabMat = new THREE.MeshStandardMaterial({ color: '#6e7b5b', roughness: 0.9 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: '#8f5939', roughness: 0.55 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: '#593d28', roughness: 0.62 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#c8a15a', roughness: 0.28, metalness: 0.85 });
  const ceramicMat = new THREE.MeshStandardMaterial({ color: '#efe9de', roughness: 0.38 });
  const darkCeramicMat = new THREE.MeshStandardMaterial({ color: '#2b2b2b', roughness: 0.42 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#efeae0', roughness: 0.78, side: THREE.DoubleSide });
  const plasterMat = new THREE.MeshStandardMaterial({ color: '#ebe3d5', roughness: 0.88 });

  // 1. SWEPT BASEBOARDS ALONG NORTH & WEST INTERIOR WALLS
  const up = new THREE.Vector3(0, 1, 0);
  const northBase = mesh(
    sweep(BASEBOARD_PROFILE, [
      new THREE.Vector3(7.5, FLOOR_Y, -8.76),
      new THREE.Vector3(-5.26, FLOOR_Y, -8.76)
    ], up),
    trimMat,
    'north-baseboard'
  );
  group.add(northBase);

  const westBase = mesh(
    sweep(BASEBOARD_PROFILE, [
      new THREE.Vector3(-5.26, FLOOR_Y, -8.76),
      new THREE.Vector3(-5.26, FLOOR_Y, -0.9)
    ], up),
    trimMat,
    'west-baseboard'
  );
  group.add(westBase);

  // 2. LIVING LOUNGE — WOVEN RUG
  const rugMat = new THREE.MeshStandardMaterial({
    map: createRugTexture(['#e7ddd0', '#cbb79d', '#9c7858', '#d4c3ad']),
    roughness: 0.95
  });
  const livingRug = box([4.5, 0.018, 3.3], [-1.5, FLOOR_Y + 0.009, -4.65], rugMat);
  group.add(livingRug);

  // 3. L-SHAPED LINEN SECTIONAL SOFA (RoundedBoxGeometry cushions + pinched pillows)
  const sofa = new THREE.Group();
  sofa.name = 'linen-sectional';
  place(sofa, [-1.55, FLOOR_Y, -5.85]);

  // Walnut plinth base
  sofa.add(box([3.3, 0.14, 1.02], [0, 0.14, 0], walnutMat));
  sofa.add(box([1.1, 0.14, 1.05], [-1.1, 0.14, 1.0], walnutMat));
  // Recessed feet
  for (const [fx, fz] of [[-1.5, -0.4], [1.5, -0.4], [1.5, 0.4], [-1.5, 1.4], [-0.65, 1.4]]) {
    sofa.add(box([0.08, 0.08, 0.08], [fx, 0.04, fz], walnutMat));
  }

  // Back frame & armrests
  sofa.add(cushion([3.32, 0.52, 0.2], [0, 0.46, -0.42], 0.04, oatMat));
  sofa.add(cushion([0.2, 0.46, 1.02], [1.56, 0.42, 0], 0.04, oatMat));
  sofa.add(cushion([0.2, 0.46, 2.04], [-1.56, 0.42, 0.5], 0.04, oatMat));

  // 3 seat cushions with 6 mm gaps + chaise cushion
  for (let i = 0; i < 3; i++) {
    const cx = -0.97 + i * 0.97;
    const isChaise = i === 0;
    const depth = isChaise ? 1.88 : 0.88;
    const cz = isChaise ? 0.52 : 0.04;
    sofa.add(cushion([0.955, 0.18, depth], [cx, 0.3, cz], 0.055, linenMat));
  }

  // 3 tilted back cushions (~0.12 rad)
  for (let i = 0; i < 3; i++) {
    const cx = -0.97 + i * 0.97;
    const backCush = cushion([0.94, 0.44, 0.2], [cx, 0.56, -0.24], 0.06, linenMat);
    backCush.rotation.x = 0.12;
    sofa.add(backCush);
  }

  // Pinched throw pillows facing camera
  const pillowConfigs = [
    { size: [0.46, 0.44, 0.16], pos: [-1.18, 0.56, -0.05], ry: 0.38, mat: terracottaFabMat },
    { size: [0.42, 0.4, 0.15], pos: [-0.82, 0.54, -0.08], ry: 0.15, mat: oatMat },
    { size: [0.46, 0.44, 0.16], pos: [1.18, 0.56, -0.04], ry: -0.42, mat: oliveFabMat },
    { size: [0.4, 0.38, 0.14], pos: [0.84, 0.53, -0.09], ry: -0.18, mat: terracottaFabMat }
  ];
  for (const pc of pillowConfigs) {
    const p = pillow(pc.size, pc.mat);
    place(p, pc.pos, pc.ry);
    p.rotation.x = -0.26;
    sofa.add(p);
  }

  // Draped throw blanket over chaise corner
  const throwBlanket = cushion([0.78, 0.05, 0.95], [-1.05, 0.41, 0.82], 0.02, terracottaFabMat);
  throwBlanket.rotation.y = 0.06;
  sofa.add(throwBlanket);
  group.add(sofa);

  // 4. TRAVERTINE & WALNUT COFFEE TABLE + CERAMIC VASE + BOOKS
  const coffee = new THREE.Group();
  place(coffee, [-1.35, FLOOR_Y, -3.95]);
  coffee.add(cushion([1.55, 0.07, 0.88], [0, 0.39, 0], 0.025, travertineMat));
  coffee.add(box([0.1, 0.36, 0.72], [-0.52, 0.18, 0], walnutMat));
  coffee.add(box([0.1, 0.36, 0.72], [0.52, 0.18, 0], walnutMat));

  // Lathe ceramic vase
  const vase = lathe([
    [0.0, 0], [0.075, 0], [0.11, 0.08], [0.115, 0.18], [0.065, 0.28], [0.072, 0.32], [0.058, 0.32]
  ], ceramicMat);
  place(vase, [0.32, 0.425, -0.08]);
  coffee.add(vase);

  // Olive stems in vase
  for (let b = 0; b < 3; b++) {
    const stem = tube(
      [[0.32, 0.7, -0.08], [0.32 + (b - 1) * 0.08, 0.92, -0.08 + (b % 2) * 0.05]],
      0.008,
      oliveFabMat,
      10
    );
    coffee.add(stem);
  }

  // Stacked art books
  const bookColors = ['#d8cfc0', '#7e5a44', '#4e5d52'];
  for (let b = 0; b < 3; b++) {
    const bm = new THREE.MeshStandardMaterial({ color: bookColors[b], roughness: 0.75 });
    const bk = box([0.28 - b * 0.02, 0.032, 0.22 - b * 0.015], [-0.34, 0.44 + b * 0.033, 0.06], bm);
    bk.rotation.y = (rng() - 0.5) * 0.22;
    coffee.add(bk);
  }
  group.add(coffee);

  // 5. ACCENT LOUNGE CHAIR (bent brass/walnut frame + rounded cushions)
  const chair = new THREE.Group();
  place(chair, [0.85, FLOOR_Y, -3.75], -0.68);
  // Bent tubular frame legs
  chair.add(tube([[-0.36, 0.02, -0.35], [-0.36, 0.56, -0.35], [-0.36, 0.56, 0.32], [-0.36, 0.02, 0.32]], 0.02, walnutMat, 18));
  chair.add(tube([[0.36, 0.02, -0.35], [0.36, 0.56, -0.35], [0.36, 0.56, 0.32], [0.36, 0.02, 0.32]], 0.02, walnutMat, 18));
  chair.add(cushion([0.66, 0.14, 0.68], [0, 0.36, 0.02], 0.045, oatMat));
  const chairBack = cushion([0.64, 0.44, 0.14], [0, 0.62, -0.26], 0.045, oatMat);
  chairBack.rotation.x = 0.2;
  chair.add(chairBack);
  const chairPillow = pillow([0.38, 0.28, 0.12], terracottaFabMat);
  place(chairPillow, [0, 0.52, -0.14]);
  chairPillow.rotation.x = -0.25;
  chair.add(chairPillow);
  group.add(chair);

  // 6. WEST WALL CREDENZA, FRAMED COASTAL ARTWORK & TABLE LAMP
  const credenza = new THREE.Group();
  place(credenza, [-4.95, FLOOR_Y, -4.8], Math.PI / 2);
  credenza.add(box([2.3, 0.58, 0.48], [0, 0.43, 0], walnutMat));
  for (const lx of [-0.95, 0.95]) {
    credenza.add(box([0.06, 0.14, 0.38], [lx, 0.07, 0], brassMat));
  }
  // Fluted door fronts + brass pulls
  for (let d = 0; d < 4; d++) {
    const dx = -0.82 + d * 0.545;
    credenza.add(box([0.52, 0.52, 0.02], [dx, 0.43, 0.245], woodMat));
    credenza.add(box([0.02, 0.1, 0.025], [dx + (d % 2 === 0 ? 0.2 : -0.2), 0.46, 0.265], brassMat));
  }
  // Ceramic table lamp on credenza
  const lampBase = lathe([[0, 0], [0.09, 0], [0.13, 0.12], [0.08, 0.24], [0.03, 0.28]], darkCeramicMat);
  place(lampBase, [0.78, 0.72, 0]);
  credenza.add(lampBase);
  const lampShade = lathe([[0.18, 0], [0.14, 0.22]], warmGlowMat);
  place(lampShade, [0.78, 0.98, 0]);
  credenza.add(lampShade);
  group.add(credenza);

  // Framed coastal artwork above credenza
  const artMat = new THREE.MeshStandardMaterial({ map: createArtTexture(19), roughness: 0.78 });
  const wallArt = buildFrame(1.55, 1.12, walnutMat, artMat);
  place(wallArt, [-5.22, FLOOR_Y + 1.68, -4.8], Math.PI / 2);
  group.add(wallArt);

  // Arched brass floor lamp behind sectional
  const floorLamp = new THREE.Group();
  place(floorLamp, [-3.55, FLOOR_Y, -6.55]);
  floorLamp.add(lathe([[0, 0], [0.18, 0], [0.18, 0.06], [0.04, 0.08]], travertineMat));
  floorLamp.add(tube([[0, 0.06, 0], [0, 1.55, 0], [0.35, 2.02, 0.35], [0.68, 1.92, 0.65]], 0.018, brassMat, 24));
  const domeShade = lathe([[0.22, 0], [0.19, 0.11], [0.05, 0.16], [0, 0.16]], warmGlowMat);
  place(domeShade, [0.68, 1.76, 0.65]);
  floorLamp.add(domeShade);
  group.add(floorLamp);

  // 7. CHEF'S KITCHEN & WATERFALL ISLAND (East Ground Floor)
  const kitchen = new THREE.Group();
  kitchen.name = 'chefs-kitchen';

  // Back wall lower cabinetry (z = -8.42, x = 2.4..7.2)
  kitchen.add(box([4.8, 0.88, 0.66], [4.8, FLOOR_Y + 0.44, -8.42], walnutMat));
  kitchen.add(cushion([4.84, 0.05, 0.7], [4.8, FLOOR_Y + 0.905, -8.4], 0.015, travertineMat));
  // Travertine backsplash
  kitchen.add(box([4.8, 0.65, 0.03], [4.8, FLOOR_Y + 1.25, -8.74], travertineMat));
  // Induction cooktop & brass kettle
  kitchen.add(box([0.85, 0.015, 0.52], [4.8, FLOOR_Y + 0.935, -8.4], darkCeramicMat));
  const kettle = lathe([[0, 0], [0.095, 0], [0.09, 0.12], [0.05, 0.16], [0.02, 0.18]], brassMat);
  place(kettle, [4.65, FLOOR_Y + 0.94, -8.35]);
  kitchen.add(kettle);

  // Plastered range hood + floating oak shelves
  kitchen.add(box([1.15, 1.15, 0.54], [4.8, FLOOR_Y + 2.52, -8.46], plasterMat));
  for (const sx of [3.2, 6.4]) {
    kitchen.add(box([1.5, 0.045, 0.28], [sx, FLOOR_Y + 1.72, -8.61], woodMat));
    kitchen.add(box([1.5, 0.045, 0.28], [sx, FLOOR_Y + 2.16, -8.61], woodMat));
    // Seeded ceramic bowls & vessels
    for (let k = 0; k < 3; k++) {
      const bowl = lathe([[0, 0], [0.06, 0], [0.095, 0.07], [0.09, 0.08]], k % 2 === 0 ? ceramicMat : darkCeramicMat);
      place(bowl, [sx - 0.45 + k * 0.42, FLOOR_Y + 1.745, -8.6]);
      kitchen.add(bowl);
    }
  }

  // Sculptural Waterfall Travertine Island (x = 4.6, z = -5.65)
  const islandGroup = new THREE.Group();
  place(islandGroup, [4.6, FLOOR_Y, -5.65]);
  islandGroup.add(box([3.1, 0.88, 1.05], [0, 0.44, 0], walnutMat));
  islandGroup.add(cushion([3.26, 0.06, 1.18], [0, 0.91, 0], 0.02, travertineMat));
  // Waterfall stone ends
  islandGroup.add(box([0.06, 0.9, 1.16], [-1.6, 0.45, 0], travertineMat));
  islandGroup.add(box([0.06, 0.9, 1.16], [1.6, 0.45, 0], travertineMat));
  // Undermount sink & brass gooseneck faucet
  islandGroup.add(box([0.72, 0.02, 0.44], [-0.55, 0.935, 0.04], darkCeramicMat));
  islandGroup.add(tube([[-0.55, 0.94, -0.22], [-0.55, 1.24, -0.22], [-0.55, 1.29, -0.06], [-0.55, 1.17, -0.02]], 0.014, brassMat, 18));
  // Fruit bowl on island
  const fruitBowl = lathe([[0, 0], [0.09, 0], [0.19, 0.08], [0.21, 0.11]], ceramicMat);
  place(fruitBowl, [0.75, 0.94, 0.05]);
  islandGroup.add(fruitBowl);
  kitchen.add(islandGroup);

  // 3 Counter Barstools (tube steel/brass legs + leather cushion seats)
  for (let i = 0; i < 3; i++) {
    const stool = new THREE.Group();
    place(stool, [3.65 + i * 0.95, FLOOR_Y, -4.72], Math.PI);
    for (const [lx, lz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) {
      stool.add(tube([[lx, 0, lz], [lx * 0.85, 0.62, lz * 0.85]], 0.014, frameMat, 8));
    }
    stool.add(box([0.34, 0.02, 0.02], [0, 0.22, 0.16], brassMat));
    stool.add(cushion([0.4, 0.08, 0.38], [0, 0.65, 0], 0.03, leatherMat));
    const lowBack = cushion([0.38, 0.18, 0.07], [0, 0.78, -0.16], 0.025, leatherMat);
    lowBack.rotation.x = 0.14;
    stool.add(lowBack);
    kitchen.add(stool);
  }

  // Linear Brass & Alabaster Island Pendant
  const pendant = new THREE.Group();
  place(pendant, [4.6, 3.62, -5.65]);
  pendant.add(box([2.2, 0.035, 0.035], [0, 0, 0], brassMat));
  for (const rx of [-0.75, 0.75]) {
    pendant.add(box([0.016, 0.85, 0.016], [rx, 0.425, 0], brassMat));
  }
  for (const gx of [-0.75, 0, 0.75]) {
    const globe = mesh(new THREE.SphereGeometry(0.11, 20, 16), warmGlowMat, 'pendant-globe');
    globe.position.set(gx, -0.12, 0);
    pendant.add(globe);
  }
  kitchen.add(pendant);

  // 8. COASTAL DINING NOOK (near curved bay window, x = 2.75, z = -2.45)
  const dining = new THREE.Group();
  place(dining, [2.75, FLOOR_Y, -2.45]);
  const tablePedestal = lathe([
    [0, 0], [0.34, 0], [0.32, 0.06], [0.18, 0.35], [0.22, 0.71], [0.28, 0.72]
  ], travertineMat);
  dining.add(tablePedestal);
  const tableTop = mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.05, 36), travertineMat, 'dining-top');
  tableTop.position.y = 0.745;
  dining.add(tableTop);
  const centerVase = lathe([[0, 0], [0.06, 0], [0.09, 0.14], [0.04, 0.24]], ceramicMat);
  place(centerVase, [0, 0.77, 0]);
  dining.add(centerVase);

  // 4 dining chairs around the round table
  for (let c = 0; c < 4; c++) {
    const ang = (c * Math.PI) / 2 + Math.PI / 4;
    const dc = new THREE.Group();
    place(dc, [Math.cos(ang) * 1.08, 0, Math.sin(ang) * 1.08], -ang - Math.PI / 2);
    for (const [lx, lz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) {
      dc.add(tube([[lx, 0, lz], [lx * 0.9, 0.44, lz * 0.9]], 0.016, walnutMat, 8));
    }
    dc.add(cushion([0.44, 0.07, 0.44], [0, 0.46, 0], 0.025, linenMat));
    const back = cushion([0.44, 0.32, 0.07], [0, 0.66, -0.19], 0.025, walnutMat);
    back.rotation.x = 0.12;
    dc.add(back);
    dining.add(dc);
  }
  kitchen.add(dining);
  group.add(kitchen);

  return group;
}
