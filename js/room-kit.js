import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function mesh(geometry, material, name) {
  const m = new THREE.Mesh(geometry, material);
  m.castShadow = true; m.receiveShadow = true;
  if (name) m.name = name;
  return m;
}
export function place(obj, pos, rotY = 0) {
  obj.position.set(pos[0], pos[1], pos[2]); obj.rotation.y = rotY; return obj;
}
export function boxUV(geometry, scale = 1) {
  const pos = geometry.getAttribute('position'), nor = geometry.getAttribute('normal');
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)), nz = Math.abs(nor.getZ(i));
    let u, v;
    if (nx >= ny && nx >= nz) [u, v] = [z, y];
    else if (ny >= nx && ny >= nz) [u, v] = [x, z];
    else [u, v] = [x, y];
    uv[i * 2] = u * scale; uv[i * 2 + 1] = v * scale;
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geometry;
}
export function box(size, center, material, uvScale = 1) {
  const g = new THREE.BoxGeometry(size[0], size[1], size[2]); boxUV(g, uvScale);
  return place(mesh(g, material), center);
}
/** Soft upholstered block using RoundedBoxGeometry + meter-scale UVs */
export function cushion(size, center, radius, material, segments = 4) {
  const r = Math.min(radius, size[0] / 2 - 0.002, size[1] / 2 - 0.002, size[2] / 2 - 0.002);
  const g = new RoundedBoxGeometry(size[0], size[1], size[2], segments, Math.max(0.002, r));
  boxUV(g); return place(mesh(g, material), center);
}
/** Ellipsoid-to-square pinched pillow: size = [w, h, thickness] */
export function pillow(size, material) {
  const g = new THREE.SphereGeometry(0.5, 28, 20); g.rotateX(Math.PI / 2);
  const pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) * 2, v = pos.getY(i) * 2, z = pos.getZ(i) * 2;
    const t = 2 * Math.SQRT2, a = 2 + u * u - v * v, b = 2 - u * u + v * v;
    const x = 0.5 * Math.sqrt(Math.max(0, a + t * u)) - 0.5 * Math.sqrt(Math.max(0, a - t * u));
    const y = 0.5 * Math.sqrt(Math.max(0, b + t * v)) - 0.5 * Math.sqrt(Math.max(0, b - t * v));
    const edge = Math.max(Math.abs(x), Math.abs(y)), k = Math.sqrt(Math.max(0, 1 - edge * edge)) * 0.7 + 0.3;
    const px = x * (1 - 0.07 * (1 - y * y)) * (1 + 0.04 * (1 - z * z));
    const py = y * (1 - 0.07 * (1 - x * x)) * (1 + 0.04 * (1 - z * z));
    pos.setXYZ(i, (px * size[0]) / 2, (py * size[1]) / 2, (z * size[2] * k) / 2);
  }
  g.computeVertexNormals(); boxUV(g); return mesh(g, material);
}
/** Turned object from [radius, y] pairs */
export function lathe(points, material, segments = 28) {
  return mesh(new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segments), material);
}
/** Bent tubular element along 3D points */
export function tube(points, radius, material, tubular = 28) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  return mesh(new THREE.TubeGeometry(curve, tubular, radius, 8, false), material);
}
/** Sweep a 2D profile [s, t] along a 3D polyline with mitered corners */
export function sweep(profile, path, planeNormal, { closed = false, caps = true } = {}) {
  const n = planeNormal.clone().normalize(), count = path.length, segs = closed ? count : count - 1;
  const dir = (i) => path[(i + 1) % count].clone().sub(path[i]).normalize();
  const perp = (d) => new THREE.Vector3().crossVectors(n, d).normalize();
  const miters = [];
  for (let i = 0; i < count; i++) {
    const hasPrev = closed || i > 0, hasNext = closed || i < count - 1;
    const pIn = hasPrev ? perp(dir((i - 1 + count) % count)) : null, pOut = hasNext ? perp(dir(i)) : null;
    if (pIn && pOut) {
      const m = pIn.clone().add(pOut).normalize(); miters.push({ m, k: 1 / Math.max(0.2, m.dot(pIn)) });
    } else miters.push({ m: pIn ?? pOut, k: 1 });
  }
  const pv = [0];
  for (let j = 1; j < profile.length; j++) pv.push(pv[j - 1] + Math.hypot(profile[j][0] - profile[j - 1][0], profile[j][1] - profile[j - 1][1]));
  const positions = [], uvs = [], indices = [];
  const ring = (i) => { const { m, k } = miters[i]; return profile.map(([s, t]) => path[i].clone().addScaledVector(m, s * k).addScaledVector(n, t)); };
  let along = 0;
  for (let s = 0; s < segs; s++) {
    const a = s, b = (s + 1) % count, ra = ring(a), rb = ring(b), len = path[b].distanceTo(path[a]), base = positions.length / 3;
    for (let j = 0; j < profile.length; j++) { positions.push(ra[j].x, ra[j].y, ra[j].z); uvs.push(along, pv[j]); }
    for (let j = 0; j < profile.length; j++) { positions.push(rb[j].x, rb[j].y, rb[j].z); uvs.push(along + len, pv[j]); }
    const P = profile.length;
    for (let j = 0; j < P - 1; j++) {
      indices.push(base + j, base + P + j, base + j + 1);
      indices.push(base + j + 1, base + P + j, base + P + j + 1);
    }
    along += len;
  }
  if (!closed && caps && profile.length >= 3) {
    const tri = THREE.ShapeUtils.triangulateShape(profile.map(([x, y]) => new THREE.Vector2(x, y)), []);
    for (const [i, flip] of [[0, true], [count - 1, false]]) {
      const r = ring(i), base = positions.length / 3;
      r.forEach((p) => { positions.push(p.x, p.y, p.z); uvs.push(0, 0); });
      for (const [x, y, z] of tri) indices.push(...(flip ? [base + x, base + z, base + y] : [base + x, base + y, base + z]));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices); g.computeVertexNormals(); return g;
}
export const PANEL_PROFILE = [
  [0, 0], [0, 0.006], [0.004, 0.011], [0.01, 0.015], [0.018, 0.016],
  [0.026, 0.013], [0.03, 0.009], [0.036, 0.006], [0.042, 0.002], [0.045, 0]
];
export const BASEBOARD_PROFILE = [
  [0, 0.145], [0.006, 0.141], [0.012, 0.133], [0.012, 0.128],
  [0.014, 0.122], [0.018, 0.115], [0.018, 0], [0, 0]
];
export const FRAME_PROFILE = [
  [0, 0], [0, 0.028], [0.012, 0.032], [0.028, 0.032], [0.034, 0.016], [0.038, 0]
];
/** Swept picture or mirror frame centered at local origin in XY plane (+Z forward) */
export function buildFrame(width, height, frameMat, artMat) {
  const g = new THREE.Group(), hw = width / 2, hh = height / 2;
  const path = [new THREE.Vector3(-hw, -hh, 0), new THREE.Vector3(hw, -hh, 0), new THREE.Vector3(hw, hh, 0), new THREE.Vector3(-hw, hh, 0)];
  const border = mesh(sweep(FRAME_PROFILE, path, new THREE.Vector3(0, 0, 1), { closed: true }), frameMat, 'frame');
  g.add(border);
  const canvas = mesh(new THREE.PlaneGeometry(width - 0.02, height - 0.02), artMat, 'artwork');
  canvas.position.z = 0.008; g.add(canvas); return g;
}
/** Procedural Mediterranean woven rug texture */
export function createRugTexture(palette = ['#e6dccd', '#cbb79c', '#9c7d5e', '#d6c6b2']) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d'); ctx.fillStyle = palette[0]; ctx.fillRect(0, 0, 512, 512);
  const rng = mulberry32(42);
  for (let y = 0; y < 512; y += 3) { ctx.fillStyle = rng() > 0.5 ? 'rgba(120,95,70,0.06)' : 'rgba(255,250,240,0.08)'; ctx.fillRect(0, y, 512, 2); }
  for (let x = 0; x < 512; x += 4) { ctx.fillStyle = 'rgba(100,80,60,0.04)'; ctx.fillRect(x, 0, 1, 512); }
  ctx.strokeStyle = palette[2]; ctx.lineWidth = 10; ctx.strokeRect(24, 24, 464, 464);
  ctx.strokeStyle = palette[1]; ctx.lineWidth = 4; ctx.strokeRect(40, 40, 432, 432);
  ctx.strokeStyle = palette[3]; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const cx = 128 + (i % 2) * 256, cy = 128 + Math.floor(i / 2) * 256;
    ctx.beginPath(); ctx.moveTo(cx, cy - 52); ctx.lineTo(cx + 52, cy); ctx.lineTo(cx, cy + 52); ctx.lineTo(cx - 52, cy); ctx.closePath(); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}
/** Procedural warm coastal abstract canvas artwork */
export function createArtTexture(seed = 7) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384;
  const ctx = c.getContext('2d'), rng = mulberry32(seed);
  const grad = ctx.createLinearGradient(0, 0, 0, 384);
  grad.addColorStop(0, '#f1e5d3'); grad.addColorStop(0.55, '#dfc09e'); grad.addColorStop(1, '#b87f5a');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 512, 384);
  ctx.fillStyle = 'rgba(255, 242, 214, 0.88)'; ctx.beginPath(); ctx.arc(170 + rng() * 160, 130, 54, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(164, 98, 66, 0.72)'; ctx.beginPath(); ctx.ellipse(260, 340, 210, 120, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = 'rgba(92, 108, 82, 0.55)'; ctx.beginPath(); ctx.ellipse(390, 360, 160, 95, -0.15, Math.PI, 0); ctx.fill();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}