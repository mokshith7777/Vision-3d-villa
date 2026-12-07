/**
 * Vision 3D Villa v2 Engine:
 *   - Identical Ground & First Floor Structural Plan
 *   - Grand Open-Riser Floating Staircase in the West-Center Bay (where bathrooms used to be!)
 *   - Outdoor Swimming Pool + Decorated Dressing Pavilion + 2 Outdoor Bathrooms in Compound
 *   - Strict 4-Light Mobile-Safe GPU Budget + Animated Pool Water Caustics
 */
window.AppEngine = (function () {
  const CFG = window.VILLA_CONFIG;
  let MAT = {};

  const state = {
    scene: null,
    camera: null,
    renderer: null,
    mode: "walk",
    sunTime: 10.5,
    lightsOn: true,
    currentRoomId: "g_hall",

    pos: new THREE.Vector3(8.0, CFG.PLINTH_Y + CFG.EYE_HEIGHT, -2.0),
    yaw: Math.PI * 0.65,
    pitch: -0.05,
    joyX: 0,
    joyY: 0,

    orbitAngle: 0.82,
    orbitPitch: 0.48,
    orbitDist: 82,
    orbitTarget: new THREE.Vector3(0, 10.0, 10.0),

    houseGroup: null,
    groundGroup: null,
    firstFloorGroup: null,
    roofGroup: null,
    outdoorGroup: null,

    hemiLight: null,
    sunLight: null,
    groundLight: null,
    firstFloorLight: null,

    interactives: {},
    raycastTargets: [],
    animatedItems: []
  };

  function addBox(parent, w, h, d, mat, x, y, z) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  function registerInteractive(key, label, hitMeshes, toggleFn, animateFn) {
    if (!state.interactives[key]) {
      state.interactives[key] = { key, label, isOpen: false, toggleFns: [], animateFns: [] };
    }
    const entry = state.interactives[key];
    if (toggleFn) entry.toggleFns.push(toggleFn);
    if (animateFn) {
      entry.animateFns.push(animateFn);
      state.animatedItems.push({ entry, fn: animateFn });
    }
    (Array.isArray(hitMeshes) ? hitMeshes : [hitMeshes]).forEach((mesh) => {
      if (!mesh) return;
      mesh.userData.interactiveKey = key;
      mesh.userData.interactiveLabel = label;
      state.raycastTargets.push(mesh);
    });
    return entry;
  }

  function toggleInteractive(key) {
    const entry = state.interactives[key];
    if (!entry) return false;
    entry.isOpen = !entry.isOpen;
    entry.toggleFns.forEach((fn) => fn(entry.isOpen));
    if (window.AppUI) {
      window.AppUI.showToast(`${entry.label}: ${entry.isOpen ? "Opened / On" : "Closed / Off"}`);
      window.AppUI.refreshContextButtons();
    }
    return entry.isOpen;
  }

  function createHingedLeaf(parent, key, label, w, h, d, mat, hingeX, hingeY, hingeZ, openAngle, axis = "y", offsetDir = 1) {
    const pivot = new THREE.Group();
    pivot.position.set(hingeX, hingeY, hingeZ);
    const leaf = addBox(pivot, w, h, d, mat, (w / 2) * offsetDir, 0, 0);
    const handle = addBox(pivot, 0.08, 0.5, 0.14, MAT.metalBlack, (w - 0.25) * offsetDir, 0, d / 2 + 0.06);
    parent.add(pivot);

    let current = 0;
    registerInteractive(key, label, [leaf, handle], null, (isOpen, dt) => {
      const target = isOpen ? openAngle : 0;
      current += (target - current) * Math.min(1, dt * 8);
      pivot.rotation[axis] = current;
    });
    return pivot;
  }

  function createSlidingPart(parent, key, label, group, slideVec) {
    const basePos = group.position.clone();
    const hitMeshes = [];
    group.traverse((c) => { if (c.isMesh) hitMeshes.push(c); });
    let t = 0;
    registerInteractive(key, label, hitMeshes, null, (isOpen, dt) => {
      const target = isOpen ? 1 : 0;
      t += (target - t) * Math.min(1, dt * 8);
      group.position.set(basePos.x + slideVec.x * t, basePos.y + slideVec.y * t, basePos.z + slideVec.z * t);
    });
    parent.add(group);
    return group;
  }

  // Open Land & Clean Architectural Compound Perimeter (Zero Forest)
  function buildOpenLand() {
    const env = new THREE.Group();
    state.scene.add(env);

    // Wide Open Natural Land
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(460, 460), MAT.land);
    ground.rotation.x = -Math.PI / 2;
    env.add(ground);

    // Stone Courtyard Apron & East Entry Driveway
    addBox(env, 92, 0.14, 96, MAT.driveway, 4, 0.07, 14);
    addBox(env, 85, 0.12, 18, MAT.driveway, 88, 0.06, 0);

    // Low Modern Compound Boundary Wall with Warm Wood-Slat Accents (X: -46..+52, Z: -34..+62)
    const cH = 5.2;
    addBox(env, 98, cH, 0.65, MAT.wallWarm, 3, cH / 2, -34);   // North
    addBox(env, 98, cH, 0.65, MAT.wallWarm, 3, cH / 2, 62);    // South
    addBox(env, 0.65, cH, 96, MAT.wallWarm, -46, cH / 2, 14);  // West
    // East compound wall with wide 20-unit driveway entrance (Z: -10 to +10)
    addBox(env, 0.65, cH, 24, MAT.wallWarm, 52, cH / 2, -22);
    addBox(env, 0.65, cH, 52, MAT.wallWarm, 52, cH / 2, 36);
    [-10, 10].forEach((z) => {
      addBox(env, 1.6, 6.8, 1.6, MAT.plinth, 52, 3.4, z);
      addBox(env, 0.85, 0.5, 0.85, MAT.ledWarm, 52, 7.05, z);
    });
  }

  // Identical Two-Story Luxury Villa Shell + Central West-Bay Floating Staircase
  function buildVillaStructure() {
    state.houseGroup = new THREE.Group();
    state.groundGroup = new THREE.Group();
    state.firstFloorGroup = new THREE.Group();
    state.roofGroup = new THREE.Group();
    state.outdoorGroup = new THREE.Group();

    state.houseGroup.add(state.groundGroup, state.firstFloorGroup, state.roofGroup, state.outdoorGroup);
    state.scene.add(state.houseGroup);

    const gY = CFG.PLINTH_Y;
    const f1Y = CFG.F1_Y;
    const rY = CFG.ROOF_Y;

    // 1. Grand Raised Plinth & Ground Marble Floor (64 E-W x 44 N-S)
    addBox(state.groundGroup, 64, gY, 44, MAT.plinth, 0, gY / 2, 0);
    addBox(state.groundGroup, 63.4, 0.14, 43.4, MAT.marble, 0, gY + 0.07, 0);

    // Wide Entrance Steps on East Front + South Poolside Courtyard Steps
    for (let i = 0; i < 3; i++) {
      addBox(state.groundGroup, 1.8, 0.45, 14, MAT.marble, 32.8 + i * 1.4, gY - 0.25 - i * 0.48, 0);
      addBox(state.groundGroup, 12, 0.45, 1.8, MAT.travertine, 8, gY - 0.25 - i * 0.48, 22.8 + i * 1.4);
    }

    // Ground Exterior Painted Walls (with East Main Entrance & South Poolside Courtyard Opening)
    const hG = f1Y - gY;
    const midG = gY + hG / 2;
    addBox(state.groundGroup, 64, hG, 0.6, MAT.wall, 0, midG, -22);   // North
    addBox(state.groundGroup, 0.6, hG, 44, MAT.wall, -32, midG, 0);   // West
    // South wall with 12-wide Poolside Courtyard Opening (X: +2 to +14)
    addBox(state.groundGroup, 34, hG, 0.6, MAT.wall, -15, midG, 22);
    addBox(state.groundGroup, 18, hG, 0.6, MAT.wall, 23, midG, 22);
    addBox(state.groundGroup, 12, 3.0, 0.6, MAT.wall, 8, gY + hG - 1.5, 22);
    // East Front Wall with Grand Open Entryway (Z: -6 to +6)
    addBox(state.groundGroup, 0.6, hG, 16, MAT.wall, 32, midG, -14);
    addBox(state.groundGroup, 0.6, hG, 16, MAT.wall, 32, midG, 14);
    addBox(state.groundGroup, 0.6, 3.0, 12, MAT.wall, 32, gY + hG - 1.5, 0);

    // 2. First Floor Slab — IDENTICAL PLAN with Staircase Cutout ONLY in the West-Center Bay!
    // Stairwell opening sits at X: -28 to -13.5, Z: 0 to +4.8 (where the 2 bathrooms used to be)
    const slabH = 0.6;
    // East Grand Hall Half (X -13.5 to +32, full Z -22 to +22) — 100% continuous open floor!
    addBox(state.firstFloorGroup, 45.5, slabH, 44, MAT.marble, 9.25, f1Y - slabH / 2, 0);
    // North-West Suite 1 + North Corridor (X -32 to -13.5, Z -22 to 0)
    addBox(state.firstFloorGroup, 18.5, slabH, 22, MAT.marble, -22.75, f1Y - slabH / 2, -11);
    // South-West Suite 2 (X -32 to -13.5, Z +4.8 to +22)
    addBox(state.firstFloorGroup, 18.5, slabH, 17.2, MAT.marble, -22.75, f1Y - slabH / 2, 13.4);
    // West Balcony Strip behind stair well (X -32 to -28, Z 0 to +4.8)
    addBox(state.firstFloorGroup, 4.0, slabH, 4.8, MAT.marble, -30, f1Y - slabH / 2, 2.4);

    // Deep East Villa Terrace (44 N-S x 7 E-W, X: +32 to +39)
    addBox(state.firstFloorGroup, 7.2, 0.5, 44, MAT.teak, 35.6, f1Y - 0.25, 0);
    addBox(state.firstFloorGroup, 0.14, 3.5, 44, MAT.glass, 39.1, f1Y + 1.75, 0);
    addBox(state.firstFloorGroup, 0.2, 0.16, 44, MAT.metalBlack, 39.1, f1Y + 3.55, 0);
    addBox(state.firstFloorGroup, 7.2, 3.5, 0.14, MAT.glass, 35.6, f1Y + 1.75, -21.95);
    addBox(state.firstFloorGroup, 7.2, 3.5, 0.14, MAT.glass, 35.6, f1Y + 1.75, 21.95);

    // 3. GRAND OPEN-RISER FLOATING STAIRCASE IN WEST-CENTER BAY (Replaces Old Bathrooms!)
    // Walk West along Ground corridor (Z = -2.2) to X = -27.5, step onto stairs at Z = +2.4,
    // and climb EAST from X = -27.2 up to X = -13.5 directly onto the Open 1st Floor Grand Landing!
    const steps = 20;
    const startX = -27.2, endX = -13.6;
    for (let i = 0; i < steps; i++) {
      const frac = (i + 1) / steps;
      const sx = startX + (endX - startX) * frac;
      const sy = gY + (f1Y - gY) * frac - 0.15;
      addBox(state.groundGroup, 1.0, 0.24, 4.4, MAT.teak, sx, sy, 2.4);
      addBox(state.groundGroup, 0.14, 0.06, 4.0, MAT.ledWarm, sx - 0.35, sy - 0.12, 2.4);
    }
    const len = Math.hypot(endX - startX, f1Y - gY);
    const ang = Math.atan2(f1Y - gY, endX - startX);
    [0.9, 3.9].forEach((sz) => {
      const str = new THREE.Mesh(new THREE.BoxGeometry(len, 0.38, 0.2), MAT.metalBlack);
      str.position.set((startX + endX) / 2, (gY + f1Y) / 2 - 0.45, sz);
      str.rotation.z = ang;
      state.groundGroup.add(str);
    });
    // Frameless Glass Guardrails on 1st Floor ONLY along North (Z=0) and West (X=-28) of stairwell
    // East top arrival (X=-13.5) is 100% OPEN straight into 1st Floor Hall & Both Suites!
    addBox(state.firstFloorGroup, 14.5, 3.4, 0.12, MAT.glass, -20.75, f1Y + 1.7, 0);
    addBox(state.firstFloorGroup, 14.5, 0.16, 0.18, MAT.metalBlack, -20.75, f1Y + 3.45, 0);
    addBox(state.firstFloorGroup, 0.12, 3.4, 4.8, MAT.glass, -28, f1Y + 1.7, 2.4);
    addBox(state.firstFloorGroup, 0.18, 0.16, 4.8, MAT.metalBlack, -28, f1Y + 3.45, 2.4);

    // Tall Double-Height Staircase Feature Window on West Wall (Z: -3.5 to +3.5)
    addBox(state.groundGroup, 0.7, 20.0, 7.0, MAT.glass, -32, gY + 11.5, 0);
    addBox(state.groundGroup, 0.78, 0.25, 7.2, MAT.metalBlack, -32, gY + 21.5, 0);
    addBox(state.groundGroup, 0.78, 0.25, 7.2, MAT.metalBlack, -32, gY + 1.5, 0);

    // 4. First Floor Exterior Painted Walls
    const hF1 = rY - f1Y;
    const midF1 = f1Y + hF1 / 2;
    addBox(state.firstFloorGroup, 64, hF1, 0.6, MAT.wall, 0, midF1, -22);
    addBox(state.firstFloorGroup, 64, hF1, 0.6, MAT.wall, 0, midF1, 22);
    addBox(state.firstFloorGroup, 0.6, hF1, 18.5, MAT.wall, -32, midF1, -12.75);
    addBox(state.firstFloorGroup, 0.6, hF1, 18.5, MAT.wall, -32, midF1, 12.75);
    // East Terrace Wall with Wide Glass Sliding Doors
    addBox(state.firstFloorGroup, 0.5, hF1, 13, MAT.wall, 32, midF1, -15.5);
    addBox(state.firstFloorGroup, 0.5, hF1, 13, MAT.wall, 32, midF1, 15.5);
    addBox(state.firstFloorGroup, 0.5, 2.8, 18, MAT.wall, 32, f1Y + hF1 - 1.4, 0);

    const balcDoor = new THREE.Group();
    balcDoor.position.set(32, f1Y + 4.9, 0);
    addBox(balcDoor, 0.2, 9.8, 17.8, MAT.glass, 0, 0, 0);
    addBox(balcDoor, 0.26, 9.8, 0.28, MAT.metalBlack, 0, 0, -8.8);
    addBox(balcDoor, 0.26, 9.8, 0.28, MAT.metalBlack, 0, 0, 8.8);
    createSlidingPart(state.firstFloorGroup, "f1_balcony_door", "Terrace Glass Door", balcDoor, new THREE.Vector3(0, 0, -11.5));

    const curtL = new THREE.Group();
    curtL.position.set(31.2, f1Y + 5.6, -4.6);
    addBox(curtL, 0.18, 11.0, 9.0, MAT.fabricCream, 0, 0, 0);
    createSlidingPart(state.firstFloorGroup, "f1_balcony_curtains", "Terrace Curtains", curtL, new THREE.Vector3(0, 0, -6.5));

    const curtR = new THREE.Group();
    curtR.position.set(31.2, f1Y + 5.6, 4.6);
    addBox(curtR, 0.18, 11.0, 9.0, MAT.fabricCream, 0, 0, 0);
    createSlidingPart(state.firstFloorGroup, "f1_balcony_curtains", "Terrace Curtains", curtR, new THREE.Vector3(0, 0, 6.5));

    // 5. Villa Roof Slab & Architectural Parapet
    addBox(state.roofGroup, 68, 0.8, 47, MAT.ceiling, 1, rY + 0.4, 0);
    addBox(state.roofGroup, 68, 2.4, 0.5, MAT.wallWarm, 1, rY + 1.6, -23.25);
    addBox(state.roofGroup, 68, 2.4, 0.5, MAT.wallWarm, 1, rY + 1.6, 23.25);
    addBox(state.roofGroup, 0.5, 2.4, 47, MAT.wallWarm, -32.75, rY + 1.6, 0);
    addBox(state.roofGroup, 0.5, 2.4, 47, MAT.wallWarm, 34.75, rY + 1.6, 0);
  }

  function updateSun(hour) {
    state.sunTime = hour;
    const t = Math.max(0, Math.min(1, (hour - 6) / 14));
    const angle = t * Math.PI;
    const isNight = hour >= 19.2 || hour < 6.2;

    if (isNight) {
      state.scene.background = new THREE.Color(0x0c1320);
      state.scene.fog = new THREE.FogExp2(0x0c1320, 0.0045);
      state.sunLight.intensity = 0.18;
      state.hemiLight.intensity = 0.38;
    } else {
      state.sunLight.position.set(Math.cos(angle) * 95, Math.max(14, Math.sin(angle) * 82), 34);
      const isWarm = hour < 8.5 || hour > 16.5;
      const skyHex = isWarm ? 0xdba57a : 0xa5d0ee;
      state.scene.background = new THREE.Color(skyHex);
      state.scene.fog = new THREE.FogExp2(skyHex, 0.0026);
      state.sunLight.color.setHex(isWarm ? 0xffb36b : 0xfff8eb);
      state.sunLight.intensity = isWarm ? 1.02 : 1.32;
      state.hemiLight.intensity = isWarm ? 0.72 : 0.90;
    }
    updateInteriorLights();
  }

  function updateInteriorLights() {
    const mult = state.lightsOn ? 1 : 0;
    state.groundLight.intensity = 0.92 * mult;
    state.firstFloorLight.intensity = 0.96 * mult;
  }

  function detectCurrentRoom() {
    const x = state.pos.x, z = state.pos.z;
    const floor = state.pos.y >= CFG.F1_Y - 1.2 ? 1 : 0;
    const rooms = Object.values(CFG.ROOMS).filter((r) => r.floor === floor && r.id !== "exterior");
    for (const r of rooms.filter((r) => !r.isHub)) {
      const b = r.bounds;
      if (x >= b.x1 && x <= b.x2 && z >= b.z1 && z <= b.z2) return r.id;
    }
    const hub = rooms.find((r) => r.isHub);
    if (hub && x >= hub.bounds.x1 && x <= hub.bounds.x2 && z >= hub.bounds.z1 && z <= hub.bounds.z2) return hub.id;
    return "exterior";
  }

  function goToRoom(roomId, customPos) {
    const room = CFG.ROOMS[roomId];
    const target = customPos || (room && room.spawn);
    if (!target) return;
    state.mode = "walk";
    state.pos.set(target.x, target.y + CFG.EYE_HEIGHT, target.z);
    if (typeof target.yaw === "number") state.yaw = target.yaw;
    state.pitch = -0.05;
    if (window.AppUI) window.AppUI.onRoomChanged(detectCurrentRoom());
  }

  // Automatic Walk Elevation on Central West-Bay Floating Staircase
  function updateWalkElevation() {
    const x = state.pos.x, z = state.pos.z;
    if (x >= -27.6 && x <= -13.2 && z >= 0.0 && z <= 4.8) {
      const frac = Math.max(0, Math.min(1, (x - (-27.2)) / (-13.6 - (-27.2))));
      const stairY = CFG.PLINTH_Y + (CFG.F1_Y - CFG.PLINTH_Y) * frac + CFG.EYE_HEIGHT;
      state.pos.y += (stairY - state.pos.y) * 0.22;
      return;
    }
    const inVilla = x >= -32 && x <= 39.2 && z >= -22 && z <= 22;
    if (!inVilla && state.pos.y < CFG.F1_Y) {
      const deckY = (x >= -33 && x <= 35 && z >= 26 && z <= 55) ? 0.45 : 0.0;
      state.pos.y += (deckY + CFG.EYE_HEIGHT - state.pos.y) * 0.16;
    }
  }

  function init() {
    const container = document.getElementById("canvas-container");
    if (typeof THREE === "undefined") {
      document.getElementById("loading-status").textContent = "Three.js failed to load. Check internet connection.";
      return;
    }

    MAT = window.VillaTextures.createMaterials();
    api.MAT = MAT;

    state.scene = new THREE.Scene();
    state.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.2, 420);

    state.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    state.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    state.renderer.setSize(window.innerWidth, window.innerHeight);
    state.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    state.renderer.toneMappingExposure = 1.1;
    container.appendChild(state.renderer.domElement);

    // Strict 4-Light Mobile-Safe Lighting Rig
    state.hemiLight = new THREE.HemisphereLight(0xe6f3ff, 0x627354, 0.88);
    state.scene.add(state.hemiLight);
    state.sunLight = new THREE.DirectionalLight(0xfff6e5, 1.28);
    state.sunLight.position.set(60, 78, 34);
    state.scene.add(state.sunLight);
    state.groundLight = new THREE.PointLight(0xfff1dc, 0.92, 95);
    state.groundLight.position.set(-4, CFG.PLINTH_Y + 10.5, 4);
    state.scene.add(state.groundLight);
    state.firstFloorLight = new THREE.PointLight(0xfff3e2, 0.96, 95);
    state.firstFloorLight.position.set(-2, CFG.F1_Y + 10.5, 0);
    state.scene.add(state.firstFloorLight);

    buildOpenLand();
    buildVillaStructure();

    // Build Preserved Interior Suites + Outdoor Pool & Bath Pavilion
    if (window.BuildGroundFloor) window.BuildGroundFloor(state.groundGroup, MAT, api);
    if (window.BuildFirstFloor) window.BuildFirstFloor(state.firstFloorGroup, MAT, api);
    if (window.BuildOutdoorPoolAndBaths) window.BuildOutdoorPoolAndBaths(state.outdoorGroup, MAT, api);

    updateSun(state.sunTime);

    window.addEventListener("resize", () => {
      state.camera.aspect = window.innerWidth / window.innerHeight;
      state.camera.updateProjectionMatrix();
      state.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0, downY = 0, dragging = false;
    const dom = state.renderer.domElement;

    dom.addEventListener("pointerdown", (e) => { downX = e.clientX; downY = e.clientY; dragging = true; });
    dom.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - downX, dy = e.clientY - downY;
      downX = e.clientX; downY = e.clientY;
      if (state.mode === "walk") {
        state.yaw -= dx * 0.0045;
        state.pitch = Math.max(-1.15, Math.min(1.15, state.pitch - dy * 0.004));
      } else {
        state.orbitAngle -= dx * 0.006;
        state.orbitPitch = Math.max(0.18, Math.min(1.42, state.orbitPitch + dy * 0.005));
      }
    });
    dom.addEventListener("pointerup", () => { dragging = false; });
    dom.addEventListener("click", (e) => {
      const rect = dom.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, state.camera);
      const hits = raycaster.intersectObjects(state.raycastTargets, false);
      if (hits.length > 0 && hits[0].distance < 36) {
        const key = hits[0].object.userData.interactiveKey;
        if (key) toggleInteractive(key);
      }
    });
    dom.addEventListener("wheel", (e) => {
      if (state.mode === "orbit") {
        state.orbitDist = Math.max(24, Math.min(145, state.orbitDist + e.deltaY * 0.04));
      }
    }, { passive: true });

    const keys = {};
    window.addEventListener("keydown", (e) => { keys[e.code] = true; });
    window.addEventListener("keyup", (e) => { keys[e.code] = false; });

    let lastTime = performance.now();
    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Subtle living swimming pool water ripple drift
      if (MAT.poolWaterMap) {
        MAT.poolWaterMap.offset.x = (MAT.poolWaterMap.offset.x + dt * 0.035) % 1;
        MAT.poolWaterMap.offset.y = (MAT.poolWaterMap.offset.y + dt * 0.022) % 1;
      }

      if (state.mode === "walk") {
        let fwd = -state.joyY + (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
        let strafe = state.joyX + (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
        if (Math.abs(fwd) > 0.01 || Math.abs(strafe) > 0.01) {
          const speed = 13.5 * dt;
          const sinY = Math.sin(state.yaw), cosY = Math.cos(state.yaw);
          state.pos.x += (-sinY * fwd + cosY * strafe) * speed;
          state.pos.z += (-cosY * fwd - sinY * strafe) * speed;
          state.pos.x = Math.max(-115, Math.min(115, state.pos.x));
          state.pos.z = Math.max(-115, Math.min(115, state.pos.z));
          updateWalkElevation();
        }
        state.camera.position.copy(state.pos);
        state.camera.rotation.order = "YXZ";
        state.camera.rotation.y = state.yaw;
        state.camera.rotation.x = state.pitch;
      } else {
        const cx = state.orbitTarget.x + Math.cos(state.orbitAngle) * Math.cos(state.orbitPitch) * state.orbitDist;
        const cy = state.orbitTarget.y + Math.sin(state.orbitPitch) * state.orbitDist;
        const cz = state.orbitTarget.z + Math.sin(state.orbitAngle) * Math.cos(state.orbitPitch) * state.orbitDist;
        state.camera.position.set(cx, cy, cz);
        state.camera.lookAt(state.orbitTarget);
      }

      for (let i = 0; i < state.animatedItems.length; i++) {
        state.animatedItems[i].fn(state.animatedItems[i].entry.isOpen, dt);
      }

      const detected = detectCurrentRoom();
      if (detected !== state.currentRoomId) {
        state.currentRoomId = detected;
        if (window.AppUI) window.AppUI.onRoomChanged(detected);
      }
      if (window.AppUI) window.AppUI.drawMinimap();

      state.renderer.render(state.scene, state.camera);
    }
    requestAnimationFrame(animate);

    const loader = document.getElementById("loading-screen");
    if (loader) {
      loader.classList.add("fade-out");
      setTimeout(() => loader.remove(), 500);
    }
    if (window.AppUI) window.AppUI.init();
  }

  const api = {
    state, MAT, addBox, registerInteractive, toggleInteractive,
    createHingedLeaf, createSlidingPart, updateSun, updateInteriorLights, goToRoom, init
  };
  return api;
})();
