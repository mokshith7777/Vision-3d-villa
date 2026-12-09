import * as THREE from 'three';
import {
  createLimestoneTextures,
  createTravertineTextures,
  createStuccoTextures,
  createTerracottaTextures,
  createWoodTexture,
  createWaterNormalTexture
} from './textures.js';

export function buildVilla(scene) {
  const villa = new THREE.Group();

  const stoneTex = createLimestoneTextures(3.5, 2);
  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex.map,
    bumpMap: stoneTex.bumpMap,
    bumpScale: 0.08,
    roughness: 0.9
  });

  const travTex = createTravertineTextures(7, 7);
  const travertineMat = new THREE.MeshStandardMaterial({
    map: travTex.map,
    bumpMap: travTex.bumpMap,
    bumpScale: 0.03,
    roughness: 0.62
  });

  const stuccoTex = createStuccoTextures(3, 2);
  const stuccoMat = new THREE.MeshStandardMaterial({
    map: stuccoTex.map,
    bumpMap: stuccoTex.bumpMap,
    bumpScale: 0.025,
    roughness: 0.85
  });

  const roofTex = createTerracottaTextures(6, 4);
  const roofMat = new THREE.MeshStandardMaterial({
    map: roofTex.map,
    bumpMap: roofTex.bumpMap,
    bumpScale: 0.09,
    roughness: 0.78
  });

  const woodMat = new THREE.MeshStandardMaterial({
    map: createWoodTexture(2, 2),
    roughness: 0.82
  });

  const frameMat = new THREE.MeshStandardMaterial({
    color: '#343638',
    roughness: 0.45,
    metalness: 0.55
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#d9eef5',
    transparent: true,
    opacity: 0.32,
    roughness: 0.06,
    metalness: 0.1,
    reflectivity: 0.95
  });

  const warmGlowMat = new THREE.MeshStandardMaterial({
    color: '#ffdfae',
    emissive: '#ffb866',
    emissiveIntensity: 1.6
  });

  // 1. TERRACED TRAVERTINE DECKS & FOREGROUND ENTRY STAIRS
  const lowerEntryPad = new THREE.Mesh(new THREE.BoxGeometry(10, 0.8, 6), travertineMat);
  lowerEntryPad.position.set(1.5, -0.4, 9.8);
  lowerEntryPad.receiveShadow = true;
  villa.add(lowerEntryPad);

  const mainDeck = new THREE.Mesh(new THREE.BoxGeometry(24, 1.4, 16), travertineMat);
  mainDeck.position.set(2.5, 0.5, 0.2);
  mainDeck.receiveShadow = true;
  villa.add(mainDeck);

  for (let i = 0; i < 5; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 0.65), travertineMat);
    step.position.set(4.1, 0.12 + i * 0.24, 8.1 - i * 0.55);
    step.castShadow = true;
    step.receiveShadow = true;
    villa.add(step);

    const stepLight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.04), warmGlowMat);
    stepLight.position.set(2.72, 0.22 + i * 0.24, 8.1 - i * 0.55);
    villa.add(stepLight);
  }

  const planterWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.55, 2.4), stoneMat);
  planterWall.position.set(1.6, 0.78, 5.2);
  planterWall.castShadow = true;
  planterWall.receiveShadow = true;
  villa.add(planterWall);

  const rightRetain = new THREE.Mesh(
    new THREE.CylinderGeometry(4.6, 4.8, 1.2, 24, 1, false, 0, Math.PI * 0.6),
    stoneMat
  );
  rightRetain.position.set(8.8, 0.45, 7.6);
  rightRetain.rotation.y = Math.PI * 0.9;
  rightRetain.receiveShadow = true;
  villa.add(rightRetain);

  // 2. CURVED INFINITY POOL & SPILLOVER CATCH BASIN
  const poolRadius = 4.65;
  const poolCenter = new THREE.Vector3(-4.2, 1.0, 4.6);

  const infinityWall = new THREE.Mesh(
    new THREE.CylinderGeometry(poolRadius, poolRadius + 0.15, 1.9, 42, 1, true),
    stuccoMat
  );
  infinityWall.position.set(poolCenter.x, 0.28, poolCenter.z);
  infinityWall.castShadow = true;
  infinityWall.receiveShadow = true;
  villa.add(infinityWall);

  const troughWall = new THREE.Mesh(
    new THREE.CylinderGeometry(poolRadius + 0.65, poolRadius + 0.72, 1.25, 42, 1, true),
    stuccoMat
  );
  troughWall.position.set(poolCenter.x, -0.08, poolCenter.z);
  villa.add(troughWall);

  const poolFloor = new THREE.Mesh(
    new THREE.CylinderGeometry(poolRadius - 0.12, poolRadius - 0.12, 0.15, 36),
    new THREE.MeshStandardMaterial({ color: '#1b6d7c', roughness: 0.4 })
  );
  poolFloor.position.set(poolCenter.x, 0.45, poolCenter.z);
  villa.add(poolFloor);

  const waterNormal = createWaterNormalTexture();
  const poolWaterMat = new THREE.MeshPhysicalMaterial({
    color: '#34a7b8',
    roughness: 0.08,
    metalness: 0.15,
    transmission: 0.55,
    transparent: true,
    opacity: 0.88,
    bumpMap: waterNormal,
    bumpScale: 0.04
  });
  const poolWater = new THREE.Mesh(
    new THREE.CylinderGeometry(poolRadius - 0.08, poolRadius - 0.08, 0.06, 42),
    poolWaterMat
  );
  poolWater.position.set(poolCenter.x, 1.18, poolCenter.z);
  villa.add(poolWater);

  const waterfallMat = new THREE.MeshPhysicalMaterial({
    color: '#9ce6ef',
    transparent: true,
    opacity: 0.35,
    roughness: 0.12,
    bumpMap: waterNormal,
    bumpScale: 0.03
  });
  const waterfall = new THREE.Mesh(
    new THREE.CylinderGeometry(poolRadius + 0.04, poolRadius + 0.04, 1.0, 36, 1, true, Math.PI * 0.6, Math.PI * 1.1),
    waterfallMat
  );
  waterfall.position.set(poolCenter.x, 0.68, poolCenter.z);
  villa.add(waterfall);

  for (let i = 0; i < 2; i++) {
    const lounger = createSunLounger(woodMat);
    lounger.position.set(-0.3 + i * 1.25, 1.2, 3.05);
    lounger.rotation.y = -0.35;
    villa.add(lounger);
  }

  // 3. GROUND FLOOR — DRY-STACK LIMESTONE & CURVED BAY
  const gfFloor = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.25, 8.6), travertineMat);
  gfFloor.position.set(2.6, 1.22, -4.8);
  gfFloor.receiveShadow = true;
  villa.add(gfFloor);

  const gfBack = new THREE.Mesh(new THREE.BoxGeometry(16.4, 3.3, 0.45), stuccoMat);
  gfBack.position.set(2.6, 2.95, -9.0);
  gfBack.castShadow = true;
  gfBack.receiveShadow = true;
  villa.add(gfBack);

  const gfLeft = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.3, 8.6), stoneMat);
  gfLeft.position.set(-5.5, 2.95, -4.8);
  gfLeft.castShadow = true;
  villa.add(gfLeft);

  const gfRight = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.3, 8.6), stoneMat);
  gfRight.position.set(10.7, 2.95, -4.8);
  gfRight.castShadow = true;
  villa.add(gfRight);

  const frontPierLeft = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.3, 0.55), stoneMat);
  frontPierLeft.position.set(-4.2, 2.95, -0.6);
  frontPierLeft.castShadow = true;
  villa.add(frontPierLeft);

  const curvedBay = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.2, 3.3, 24, 1, true, -Math.PI * 0.22, Math.PI * 0.44),
    stoneMat
  );
  curvedBay.position.set(3.2, 2.95, -3.1);
  curvedBay.castShadow = true;
  villa.add(curvedBay);

  const frontPierRight = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.3, 0.55), stoneMat);
  frontPierRight.position.set(6.8, 2.95, -0.6);
  frontPierRight.castShadow = true;
  villa.add(frontPierRight);

  addGlassFrame(villa, -1.2, 2.85, -0.6, 3.2, 2.9, frameMat, glassMat, true);
  addGlassFrame(villa, 4.4, 2.85, -0.5, 2.2, 2.9, frameMat, glassMat, true);

  const midSlab = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.36, 9.4), stuccoMat);
  midSlab.position.set(2.6, 4.65, -4.8);
  midSlab.castShadow = true;
  midSlab.receiveShadow = true;
  villa.add(midSlab);

  // 4. TIMBER PERGOLAS & OUTDOOR LOUNGES
  const leftPergola = createPergola(5.6, 3.4, stuccoMat, woodMat);
  leftPergola.position.set(-3.4, 1.2, 1.3);
  villa.add(leftPergola);

  const rightPergola = createPergola(4.8, 3.6, stuccoMat, woodMat);
  rightPergola.position.set(8.6, 1.2, 1.8);
  villa.add(rightPergola);

  const outdoorSofa = createSofa('#d8cbb8', woodMat);
  outdoorSofa.position.set(9.1, 1.2, 2.0);
  outdoorSofa.rotation.y = -Math.PI * 0.5;
  villa.add(outdoorSofa);

  const leftSofa = createSofa('#cfc2ae', woodMat);
  leftSofa.position.set(-3.8, 1.2, 1.2);
  leftSofa.scale.set(0.75, 0.95, 0.85);
  villa.add(leftSofa);

  // 5. FURNISHED GREAT ROOM & FLOATING STAIRCASE
  const indoorSofa = createSofa('#e6dfd3', woodMat);
  indoorSofa.position.set(-1.2, 1.35, -5.2);
  villa.add(indoorSofa);

  const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.42, 0.9), woodMat);
  coffeeTable.position.set(-1.2, 1.56, -3.5);
  coffeeTable.castShadow = true;
  villa.add(coffeeTable);

  const island = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 1.1), travertineMat);
  island.position.set(4.5, 1.82, -5.8);
  island.castShadow = true;
  villa.add(island);

  for (let s = 0; s < 14; s++) {
    const tread = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.36), woodMat);
    tread.position.set(8.6, 1.5 + s * 0.24, -2.5 - s * 0.34);
    tread.castShadow = true;
    villa.add(tread);
  }

  // 6. UPPER FLOOR — WHITEWASHED STUCCO MASTER SUITE & ROOF
  const upBack = new THREE.Mesh(new THREE.BoxGeometry(12.2, 3.1, 0.4), stuccoMat);
  upBack.position.set(3.8, 6.35, -8.8);
  upBack.castShadow = true;
  villa.add(upBack);

  const upRight = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.1, 6.8), stuccoMat);
  upRight.position.set(9.7, 6.35, -5.4);
  upRight.castShadow = true;
  villa.add(upRight);

  const upLeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.1, 6.8), stuccoMat);
  upLeftWall.position.set(-2.1, 6.35, -5.4);
  upLeftWall.castShadow = true;
  villa.add(upLeftWall);

  const upFrontLeft = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.1, 0.4), stuccoMat);
  upFrontLeft.position.set(0.0, 6.35, -2.1);
  villa.add(upFrontLeft);

  addGlassFrame(villa, 5.4, 6.35, -2.1, 4.6, 2.25, frameMat, glassMat, false);

  const upperLoggia = createPergola(4.2, 3.2, stuccoMat, woodMat);
  upperLoggia.position.set(-3.6, 4.82, -3.8);
  villa.add(upperLoggia);

  const bedBase = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.55, 2.5), woodMat);
  bedBase.position.set(4.8, 5.1, -5.6);
  villa.add(bedBase);
  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.35, 2.35),
    new THREE.MeshStandardMaterial({ color: '#f3efe8', roughness: 0.9 })
  );
  mattress.position.set(4.8, 5.52, -5.6);
  villa.add(mattress);

  const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(8.6, 2.0, 4), roofMat);
  mainRoof.position.set(3.8, 8.85, -5.4);
  mainRoof.rotation.y = Math.PI / 4;
  mainRoof.scale.set(1.15, 1, 0.82);
  mainRoof.castShadow = true;
  villa.add(mainRoof);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.1, 0.85), stuccoMat);
  chimney.position.set(9.1, 9.0, -7.2);
  chimney.castShadow = true;
  villa.add(chimney);

  const warmLights = [
    [-1.2, 3.8, -4.6, 4.5, 14],
    [4.4, 3.8, -4.8, 4.0, 14],
    [4.8, 7.2, -5.2, 4.5, 12],
    [8.8, 3.2, 1.8, 3.0, 10],
    [-3.6, 3.2, 1.2, 2.8, 10]
  ];
  for (const [x, y, z, intensity, dist] of warmLights) {
    const pt = new THREE.PointLight('#ffbd73', intensity, dist, 1.6);
    pt.position.set(x, y, z);
    villa.add(pt);
  }

  scene.add(villa);
  return { villa, poolWater, waterfall, waterNormal };
}

