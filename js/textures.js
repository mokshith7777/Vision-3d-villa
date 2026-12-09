import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createLimestoneTextures(repeatX = 3, repeatY = 2) {
  const size = 512;
  const col = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const c = col.getContext('2d');
  const b = bump.getContext('2d');

  c.fillStyle = '#b9a68b';
  c.fillRect(0, 0, size, size);
  b.fillStyle = '#2a2a2a';
  b.fillRect(0, 0, size, size);

  const palette = ['#e4d3b8', '#d9c2a1', '#cfb28d', '#e8dcc7', '#c5a57e', '#dcc8aa'];
  const rows = 11;
  const rowH = size / rows;

  for (let r = 0; r < rows; r++) {
    let x = -(r % 2) * 32;
    while (x < size + 40) {
      const w = 44 + Math.random() * 68;
      const h = rowH - 4 + (Math.random() * 3 - 1.5);
      const y = r * rowH + 2;
      const tone = palette[Math.floor(Math.random() * palette.length)];

      c.fillStyle = tone;
      c.beginPath();
      c.roundRect(x + 2, y, w - 4, h, 4);
      c.fill();

      c.fillStyle = 'rgba(110, 82, 52, 0.12)';
      for (let i = 0; i < 6; i++) {
        c.fillRect(x + 4 + Math.random() * (w - 12), y + 3 + Math.random() * (h - 8), 8, 3);
      }

      const lum = Math.floor(175 + Math.random() * 65);
      b.fillStyle = `rgb(${lum},${lum},${lum})`;
      b.beginPath();
      b.roundRect(x + 2, y, w - 4, h, 4);
      b.fill();

      x += w;
    }
  }

  return {
    map: finalizeTexture(col, repeatX, repeatY, true),
    bumpMap: finalizeTexture(bump, repeatX, repeatY, false)
  };
}

export function createTravertineTextures(repeatX = 6, repeatY = 6) {
  const size = 512;
  const col = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const c = col.getContext('2d');
  const b = bump.getContext('2d');

  c.fillStyle = '#e6dac5';
  c.fillRect(0, 0, size, size);
  b.fillStyle = '#d4d4d4';
  b.fillRect(0, 0, size, size);

  const tiles = 4;
  const step = size / tiles;

  for (let gx = 0; gx < tiles; gx++) {
    for (let gy = 0; gy < tiles; gy++) {
      const shade = 222 + Math.floor(Math.random() * 16);
      c.fillStyle = `rgb(${shade}, ${shade - 12}, ${shade - 28})`;
      c.fillRect(gx * step + 2, gy * step + 2, step - 4, step - 4);

      for (let v = 0; v < 10; v++) {
        c.fillStyle = 'rgba(165, 145, 118, 0.16)';
        c.fillRect(
          gx * step + 4,
          gy * step + 6 + Math.random() * (step - 12),
          step - 8,
          1.5 + Math.random() * 2
        );
      }

      b.strokeStyle = '#555';
      b.lineWidth = 3;
      b.strokeRect(gx * step + 1, gy * step + 1, step - 2, step - 2);
    }
  }

  return {
    map: finalizeTexture(col, repeatX, repeatY, true),
    bumpMap: finalizeTexture(bump, repeatX, repeatY, false)
  };
}

export function createStuccoTextures(repeatX = 3, repeatY = 2) {
  const size = 256;
  const col = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const c = col.getContext('2d');
  const b = bump.getContext('2d');

  c.fillStyle = '#eee8dd';
  c.fillRect(0, 0, size, size);
  b.fillStyle = '#909090';
  b.fillRect(0, 0, size, size);

  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const v = 225 + Math.floor(Math.random() * 22);
    c.fillStyle = `rgba(${v},${v - 4},${v - 10},0.35)`;
    c.fillRect(x, y, 3, 2);

    const bv = 120 + Math.floor(Math.random() * 60);
    b.fillStyle = `rgb(${bv},${bv},${bv})`;
    b.fillRect(x, y, 2, 2);
  }

  return {
    map: finalizeTexture(col, repeatX, repeatY, true),
    bumpMap: finalizeTexture(bump, repeatX, repeatY, false)
  };
}

export function createTerracottaTextures(repeatX = 6, repeatY = 4) {
  const size = 256;
  const col = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const c = col.getContext('2d');
  const b = bump.getContext('2d');

  const cols = 8;
  const colW = size / cols;
  for (let i = 0; i < cols; i++) {
    const grad = c.createLinearGradient(i * colW, 0, (i + 1) * colW, 0);
    grad.addColorStop(0, '#8d5338');
    grad.addColorStop(0.5, '#c77f59');
    grad.addColorStop(1, '#7e472f');
    c.fillStyle = grad;
    c.fillRect(i * colW, 0, colW, size);

    const bGrad = b.createLinearGradient(i * colW, 0, (i + 1) * colW, 0);
    bGrad.addColorStop(0, '#222');
    bGrad.addColorStop(0.5, '#fff');
    bGrad.addColorStop(1, '#222');
    b.fillStyle = bGrad;
    b.fillRect(i * colW, 0, colW, size);
  }

  for (let y = 0; y < size; y += 32) {
    c.fillStyle = 'rgba(45, 22, 12, 0.35)';
    c.fillRect(0, y, size, 3);
    b.fillStyle = '#111';
    b.fillRect(0, y, size, 3);
  }

  return {
    map: finalizeTexture(col, repeatX, repeatY, true),
    bumpMap: finalizeTexture(bump, repeatX, repeatY, false)
  };
}

export function createWoodTexture(repeatX = 2, repeatY = 2) {
  const size = 256;
  const col = makeCanvas(size, size);
  const c = col.getContext('2d');
  c.fillStyle = '#8b6848';
  c.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const delta = Math.floor(Math.sin(y * 0.12) * 14 + (Math.random() * 10 - 5));
    c.fillStyle = `rgb(${135 + delta}, ${100 + delta}, ${68 + delta})`;
    c.fillRect(0, y, size, 2);
  }
  return finalizeTexture(col, repeatX, repeatY, true);
}

export function createWaterNormalTexture() {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const c = canvas.getContext('2d');
  c.fillStyle = '#808080';
  c.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const rx = 10 + Math.random() * 24;
    const ry = 3 + Math.random() * 6;
    const grad = c.createRadialGradient(x, y, 1, x, y, rx);
    grad.addColorStop(0, 'rgba(235,235,235,0.45)');
    grad.addColorStop(1, 'rgba(128,128,128,0)');
    c.fillStyle = grad;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
  }
  return finalizeTexture(canvas, 4, 4, false);
}
