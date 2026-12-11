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
  PANEL_PROFILE,
  BASEBOARD_PROFILE,
  createRugTexture,
  createArtTexture
} from '../room-kit.js';

export function buildMasterSuite({ stoneMat, travertineMat, woodMat, glassMat, warmGlowMat }) {
  const group = new THREE.Group();
  group.name = 'master-suite-and-spa-bath';
  const FLOOR_Y = 4.83;
  const boucleMat = new THREE.MeshStandardMaterial({ color: '#ece5d9', roughness: 0.94 });
  const linenMat = new THREE.MeshStandardMaterial({ color: '#f3eee5', roughness: 0.92 });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: '#b6694a', roughness: 0.88 });
  const sageMat = new THREE.MeshStandardMaterial({ color: '#7a8870', roughness: 0.9 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: '#583c27', roughness: 0.62 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#c8a15a', roughness: 0.28, metalness: 0.85 });
  const ceramicMat = new THREE.MeshStandardMaterial({ color: '#f4f0e8', roughness: 0.28 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#efeae0', roughness: 0.78, side: THREE.DoubleSide });
  const mirrorMat = new THREE.MeshPhysicalMaterial({ color: '#d8e0e5', metalness: 0.92, roughness: 0.08, reflectivity: 1.0 });

  // 1. SWEPT BASEBOARDS & PICTURE-FRAME WALL MOLDING PANELS
  const up = new THREE.Vector3(0, 1, 0);
  const northBase = mesh(sweep(BASEBOARD_PROFILE, [
    new THREE.Vector3(5.5, FLOOR_Y, -8.58), new THREE.Vector3(-1.88, FLOOR_Y, -8.58)
  ], up), trimMat, 'master-north-baseboard');
  group.add(northBase);
  const westBase = mesh(sweep(BASEBOARD_PROFILE, [
    new THREE.Vector3(-1.88, FLOOR_Y, -8.58), new THREE.Vector3(-1.88, FLOOR_Y, -2.35)
  ], up), trimMat, 'master-west-baseboard');
  group.add(westBase);

  // Picture-frame paneling on headboard wall (z = -8.58, normal = +Z)
  const wallNormalZ = new THREE.Vector3(0, 0, 1);
  for (const [x0, x1] of [[-1.3, 0.35], [0.55, 3.45], [3.65, 5.1]]) {
    const panelPath = [
      new THREE.Vector3(x0, FLOOR_Y + 0.28, -8.58), new THREE.Vector3(x1, FLOOR_Y + 0.28, -8.58),
      new THREE.Vector3(x1, FLOOR_Y + 2.65, -8.58), new THREE.Vector3(x0, FLOOR_Y + 2.65, -8.58)
    ];
    group.add(mesh(sweep(PANEL_PROFILE, panelPath, wallNormalZ, { closed: true }), trimMat, 'headboard-panel'));
  }

  // 2. MASTER BEDROOM AREA RUG
  const rugMat = new THREE.MeshStandardMaterial({ map: createRugTexture(['#eae2d6', '#d1c1ab', '#a5896a', '#dfd2bf']), roughness: 0.96 });
  group.add(box([3.9, 0.018, 3.4], [2.0, FLOOR_Y + 0.009, -6.3], rugMat));

  // 3. KING PLATFORM BED (x = 2.0, z = -7.05)
  const bed = new THREE.Group(); bed.name = 'king-platform-bed'; place(bed, [2.0, FLOOR_Y, -7.05]);
  bed.add(box([2.36, 0.14, 2.38], [0, 0.2, 0], walnutMat));
  bed.add(box([2.0, 0.13, 2.05], [0, 0.065, 0.02], walnutMat));
  bed.add(cushion([2.58, 1.18, 0.16], [0, 0.72, -1.24], 0.04, boucleMat));
  bed.add(cushion([2.12, 0.28, 2.18], [0, 0.4, 0], 0.05, linenMat));
  bed.add(cushion([2.18, 0.16, 1.48], [0, 0.5, 0.36], 0.055, linenMat));
  bed.add(cushion([2.22, 0.06, 0.54], [0, 0.59, 0.82], 0.025, terracottaMat));
  // 4 pinched pillows (2 sleeping + 2 accent)
  for (const px of [-0.52, 0.52]) {
    const pBack = pillow([0.78, 0.5, 0.18], linenMat); place(pBack, [px, 0.72, -0.92], 0); pBack.rotation.x = -0.28; bed.add(pBack);
    const pFront = pillow([0.54, 0.42, 0.15], px < 0 ? terracottaMat : sageMat);
    place(pFront, [px * 0.85, 0.68, -0.73], px < 0 ? 0.18 : -0.18); pFront.rotation.x = -0.34; bed.add(pFront);
  }
  group.add(bed);

  // 4. FLOATING WALNUT NIGHTSTANDS & ALABASTER BEDSIDE LAMPS
  for (const nx of [0.35, 3.65]) {
    const ns = new THREE.Group(); place(ns, [nx, FLOOR_Y, -8.12]);
    ns.add(box([0.62, 0.24, 0.44], [0, 0.44, 0], walnutMat));
    ns.add(box([0.58, 0.02, 0.025], [0, 0.44, 0.225], brassMat));
    const base = lathe([[0, 0], [0.065, 0], [0.075, 0.09], [0.035, 0.2]], ceramicMat); place(base, [0, 0.56, 0]); ns.add(base);
    const shade = lathe([[0.15, 0], [0.11, 0.19]], warmGlowMat); place(shade, [0, 0.74, 0]); ns.add(shade);
    group.add(ns);
  }

  // 5. END-OF-BED BOUCLÉ BENCH
  const bench = new THREE.Group(); place(bench, [2.0, FLOOR_Y, -5.18]);
  for (const [bx, bz] of [[-0.68, -0.16], [0.68, -0.16], [-0.68, 0.16], [0.68, 0.16]]) bench.add(box([0.06, 0.36, 0.06], [bx, 0.18, bz], walnutMat));
  bench.add(cushion([1.56, 0.14, 0.46], [0, 0.42, 0], 0.045, boucleMat)); group.add(bench);

  // 6. READING CORNER & LEANING FLOOR MIRROR (West side)
  const reading = new THREE.Group(); place(reading, [-1.05, FLOOR_Y, -4.1], 0.55);
  for (const [lx, lz] of [[-0.32, -0.32], [0.32, -0.32], [-0.32, 0.32], [0.32, 0.32]]) reading.add(tube([[lx, 0, lz], [lx * 0.9, 0.36, lz * 0.9]], 0.018, walnutMat, 8));
  reading.add(cushion([0.68, 0.14, 0.68], [0, 0.38, 0], 0.05, boucleMat));
  const rBack = cushion([0.66, 0.44, 0.15], [0, 0.64, -0.25], 0.05, boucleMat); rBack.rotation.x = 0.18; reading.add(rBack);
  const rPillow = pillow([0.38, 0.3, 0.12], sageMat); place(rPillow, [0, 0.54, -0.12]); rPillow.rotation.x = -0.25; reading.add(rPillow); group.add(reading);
  const sideTable = lathe([[0, 0], [0.19, 0], [0.16, 0.24], [0.22, 0.5], [0.22, 0.52]], travertineMat); place(sideTable, [-1.45, FLOOR_Y, -5.1]); group.add(sideTable);
  const floorMirror = buildFrame(0.86, 1.82, brassMat, mirrorMat); place(floorMirror, [-1.84, FLOOR_Y + 0.96, -6.2], Math.PI / 2); group.add(floorMirror);
  const suiteArt = buildFrame(1.2, 0.85, walnutMat, new THREE.MeshStandardMaterial({ map: createArtTexture(31), roughness: 0.78 }));
  place(suiteArt, [2.0, FLOOR_Y + 1.85, -8.56], 0); group.add(suiteArt);

  // 7. EN-SUITE SPA BATH ALCOVE (East Upper Floor, x = 5.65..9.45)
  const spa = new THREE.Group(); spa.name = 'ensuite-spa-bath';
  spa.add(box([0.22, 3.05, 3.45], [5.65, FLOOR_Y + 1.525, -6.85], stoneMat));
  spa.add(box([0.04, 2.55, 1.15], [5.65, FLOOR_Y + 1.28, -4.55], glassMat));

  // Freestanding Sculptural Soaking Tub (x = 7.6, z = -4.2)
  const tub = new THREE.Group(); place(tub, [7.6, FLOOR_Y, -4.2], -0.22);
  const tubShell = lathe([[0, 0], [0.52, 0], [0.64, 0.12], [0.7, 0.36], [0.72, 0.58], [0.66, 0.58], [0.6, 0.16], [0, 0.12]], ceramicMat, 36);
  tubShell.scale.set(1.38, 1, 0.76); tub.add(tubShell);
  tub.add(tube([[-0.98, 0, -0.38], [-0.98, 0.86, -0.38], [-0.82, 0.92, -0.26], [-0.74, 0.8, -0.2]], 0.018, brassMat, 20));
  tub.add(box([0.24, 0.03, 0.96], [0.1, 0.59, 0], walnutMat));
  tub.add(lathe([[0, 0], [0.035, 0], [0.035, 0.08]], warmGlowMat)); spa.add(tub);

  // Floating Double Travertine Vanity (x = 7.45, z = -8.18)
  const vanity = new THREE.Group(); place(vanity, [7.45, FLOOR_Y, -8.18]);
  vanity.add(box([2.35, 0.44, 0.56], [0, 0.58, 0], walnutMat));
  vanity.add(cushion([2.4, 0.055, 0.6], [0, 0.83, 0], 0.015, travertineMat));
  for (const sx of [-0.62, 0.62]) {
    const basin = lathe([[0, 0], [0.14, 0], [0.22, 0.12], [0.2, 0.12], [0.12, 0.03], [0, 0.03]], ceramicMat);
    place(basin, [sx, 0.855, 0.03]); vanity.add(basin);
    vanity.add(tube([[sx, 0.86, -0.2], [sx, 1.08, -0.2], [sx, 1.11, -0.07], [sx, 1.03, -0.05]], 0.012, brassMat, 14));
    const vMirror = buildFrame(0.68, 0.98, brassMat, mirrorMat); place(vMirror, [sx, 1.68, -0.38], 0); vanity.add(vMirror);
  }
  spa.add(vanity);

  // Walk-in Rain Shower corner (x = 9.0, z = -6.2)
  spa.add(box([0.03, 2.35, 1.5], [8.35, FLOOR_Y + 1.18, -6.1], glassMat));
  spa.add(tube([[9.45, FLOOR_Y + 2.25, -6.1], [8.95, FLOOR_Y + 2.25, -6.1], [8.95, FLOOR_Y + 2.15, -6.1]], 0.016, brassMat, 12));
  const rainHead = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 24), brassMat, 'rain-shower-head');
  rainHead.position.set(8.95, FLOOR_Y + 2.14, -6.1); spa.add(rainHead);
  group.add(spa);
  return group;
}