function createPergola(width, depth, colMat, woodMat) {
  const g = new THREE.Group();
  const h = 3.1;
  const cols = [
    [-width / 2, depth / 2],
    [width / 2, depth / 2]
  ];
  for (const [cx, cz] of cols) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, h, 0.42), colMat);
    pillar.position.set(cx, h / 2, cz);
    pillar.castShadow = true;
    g.add(pillar);
  }
  const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(width + 0.6, 0.24, 0.26), woodMat);
  frontBeam.position.set(0, h + 0.1, depth / 2);
  frontBeam.castShadow = true;
  g.add(frontBeam);

  const slats = 11;
  for (let i = 0; i < slats; i++) {
    const x = -width / 2 + (i / (slats - 1)) * width;
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, depth + 0.5), woodMat);
    slat.position.set(x, h + 0.28, 0);
    slat.castShadow = true;
    g.add(slat);
  }
  return g;
}

function addGlassFrame(parent, x, y, z, w, h, frameMat, glassMat, openSlide) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, 0.12), frameMat);
  top.position.y = h / 2;
  g.add(top);

  const left = new THREE.Mesh(new THREE.BoxGeometry(0.1, h, 0.12), frameMat);
  left.position.x = -w / 2;
  g.add(left);

  const right = new THREE.Mesh(new THREE.BoxGeometry(0.1, h, 0.12), frameMat);
  right.position.x = w / 2;
  g.add(right);

  if (openSlide) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.48, h - 0.1), glassMat);
    pane.position.x = -w * 0.24;
    g.add(pane);
  } else {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, h - 0.12), glassMat);
    g.add(pane);
  }
  parent.add(g);
}

function createSunLounger(woodMat) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.22, 1.95), woodMat);
  base.position.y = 0.22;
  base.castShadow = true;
  g.add(base);

  const cushionMat = new THREE.MeshStandardMaterial({ color: '#e5dac7', roughness: 0.9 });
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.1, 1.3), cushionMat);
  pad.position.set(0, 0.36, 0.28);
  g.add(pad);

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.1, 0.68), cushionMat);
  back.position.set(0, 0.56, -0.58);
  back.rotation.x = 0.52;
  g.add(back);
  return g;
}

function createSofa(fabricColor, woodMat) {
  const g = new THREE.Group();
  const fab = new THREE.MeshStandardMaterial({ color: fabricColor, roughness: 0.92 });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.28, 1.05), woodMat);
  frame.position.y = 0.22;
  frame.castShadow = true;
  g.add(frame);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.24, 0.96), fab);
  seat.position.y = 0.48;
  g.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.55, 0.22), fab);
  back.position.set(0, 0.78, -0.4);
  g.add(back);
  return g;
}
