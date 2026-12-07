/**
 * High-Detail Procedural Material & Texture Library:
 *   - Visible Woodwork Grain & Knots (Oak, Walnut, Teak) with bump maps
 *   - Visible Architectural Wall Paint (Roller-stippled matte plaster paint texture)
 *   - Authentic Swimming Pool Glass Mosaic Tiles (Turquoise/Cobalt blend + white grout)
 *   - Animated Pool Caustic Water Texture
 *   - Travertine Limestone Coping, Veined Marble, Glossy Bath Tiles & Woven Rattan
 */
window.VillaTextures = (function () {
  function makeCanvasTex(w, h, drawFn, repX = 1, repY = 1) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repX, repY);
    tex.anisotropy = 8;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }

  // Realistic Painted Wall Texture (Visible eggshell roller plaster micro-grain!)
  function wallPaintTex(baseHex, fleckA, fleckB, rep = 6) {
    return makeCanvasTex(1024, 1024, (ctx, w, h) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 3800; i++) {
        ctx.fillStyle = i % 2 === 0 ? fleckA : fleckB;
        ctx.globalAlpha = 0.07;
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
      // Subtle vertical roller-brush tonal bands
      for (let x = 0; x < w; x += 32) {
        ctx.fillStyle = x % 64 === 0 ? "#ffffff" : "#000000";
        ctx.globalAlpha = 0.018;
        ctx.fillRect(x, 0, 16, h);
      }
      ctx.globalAlpha = 1;
    }, rep, rep);
  }

  // Clearly Visible Grained Woodwork Texture (with wood fibers, knots & plank seams)
  function woodTex(baseHex, grainDark, grainLight, planks = true, repX = 2, repY = 2) {
    return makeCanvasTex(1024, 1024, (ctx, w, h) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 360; i++) {
        ctx.strokeStyle = i % 3 === 0 ? grainLight : grainDark;
        ctx.globalAlpha = 0.12 + Math.random() * 0.18;
        ctx.lineWidth = 1.2 + Math.random() * 3.0;
        const y = Math.random() * h;
        const wave = (Math.random() - 0.5) * 18;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.33, y + wave, w * 0.66, y - wave, w, y);
        ctx.stroke();
      }
      // Subtle wood knots
      for (let k = 0; k < 5; k++) {
        const kx = Math.random() * w, ky = Math.random() * h;
        ctx.strokeStyle = grainDark;
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(kx, ky, 14, 5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (planks) {
        ctx.globalAlpha = 0.34;
        ctx.strokeStyle = "#26160b";
        ctx.lineWidth = 2.2;
        for (let py = 0; py < h; py += 85) {
          ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }, repX, repY);
  }

  // Authentic Real-World Swimming Pool Glass Mosaic Tiles (1x1" cerulean/turquoise/cobalt grid)
  function poolMosaicTex(repX = 10, repY = 6) {
    const palette = ["#0e7490", "#0891b2", "#06b6d4", "#22d3ee", "#0284c7", "#0369a1", "#14b8a6", "#38bdf8"];
    return makeCanvasTex(1024, 1024, (ctx, w, h) => {
      ctx.fillStyle = "#e2f5fa"; // Crisp light waterproof pool grout
      ctx.fillRect(0, 0, w, h);
      const step = 16;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          ctx.fillStyle = palette[(Math.floor(Math.random() * palette.length))];
          ctx.fillRect(x + 1.5, y + 1.5, step - 3, step - 3);
          // Glassy highlight corner on each mosaic tile
          ctx.fillStyle = "rgba(255,255,255,0.22)";
          ctx.fillRect(x + 2, y + 2, step - 8, 3);
        }
      }
    }, repX, repY);
  }

  // Animated Caustic Pool Water Surface Texture
  function poolWaterTex() {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#18a8c9";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 45; i++) {
        ctx.strokeStyle = "rgba(220, 252, 255, 0.38)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, 12 + Math.random() * 26, 0, Math.PI * 2);
        ctx.stroke();
      }
    }, 4, 3);
  }

  // Veined Marble & Glossy Tile Texture
  function marbleTex(baseHex, veinHex, grout = false, rep = 4) {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 28; i++) {
        ctx.strokeStyle = veinHex;
        ctx.globalAlpha = 0.1 + Math.random() * 0.14;
        ctx.lineWidth = 0.9 + Math.random() * 2.5;
        ctx.beginPath();
        let x = Math.random() * w, y = 0;
        ctx.moveTo(x, y);
        for (let s = 0; s < 6; s++) {
          x += (Math.random() - 0.5) * 58;
          y += h / 6;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      if (grout) {
        ctx.globalAlpha = 0.25;
        ctx.strokeStyle = "#8a8275";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(0, 0, w, h);
        ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }, rep, rep);
  }

  function rattanTex() {
    return makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#d5b683";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#916d3b";
      ctx.lineWidth = 2.2;
      for (let i = 0; i < w; i += 10) {
        ctx.globalAlpha = 0.5;
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }, 4, 4);
  }

  function landTex() {
    return makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#5c824b";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1200; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#4e723f" : "#6b9358";
        ctx.globalAlpha = 0.35;
        ctx.fillRect(Math.random() * w, Math.random() * h, 4, 4);
      }
      ctx.globalAlpha = 1;
    }, 32, 32);
  }

  function createMaterials() {
    const m = (color, rough = 0.7, metal = 0.05, extra = {}) =>
      new THREE.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: metal }, extra));

    const oakMap = woodTex("#cc9e69", "#754b23", "#e2bd8f", true, 3, 3);
    const walnutMap = woodTex("#5e3d26", "#29160a", "#7c5438", false, 2, 2);
    const teakMap = woodTex("#9c6233", "#4c2a10", "#b87c49", true, 3, 3);
    const wallMap = wallPaintTex("#f4efe7", "#ded6c8", "#ffffff", 6);
    const wallWarmMap = wallPaintTex("#e7dfd2", "#cfc4b2", "#f7f2ea", 5);
    const poolWaterMap = poolWaterTex();

    return {
      // Clearly Painted Architectural Walls (Matte Roller Stipple + Bump)
      wall: m(0xffffff, 0.88, 0.01, { map: wallMap, bumpMap: wallMap, bumpScale: 0.012 }),
      wallWarm: m(0xffffff, 0.86, 0.01, { map: wallWarmMap, bumpMap: wallWarmMap, bumpScale: 0.014 }),
      wallAccent: m(0xffffff, 0.85, 0.02, { map: wallPaintTex("#d5d9d2", "#bdc3b9", "#eaede8", 5) }),
      ceiling: m(0xfaf8f5, 0.92, 0.0),

      // Clearly Visible Grained Woodwork (Oak, Walnut, Teak with bump depth)
      oak: m(0xffffff, 0.54, 0.04, { map: oakMap, bumpMap: oakMap, bumpScale: 0.04 }),
      walnut: m(0xffffff, 0.48, 0.05, { map: walnutMap, bumpMap: walnutMap, bumpScale: 0.04 }),
      teak: m(0xffffff, 0.46, 0.05, { map: teakMap, bumpMap: teakMap, bumpScale: 0.045 }),
      whiteCab: m(0xf4f2ee, 0.38, 0.04),
      rattan: m(0xffffff, 0.76, 0.02, { map: rattanTex() }),

      // Metals & Fabrics
      metalBlack: m(0x1f242b, 0.34, 0.78),
      brass: m(0xcba34c, 0.26, 0.84),
      fabricCream: m(0xeee8dd, 0.92, 0.0),
      fabricGrey: m(0x7c838c, 0.9, 0.0),
      fabricNavy: m(0x28384e, 0.88, 0.0),
      fabricSage: m(0x6b7c68, 0.9, 0.0),
      fabricBlush: m(0xdcb4b0, 0.88, 0.0),
      fabricPoolBlue: m(0x0ea5e9, 0.86, 0.0),

      // Marble, Bathroom Glossy Tiles & Travertine Coping
      marble: m(0xffffff, 0.18, 0.06, { map: marbleTex("#f4f1eb", "#bdb6aa", true, 5), envMapIntensity: 0.85 }),
      bathTile: m(0xffffff, 0.14, 0.06, { map: marbleTex("#e6e0d5", "#bbb2a4", true, 3), envMapIntensity: 0.9 }),
      bathFloor: m(0xffffff, 0.26, 0.04, { map: marbleTex("#d9d1c4", "#b0a799", true, 3) }),
      travertine: m(0xffffff, 0.62, 0.02, { map: marbleTex("#e6dccb", "#c4b69f", true, 6) }),
      driveway: m(0xffffff, 0.84, 0.02, { map: marbleTex("#c3bdb2", "#a59e92", true, 8) }),
      plinth: m(0x88837a, 0.88, 0.02),
      land: m(0xffffff, 0.96, 0.0, { map: landTex() }),

      // Realistic Swimming Pool Materials
      poolMosaic: m(0xffffff, 0.16, 0.08, { map: poolMosaicTex(10, 6) }),
      poolMosaicWall: m(0xffffff, 0.16, 0.08, { map: poolMosaicTex(10, 3) }),
      poolWater: new THREE.MeshStandardMaterial({
        color: 0x38d6f5,
        map: poolWaterMap,
        roughness: 0.08,
        metalness: 0.12,
        transparent: true,
        opacity: 0.68
      }),
      poolWaterMap: poolWaterMap,

      // Glass, Mirrors, LEDs & Screens
      glass: new THREE.MeshStandardMaterial({ color: 0xd9f0ff, roughness: 0.06, metalness: 0.15, transparent: true, opacity: 0.30, envMapIntensity: 1.3 }),
      frostedGlass: new THREE.MeshStandardMaterial({ color: 0xe6eef2, roughness: 0.38, metalness: 0.05, transparent: true, opacity: 0.58 }),
      flutedGlass: new THREE.MeshStandardMaterial({ color: 0xdbe6ec, roughness: 0.26, metalness: 0.08, transparent: true, opacity: 0.52 }),
      mirror: new THREE.MeshStandardMaterial({ color: 0xe6eff5, roughness: 0.04, metalness: 0.96, envMapIntensity: 1.4 }),
      ledWarm: new THREE.MeshStandardMaterial({ color: 0xfff3d6, emissive: 0xffd584, emissiveIntensity: 1.35, roughness: 0.2 }),
      ledCool: new THREE.MeshStandardMaterial({ color: 0xe0f7ff, emissive: 0x7dd3fc, emissiveIntensity: 1.25, roughness: 0.2 }),
      ledPool: new THREE.MeshStandardMaterial({ color: 0xa5f3fc, emissive: 0x22d3ee, emissiveIntensity: 1.6, roughness: 0.15 }),
      screenOff: m(0x11151b, 0.18, 0.2),
      screenOn: new THREE.MeshStandardMaterial({ color: 0x1e3a5f, emissive: 0x38bdf8, emissiveIntensity: 0.85, roughness: 0.2 }),
      water: new THREE.MeshBasicMaterial({ color: 0xbfeaff, transparent: true, opacity: 0.65 })
    };
  }

  return { createMaterials };
})();
