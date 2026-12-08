import * as THREE from 'three';

function makeTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  rx = 1,
  ry = 1
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = 4;
  return tex;
}

export interface VillaMaterialSet {
  wallPlaster: THREE.MeshStandardMaterial;
  wallWarm: THREE.MeshStandardMaterial;
  wallAccent: THREE.MeshStandardMaterial;
  ceiling: THREE.MeshStandardMaterial;
  oak: THREE.MeshStandardMaterial;
  walnut: THREE.MeshStandardMaterial;
  teak: THREE.MeshStandardMaterial;
  rattan: THREE.MeshStandardMaterial;
  marble: THREE.MeshStandardMaterial;
  travertine: THREE.MeshStandardMaterial;
  bathTile: THREE.MeshStandardMaterial;
  whiteLacquer: THREE.MeshStandardMaterial;
  metalBlack: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  fabricCream: THREE.MeshStandardMaterial;
  fabricTaupe: THREE.MeshStandardMaterial;
  fabricNavy: THREE.MeshStandardMaterial;
  fabricBlush: THREE.MeshStandardMaterial;
  fabricSage: THREE.MeshStandardMaterial;
  poolMosaic: THREE.MeshStandardMaterial;
  poolWater: THREE.MeshStandardMaterial;
  poolWaterTex: THREE.CanvasTexture;
  grass: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  frostedGlass: THREE.MeshStandardMaterial;
  mirror: THREE.MeshStandardMaterial;
  ledWarm: THREE.MeshStandardMaterial;
  ledPool: THREE.MeshStandardMaterial;
  screenOn: THREE.MeshStandardMaterial;
  screenOff: THREE.MeshStandardMaterial;
  hotspotRing: THREE.MeshBasicMaterial;
}

export function createVillaMaterials(): VillaMaterialSet {
  const plasterTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f5f0e8';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3600; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#dfd7c8' : '#ffffff';
      ctx.globalAlpha = 0.06;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    ctx.globalAlpha = 1;
  }, 6, 6);

  const woodGrain = (base: string, dark: string, light: string, rx: number, ry: number) =>
    makeTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 340; i++) {
        ctx.strokeStyle = i % 3 === 0 ? light : dark;
        ctx.globalAlpha = 0.14 + Math.random() * 0.16;
        ctx.lineWidth = 1.2 + Math.random() * 2.4;
        const y = Math.random() * h;
        const wave = (Math.random() - 0.5) * 16;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.33, y + wave, w * 0.66, y - wave, w, y);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = '#241409';
      ctx.lineWidth = 2;
      for (let py = 0; py < h; py += 85) {
        ctx.beginPath();
        ctx.moveTo(0, py);
        ctx.lineTo(w, py);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }, rx, ry);

  const marbleVeins = (base: string, vein: string, rep: number) =>
    makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 28; i++) {
        ctx.strokeStyle = vein;
        ctx.globalAlpha = 0.1 + Math.random() * 0.14;
        ctx.lineWidth = 0.8 + Math.random() * 2.4;
        ctx.beginPath();
        let x = Math.random() * w;
        let y = 0;
        ctx.moveTo(x, y);
        for (let s = 0; s < 6; s++) {
          x += (Math.random() - 0.5) * 56;
          y += h / 6;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = '#8b8274';
      ctx.strokeRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }, rep, rep);

  const poolMosaicTex = makeTex(256, 256, (ctx, w, h) => {
    const colors = ['#0e7490', '#0891b2', '#06b6d4', '#22d3ee', '#0284c7', '#14b8a6'];
    ctx.fillStyle = '#e0f4fa';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      for (let x = 0; x < w; x += 16) {
        ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
        ctx.fillRect(x + 1.5, y + 1.5, 13, 13);
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(x + 2, y + 2, 8, 3);
      }
    }
  }, 10, 6);

  const poolWaterTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#14a5c7';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 48; i++) {
      ctx.strokeStyle = 'rgba(224, 252, 255, 0.44)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 10 + Math.random() * 24, 0, Math.PI * 2);
      ctx.stroke();
    }
  }, 4, 3);

  const grassTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#4e783e';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#3f6631' : '#618f4e';
      ctx.globalAlpha = 0.36;
      ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
    ctx.globalAlpha = 1;
  }, 36, 36);

  const rattanTex = makeTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#d5b683';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#8e6937';
    ctx.lineWidth = 2;
    for (let i = 0; i < w; i += 10) {
      ctx.globalAlpha = 0.5;
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, 4, 4);

  const oakMap = woodGrain('#c99a65', '#734821', '#e2bc8e', 3, 3);
  const walnutMap = woodGrain('#5c3c25', '#271409', '#7b5337', 2, 2);
  const teakMap = woodGrain('#9c6233', '#4c2a10', '#ba7e4b', 3, 3);

  return {
    wallPlaster: new THREE.MeshStandardMaterial({ map: plasterTex, bumpMap: plasterTex, bumpScale: 0.015, roughness: 0.88, metalness: 0.01 }),
    wallWarm: new THREE.MeshStandardMaterial({ color: 0xebe3d6, map: plasterTex, bumpMap: plasterTex, bumpScale: 0.015, roughness: 0.86, metalness: 0.01 }),
    wallAccent: new THREE.MeshStandardMaterial({ color: 0xcfd5cc, map: plasterTex, roughness: 0.84, metalness: 0.02 }),
    ceiling: new THREE.MeshStandardMaterial({ color: 0xfaf8f5, roughness: 0.92, metalness: 0.0 }),
    oak: new THREE.MeshStandardMaterial({ map: oakMap, bumpMap: oakMap, bumpScale: 0.025, roughness: 0.50, metalness: 0.04 }),
    walnut: new THREE.MeshStandardMaterial({ map: walnutMap, bumpMap: walnutMap, bumpScale: 0.025, roughness: 0.44, metalness: 0.06 }),
    teak: new THREE.MeshStandardMaterial({ map: teakMap, bumpMap: teakMap, bumpScale: 0.028, roughness: 0.44, metalness: 0.05 }),
    rattan: new THREE.MeshStandardMaterial({ map: rattanTex, bumpMap: rattanTex, bumpScale: 0.02, roughness: 0.76, metalness: 0.02 }),
    marble: new THREE.MeshStandardMaterial({ map: marbleVeins('#f4f1eb', '#bdb6aa', 6), roughness: 0.16, metalness: 0.06, envMapIntensity: 0.95 }),
    travertine: new THREE.MeshStandardMaterial({ map: marbleVeins('#e6dccb', '#c4b69f', 8), roughness: 0.60, metalness: 0.02 }),
    bathTile: new THREE.MeshStandardMaterial({ map: marbleVeins('#e6e0d5', '#bbb2a4', 4), roughness: 0.14, metalness: 0.06, envMapIntensity: 0.95 }),
    whiteLacquer: new THREE.MeshStandardMaterial({ color: 0xf5f3ef, roughness: 0.34, metalness: 0.04 }),
    metalBlack: new THREE.MeshStandardMaterial({ color: 0x1d2229, roughness: 0.30, metalness: 0.84 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xcba34c, roughness: 0.24, metalness: 0.88, envMapIntensity: 1.25 }),
    fabricCream: new THREE.MeshStandardMaterial({ color: 0xeee8dd, roughness: 0.92, metalness: 0.0 }),
    fabricTaupe: new THREE.MeshStandardMaterial({ color: 0xd6cdc0, roughness: 0.90, metalness: 0.0 }),
    fabricNavy: new THREE.MeshStandardMaterial({ color: 0x26374d, roughness: 0.88, metalness: 0.0 }),
    fabricBlush: new THREE.MeshStandardMaterial({ color: 0xdcb4b0, roughness: 0.88, metalness: 0.0 }),
    fabricSage: new THREE.MeshStandardMaterial({ color: 0x6b7c68, roughness: 0.90, metalness: 0.0 }),
    poolMosaic: new THREE.MeshStandardMaterial({ map: poolMosaicTex, roughness: 0.16, metalness: 0.08 }),
    poolWater: new THREE.MeshStandardMaterial({ color: 0x38d6f5, map: poolWaterTex, roughness: 0.06, metalness: 0.15, transparent: true, opacity: 0.68, envMapIntensity: 1.35 }),
    poolWaterTex,
    grass: new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.96, metalness: 0.0 }),
    glass: new THREE.MeshStandardMaterial({ color: 0xd9f0ff, roughness: 0.05, metalness: 0.16, transparent: true, opacity: 0.26, envMapIntensity: 1.4 }),
    frostedGlass: new THREE.MeshStandardMaterial({ color: 0xe6eef2, roughness: 0.36, metalness: 0.05, transparent: true, opacity: 0.56 }),
    mirror: new THREE.MeshStandardMaterial({ color: 0xe8f1f7, roughness: 0.03, metalness: 0.97, envMapIntensity: 1.55 }),
    ledWarm: new THREE.MeshStandardMaterial({ color: 0xfff3d6, emissive: 0xffd584, emissiveIntensity: 1.4, roughness: 0.2 }),
    ledPool: new THREE.MeshStandardMaterial({ color: 0xa5f3fc, emissive: 0x22d3ee, emissiveIntensity: 1.65, roughness: 0.15 }),
    screenOn: new THREE.MeshStandardMaterial({ color: 0x16324f, emissive: 0x38bdf8, emissiveIntensity: 0.9, roughness: 0.18 }),
    screenOff: new THREE.MeshStandardMaterial({ color: 0x10141a, roughness: 0.18, metalness: 0.2 }),
    hotspotRing: new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
  };
}
