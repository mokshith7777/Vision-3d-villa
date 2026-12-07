/**
 * Core 3D Engine: Mobile-Safe WebGL Renderer (Strict 4-Light Budget),
 * Realistic Forest & 4-Cent Compound, Open-Riser Walkable Floating Staircase,
 * Smooth Virtual Joystick, Touch Look, and Direct 3D Tap Interactivity.
 */
window.AppEngine = (function () {
  const CFG = window.HOUSE_CONFIG;

  const state = {
    scene: null,
    camera: null,
    renderer: null,
    mode: "walk", // "walk" or "orbit"
    sunTime: 10.5,
    lightsOn: true,
    roofCutaway: false,
    hideFirstFloor: false,
    currentRoomId: "f1_hall",

    // Walk camera physics
    pos: new THREE.Vector3(4.0, CFG.F1_Y + CFG.EYE_HEIGHT, -2.0),
    yaw: Math.PI * 0.15,
    pitch: -0.05,
    joyX: 0,
    joyY: 0,

    // Orbit camera state
    orbitAngle: 0.72,
    orbitPitch: 0.56,
    orbitDist: 44,
    orbitTarget: new THREE.Vector3(0, 9.5, 0),

    // Scene groups
    houseGroup: null,
    groundGroup: null,
    firstFloorGroup: null,
    roofGroup: null,

    // Lighting refs (Strict GPU-safe budget: 1 Hemi + 1 Dir + 2 PointLights)
    hemiLight: null,
    sunLight: null,
    groundLight: null,
    firstFloorLight: null,

    // Interactive Registry: key -> { label, isOpen, toggleFn, animateFn }
    interactives: {},
    raycastTargets: [],
    animatedItems: [],
    tvScreens: [],
    waterParticles: []
  };

  // Shared Reusable Materials (High performance, low GPU memory)
  const MAT = {};
  function initMaterials() {
    const m = (color, rough = 0.7, metal = 0.05, extra = {}) =>
      new THREE.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: metal }, extra));

    MAT.wall = m(0xf3efe8, 0.85, 0.02);
    MAT.wallWarm = m(0xe9e1d5, 0.82, 0.02);
    MAT.ceiling = m(0xfaf8f5, 0.9, 0.0);
    MAT.oak = m(0xc89d6c, 0.58, 0.05);
    MAT.walnut = m(0x5a3e2b, 0.52, 0.06);
    MAT.teak = m(0x8c5a32, 0.5, 0.05);
    MAT.whiteCab = m(0xf4f2ee, 0.42, 0.05);
    MAT.rattan = m(0xd9be93, 0.78, 0.02);
    MAT.metalBlack = m(0x1f242b, 0.35, 0.78);
    MAT.brass = m(0xc9a24b, 0.3, 0.82);
    MAT.fabricCream = m(0xede7dc, 0.92, 0.0);
    MAT.fabricGrey = m(0x7c838c, 0.9, 0.0);
    MAT.fabricNavy = m(0x28384e, 0.88, 0.0);
    MAT.fabricSage = m(0x6b7c68, 0.9, 0.0);
    MAT.fabricBlush = m(0xdcb4b0, 0.88, 0.0);
    MAT.marble = m(0xf2efe9, 0.25, 0.05);
    MAT.bathTile = m(0xdcd6cb, 0.22, 0.06); // Light-colored glossy bathroom tiles (Video 5)
    MAT.bathFloor = m(0xcfc7ba, 0.3, 0.04);
    MAT.concrete = m(0x9ea3a8, 0.88, 0.02);
    MAT.plinth = m(0x7a7e82, 0.9, 0.02);
    MAT.grass = m(0x3f6a37, 0.95, 0.0);
    MAT.road = m(0x4b4f54, 0.92, 0.02);
    MAT.bark = m(0x4a3525, 0.95, 0.0);
    MAT.leafDark = m(0x244926, 0.88, 0.0);
    MAT.leafLight = m(0x386632, 0.85, 0.0);
    MAT.glass = new THREE.MeshStandardMaterial({
      color: 0xd9f0ff, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.32
    });
    MAT.frostedGlass = new THREE.MeshStandardMaterial({
      color: 0xe6eef2, roughness: 0.38, metalness: 0.05, transparent: true, opacity: 0.58
    });
    MAT.flutedGlass = new THREE.MeshStandardMaterial({
      color: 0xdbe6ec, roughness: 0.26, metalness: 0.08, transparent: true, opacity: 0.52
    });
    MAT.mirror = new THREE.MeshStandardMaterial({
      color: 0xdde8ee, roughness: 0.06, metalness: 0.92
    });
    MAT.ledWarm = new THREE.MeshStandardMaterial({
      color: 0xfff3d6, emissive: 0xffd584, emissiveIntensity: 1.35, roughness: 0.2
    });
    MAT.ledCool = new THREE.MeshStandardMaterial({
      color: 0xe0f7ff, emissive: 0x7dd3fc, emissiveIntensity: 1.25, roughness: 0.2
    });
    MAT.screenOff = m(0x11151b, 0.18, 0.2);
    MAT.screenOn = new THREE.MeshStandardMaterial({
      color: 0x1e3a5f, emissive: 0x38bdf8, emissiveIntensity: 0.85, roughness: 0.2
    });
    MAT.water = new THREE.MeshBasicMaterial({
      color: 0xbfeaff, transparent: true, opacity: 0.65
    });
  }

  // Helper: Add Box Mesh
  function addBox(parent, w, h, d, mat, x, y, z, shadow = false) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    if (shadow) { mesh.castShadow = true; mesh.receiveShadow = true; }
    parent.add(mesh);
    return mesh;
  }

  // Register an interactive object or group
  function registerInteractive(key, label, hitMeshes, toggleFn, animateFn) {
    if (!state.interactives[key]) {
      state.interactives[key] = {
        key, label, isOpen: false,
        toggleFns: [], animateFns: []
      };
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

  // Helper: Create a Hinged Door or Cabinet Leaf
  function createHingedLeaf(parent, key, label, w, h, d, mat, hingeX, hingeY, hingeZ, openAngle, axis = "y", offsetDir = 1) {
    const pivot = new THREE.Group();
    pivot.position.set(hingeX, hingeY, hingeZ);
    const leaf = addBox(pivot, w, h, d, mat, (w / 2) * offsetDir, 0, 0);
    // Small handle
    const handle = addBox(pivot, 0.08, 0.45, 0.14, MAT.metalBlack, (w - 0.25) * offsetDir, 0, d / 2 + 0.06);
    parent.add(pivot);

    let current = 0;
    registerInteractive(key, label, [leaf, handle], null, (isOpen, dt) => {
      const target = isOpen ? openAngle : 0;
      current += (target - current) * Math.min(1, dt * 8);
      pivot.rotation[axis] = current;
    });
    return pivot;
  }

  // Helper: Create a Sliding Drawer or Door
  function createSlidingPart(parent, key, label, group, slideVec) {
    const basePos = group.position.clone();
    const hitMeshes = [];
    group.traverse((c) => { if (c.isMesh) hitMeshes.push(c); });
    let t = 0;
    registerInteractive(key, label, hitMeshes, null, (isOpen, dt) => {
      const target = isOpen ? 1 : 0;
      t += (target - t) * Math.min(1, dt * 8);
      group.position.set(
        basePos.x + slideVec.x * t,
        basePos.y + slideVec.y * t,
        basePos.z + slideVec.z * t
      );
    });
    parent.add(group);
    return group;
  }

  // Build Lush Forest & 4-Cent Compound (35 x 50 ft)
  function buildForestAndCompound() {
    const env = new THREE.Group();
    state.scene.add(env);

    // Forest Ground
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), MAT.grass);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    env.add(ground);

    // East Approach Road
    addBox(env, 14, 0.08, 180, MAT.road, 34, 0.04, 0);

    // 4-Cent Plot Concrete Apron (50 ft E-W x 35 ft N-S)
    addBox(env, 50, 0.15, 35, MAT.concrete, 0, 0.08, 0);

    // Compound Wall (5 ft high, East gate opening)
    const wallH = 5.0;
    addBox(env, 50, wallH, 0.6, MAT.wallWarm, 0, wallH / 2, -17.5); // North
    addBox(env, 50, wallH, 0.6, MAT.wallWarm, 0, wallH / 2, 17.5);  // South
    addBox(env, 0.6, wallH, 35, MAT.wallWarm, -25, wallH / 2, 0);   // West
    // East wall with 12 ft driveway gate
    addBox(env, 0.6, wallH, 11.5, MAT.wallWarm, 25, wallH / 2, -11.75);
    addBox(env, 0.6, wallH, 11.5, MAT.wallWarm, 25, wallH / 2, 11.75);
    // Gate Pillars + Lamp Caps
    [-6, 6].forEach((z) => {
      addBox(env, 1.2, 6.2, 1.2, MAT.plinth, 25, 3.1, z);
      addBox(env, 0.7, 0.5, 0.7, MAT.ledWarm, 25, 6.45, z);
    });

    // InstancedMesh Forest Trees (140 trees outside plot — fast 2 draw calls!)
    const treeCount = 140;
    const trunkGeo = new THREE.CylinderGeometry(0.45, 0.7, 9, 6);
    const crownGeo = new THREE.ConeGeometry(4.2, 14, 7);
    const trunks = new THREE.InstancedMesh(trunkGeo, MAT.bark, treeCount);
    const crowns = new THREE.InstancedMesh(crownGeo, MAT.leafDark, treeCount);
    const dummy = new THREE.Object3D();

    let placed = 0;
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    while (placed < treeCount) {
      const tx = (rand() - 0.5) * 190;
      const tz = (rand() - 0.5) * 190;
      // Keep clear of 4-cent plot & East approach road
      if (tx > -31 && tx < 44 && tz > -24 && tz < 24) continue;
      if (tx > 25 && tx < 43) continue;
      const scale = 0.75 + rand() * 0.9;
      dummy.position.set(tx, 4.5 * scale, tz);
      dummy.scale.set(scale, scale, scale);
      dummy.rotation.y = rand() * Math.PI * 2;
      dummy.updateMatrix();
      trunks.setMatrixAt(placed, dummy.matrix);

      dummy.position.set(tx, 12.5 * scale, tz);
      dummy.updateMatrix();
      crowns.setMatrixAt(placed, dummy.matrix);
      placed++;
    }
    env.add(trunks);
    env.add(crowns);
  }

  // Build House Structural Shell + Walkable Open-Riser Floating Staircase
  function buildHouseStructure() {
    state.houseGroup = new THREE.Group();
    state.groundGroup = new THREE.Group();
    state.firstFloorGroup = new THREE.Group();
    state.roofGroup = new THREE.Group();

    state.houseGroup.add(state.groundGroup, state.firstFloorGroup, state.roofGroup);
    state.scene.add(state.houseGroup);

    const gY = CFG.PLINTH_Y;
    const f1Y = CFG.F1_Y;
    const rY = CFG.ROOF_Y;

    // 1. Raised Plinth & Ground Floor Slab (43 ft E-W x 30 ft N-S)
    addBox(state.groundGroup, 43, gY, 30, MAT.plinth, 0, gY / 2, 0);
    addBox(state.groundGroup, 42.6, 0.12, 29.6, MAT.marble, 0, gY + 0.06, 0);

    // Ground Exterior Perimeter Walls (height 11.5 ft)
    const hG = f1Y - gY;
    const midG = gY + hG / 2;
    addBox(state.groundGroup, 43, hG, 0.5, MAT.wall, 0, midG, -15);  // North
    addBox(state.groundGroup, 43, hG, 0.5, MAT.wall, 0, midG, 15);   // South
    addBox(state.groundGroup, 0.5, hG, 30, MAT.wall, -21.5, midG, 0); // West
    // East Front Wall with Grand Entrance Opening (Z: -4 to +2)
    addBox(state.groundGroup, 0.5, hG, 11, MAT.wall, 21.5, midG, -9.5);
    addBox(state.groundGroup, 0.5, hG, 13, MAT.wall, 21.5, midG, 8.5);
    addBox(state.groundGroup, 0.5, 3.0, 6, MAT.wall, 21.5, gY + hG - 1.5, -1.0);

    // 2. First Floor Slab with OPEN STAIRCASE ATRIUM CUTOUT
    // Staircase well sits at X: -4.5 to +6.5, Z: -1.5 to +4.5
    // Notice: Top landing at X: -8.5 to -4.5 (and all around North/East/South) is 100% OPEN for walking to every room!
    const slabH = 0.5;
    // West Strip (bedrooms side: X -21.5 to -4.5, full Z -15 to +15) -> 17 x 30 ft
    addBox(state.firstFloorGroup, 17, slabH, 30, MAT.marble, -13.0, f1Y - slabH / 2, 0);
    // North of stair well (X -4.5 to +21.5, Z -15 to -1.5) -> 26 x 13.5 ft
    addBox(state.firstFloorGroup, 26, slabH, 13.5, MAT.marble, 8.5, f1Y - slabH / 2, -8.25);
    // South of stair well (X -4.5 to +21.5, Z +4.5 to +15) -> 26 x 10.5 ft
    addBox(state.firstFloorGroup, 26, slabH, 10.5, MAT.marble, 8.5, f1Y - slabH / 2, 9.75);
    // East of stair well (X +6.5 to +21.5, Z -1.5 to +4.5) -> 15 x 6 ft
    addBox(state.firstFloorGroup, 15, slabH, 6, MAT.marble, 14.0, f1Y - slabH / 2, 1.5);

    // East Forest Balcony Slab (30 ft N-S x 4 ft E-W, X: +21.5 to +25.5)
    addBox(state.firstFloorGroup, 4.2, 0.45, 30, MAT.teak, 23.6, f1Y - 0.22, 0);
    // Balcony Glass Railing
    addBox(state.firstFloorGroup, 0.12, 3.4, 30, MAT.glass, 25.55, f1Y + 1.7, 0);
    addBox(state.firstFloorGroup, 0.18, 0.14, 30, MAT.metalBlack, 25.55, f1Y + 3.45, 0);
    addBox(state.firstFloorGroup, 4.2, 3.4, 0.12, MAT.glass, 23.5, f1Y + 1.7, -14.95);
    addBox(state.firstFloorGroup, 4.2, 3.4, 0.12, MAT.glass, 23.5, f1Y + 1.7, 14.95);

    // 3. SPACIOUS OPEN-RISER FLOATING STAIRCASE (X: +6.5 down -> X: -4.5 up, Z: +1.5)
    // 18 Teak treads with ~5-inch open air gaps + black steel twin stringers + LED under-glow
    const steps = 18;
    const startX = 6.2;
    const endX = -4.2;
    for (let i = 0; i < steps; i++) {
      const frac = (i + 1) / steps;
      const sx = startX + (endX - startX) * frac;
      const sy = gY + (f1Y - gY) * frac - 0.15;
      addBox(state.groundGroup, 0.92, 0.22, 4.4, MAT.teak, sx, sy, 1.5);
      addBox(state.groundGroup, 0.12, 0.06, 4.0, MAT.ledWarm, sx + 0.35, sy - 0.12, 1.5);
    }
    // Twin angled steel stringers
    const len = Math.hypot(startX - endX, f1Y - gY);
    const ang = Math.atan2(f1Y - gY, startX - endX);
    [0.2, 2.8].forEach((sz) => {
      const str = new THREE.Mesh(new THREE.BoxGeometry(len, 0.35, 0.18), MAT.metalBlack);
      str.position.set((startX + endX) / 2, (gY + f1Y) / 2 - 0.4, sz);
      str.rotation.z = -ang;
      state.groundGroup.add(str);
    });
    // Atrium Safety Glass ONLY along North, South, and East edges of the stairwell
    // West edge (X = -4.5) is 100% OPEN so you walk smoothly off the top step into the First Floor Hall & Rooms!
    addBox(state.firstFloorGroup, 11, 3.3, 0.1, MAT.glass, 1.0, f1Y + 1.65, -1.5);
    addBox(state.firstFloorGroup, 11, 0.14, 0.16, MAT.metalBlack, 1.0, f1Y + 3.35, -1.5);
    addBox(state.firstFloorGroup, 11, 3.3, 0.1, MAT.glass, 1.0, f1Y + 1.65, 4.5);
    addBox(state.firstFloorGroup, 11, 0.14, 0.16, MAT.metalBlack, 1.0, f1Y + 3.35, 4.5);
    addBox(state.firstFloorGroup, 0.1, 3.3, 6, MAT.glass, 6.5, f1Y + 1.65, 1.5);
    addBox(state.firstFloorGroup, 0.16, 0.14, 6, MAT.metalBlack, 6.5, f1Y + 3.35, 1.5);

    // 4. First Floor Exterior Perimeter Walls
    const hF1 = rY - f1Y;
    const midF1 = f1Y + hF1 / 2;
    addBox(state.firstFloorGroup, 43, hF1, 0.5, MAT.wall, 0, midF1, -15);  // North
    addBox(state.firstFloorGroup, 43, hF1, 0.5, MAT.wall, 0, midF1, 15);   // South
    addBox(state.firstFloorGroup, 0.5, hF1, 30, MAT.wall, -21.5, midF1, 0); // West
    // East Balcony Glass Wall with Wide Sliding Door Opening (Z: -6 to +6)
    addBox(state.firstFloorGroup, 0.4, hF1, 9, MAT.wall, 21.5, midF1, -10.5);
    addBox(state.firstFloorGroup, 0.4, hF1, 9, MAT.wall, 21.5, midF1, 10.5);
    addBox(state.firstFloorGroup, 0.4, 2.5, 12, MAT.wall, 21.5, f1Y + hF1 - 1.25, 0);

    // Interactive Sliding Balcony Glass Door
    const balcDoor = new THREE.Group();
    balcDoor.position.set(21.5, f1Y + 4.5, 0);
    addBox(balcDoor, 0.18, 9.0, 11.8, MAT.glass, 0, 0, 0);
    addBox(balcDoor, 0.24, 9.0, 0.25, MAT.metalBlack, 0, 0, -5.8);
    addBox(balcDoor, 0.24, 9.0, 0.25, MAT.metalBlack, 0, 0, 5.8);
    createSlidingPart(state.firstFloorGroup, "f1_balcony_door", "Balcony Glass Door", balcDoor, new THREE.Vector3(0, 0, -7.5));

    // Interactive Layered Balcony Curtains (Sheer + Taupe Blackout)
    const curtL = new THREE.Group();
    curtL.position.set(20.9, f1Y + 5.2, -3.2);
    addBox(curtL, 0.16, 10.2, 6.2, MAT.fabricCream, 0, 0, 0);
    createSlidingPart(state.firstFloorGroup, "f1_balcony_curtains", "Balcony Curtains", curtL, new THREE.Vector3(0, 0, -4.6));

    const curtR = new THREE.Group();
    curtR.position.set(20.9, f1Y + 5.2, 3.2);
    addBox(curtR, 0.16, 10.2, 6.2, MAT.fabricCream, 0, 0, 0);
    createSlidingPart(state.firstFloorGroup, "f1_balcony_curtains", "Balcony Curtains", curtR, new THREE.Vector3(0, 0, 4.6));

    // 5. Roof Slab & Parapet (Toggleable Cutaway)
    addBox(state.roofGroup, 44.5, 0.6, 31.5, MAT.ceiling, 0.5, rY + 0.3, 0);
    addBox(state.roofGroup, 44.5, 2.2, 0.4, MAT.wallWarm, 0.5, rY + 1.4, -15.5);
    addBox(state.roofGroup, 44.5, 2.2, 0.4, MAT.wallWarm, 0.5, rY + 1.4, 15.5);
    addBox(state.roofGroup, 0.4, 2.2, 31.5, MAT.wallWarm, -21.7, rY + 1.4, 0);
    addBox(state.roofGroup, 0.4, 2.2, 31.5, MAT.wallWarm, 22.7, rY + 1.4, 0);
  }

  // Update Sun & Sky Progression
  function updateSun(hour) {
    state.sunTime = hour;
    const t = Math.max(0, Math.min(1, (hour - 6) / 14));
    const angle = t * Math.PI;
    const isNight = hour >= 19.2 || hour < 6.2;

    if (isNight) {
      state.scene.background = new THREE.Color(0x0c1320);
      state.scene.fog = new THREE.FogExp2(0x0c1320, 0.008);
      state.sunLight.intensity = 0.15;
      state.hemiLight.intensity = 0.35;
    } else {
      const sunY = Math.sin(angle) * 65;
      const sunX = Math.cos(angle) * 75;
      state.sunLight.position.set(sunX, Math.max(8, sunY), 22);
      const isWarm = hour < 8.5 || hour > 16.5;
      state.scene.background = new THREE.Color(isWarm ? 0xd9a074 : 0x9ecae8);
      state.scene.fog = new THREE.FogExp2(isWarm ? 0xd9a074 : 0x9ecae8, 0.0045);
      state.sunLight.color.setHex(isWarm ? 0xffb36b : 0xfff8eb);
      state.sunLight.intensity = isWarm ? 0.95 : 1.25;
      state.hemiLight.intensity = isWarm ? 0.65 : 0.85;
    }
    updateInteriorLights();
  }

  function updateInteriorLights() {
    const mult = state.lightsOn ? 1 : 0;
    state.groundLight.intensity = 0.85 * mult;
    state.firstFloorLight.intensity = 0.95 * mult;
  }

  // Detect which room the player is currently inside
  function detectCurrentRoom() {
    const x = state.pos.x;
    const z = state.pos.z;
    const floor = state.pos.y >= CFG.F1_Y - 1.0 ? 1 : 0;

    // Check specific non-hub rooms first, then hub hall, then exterior
    const rooms = Object.values(CFG.ROOMS).filter((r) => r.floor === floor && r.id !== "exterior");
    const nonHubs = rooms.filter((r) => !r.isHub);
    for (const r of nonHubs) {
      const b = r.bounds;
      if (x >= b.x1 && x <= b.x2 && z >= b.z1 && z <= b.z2) return r.id;
    }
    const hub = rooms.find((r) => r.isHub);
    if (hub) {
      const b = hub.bounds;
      if (x >= b.x1 && x <= b.x2 && z >= b.z1 && z <= b.z2) return hub.id;
    }
    return "exterior";
  }

  // Teleport smoothly to a room or custom position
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

  // Automatic Staircase Elevation while Walking
  function updateWalkElevation() {
    const x = state.pos.x;
    const z = state.pos.z;
    // Inside staircase flight zone (X: -4.5 to +6.5, Z: -1.0 to +4.0)
    if (x >= -4.6 && x <= 6.6 && z >= -1.0 && z <= 4.0) {
      const frac = Math.max(0, Math.min(1, (6.2 - x) / (6.2 - (-4.2))));
      const stairY = CFG.PLINTH_Y + (CFG.F1_Y - CFG.PLINTH_Y) * frac + CFG.EYE_HEIGHT;
      state.pos.y += (stairY - state.pos.y) * 0.22;
      return;
    }
    // Snap smoothly to Exterior, Ground, or First Floor (preserve loft heights if already elevated)
    const inHouse = x >= -21.5 && x <= 25.8 && z >= -15.0 && z <= 15.0;
    if (!inHouse && state.pos.y < CFG.F1_Y) {
      state.pos.y += (CFG.EYE_HEIGHT - state.pos.y) * 0.15;
    }
  }

  // Main Init
  function init() {
    const container = document.getElementById("canvas-container");
    if (typeof THREE === "undefined") {
      document.getElementById("loading-status").textContent = "Three.js CDN failed to load. Check internet connection.";
      return;
    }

    initMaterials();

    state.scene = new THREE.Scene();
    state.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.2, 260);

    state.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    state.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    state.renderer.setSize(window.innerWidth, window.innerHeight);
    state.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    state.renderer.toneMappingExposure = 1.08;
    container.appendChild(state.renderer.domElement);

    // Strict 4-Light Mobile-Safe Lighting Rig (Zero WebGL shader overflow!)
    state.hemiLight = new THREE.HemisphereLight(0xdfeeff, 0x56644c, 0.82);
    state.scene.add(state.hemiLight);

    state.sunLight = new THREE.DirectionalLight(0xfff6e5, 1.2);
    state.sunLight.position.set(45, 58, 22);
    state.scene.add(state.sunLight);

    state.groundLight = new THREE.PointLight(0xfff1dc, 0.85, 55);
    state.groundLight.position.set(-4, CFG.PLINTH_Y + 9.5, 0);
    state.scene.add(state.groundLight);

    state.firstFloorLight = new THREE.PointLight(0xfff3e2, 0.95, 58);
    state.firstFloorLight.position.set(-2, CFG.F1_Y + 9.5, 0);
    state.scene.add(state.firstFloorLight);

    buildForestAndCompound();
    buildHouseStructure();

    // Build All Reference-Video Rooms
    if (window.BuildGroundFloor) window.BuildGroundFloor(state.groundGroup, MAT, api);
    if (window.BuildFirstFloor) window.BuildFirstFloor(state.firstFloorGroup, MAT, api);

    updateSun(state.sunTime);

    window.addEventListener("resize", () => {
      state.camera.aspect = window.innerWidth / window.innerHeight;
      state.camera.updateProjectionMatrix();
      state.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Raycast tap/click handler on Canvas
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0, downY = 0, dragging = false;

    const dom = state.renderer.domElement;
    dom.addEventListener("pointerdown", (e) => {
      downX = e.clientX; downY = e.clientY; dragging = true;
    });
    dom.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - downX;
      const dy = e.clientY - downY;
      downX = e.clientX; downY = e.clientY;
      if (state.mode === "walk") {
        state.yaw -= dx * 0.0045;
        state.pitch = Math.max(-1.15, Math.min(1.15, state.pitch - dy * 0.004));
      } else {
        state.orbitAngle -= dx * 0.006;
        state.orbitPitch = Math.max(0.18, Math.min(1.42, state.orbitPitch + dy * 0.005));
      }
    });
    dom.addEventListener("pointerup", (e) => {
      dragging = false;
    });
    dom.addEventListener("click", (e) => {
      const rect = dom.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, state.camera);
      const hits = raycaster.intersectObjects(state.raycastTargets, false);
      if (hits.length > 0 && hits[0].distance < 26) {
        const key = hits[0].object.userData.interactiveKey;
        if (key) toggleInteractive(key);
      }
    });
    dom.addEventListener("wheel", (e) => {
      if (state.mode === "orbit") {
        state.orbitDist = Math.max(16, Math.min(85, state.orbitDist + e.deltaY * 0.03));
      }
    }, { passive: true });

    // Keyboard WASD support for desktop testing
    const keys = {};
    window.addEventListener("keydown", (e) => { keys[e.code] = true; });
    window.addEventListener("keyup", (e) => { keys[e.code] = false; });

    // Start Animation Loop
    let lastTime = performance.now();
    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (state.mode === "walk") {
        let fwd = -state.joyY + (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
        let strafe = state.joyX + (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
        if (Math.abs(fwd) > 0.01 || Math.abs(strafe) > 0.01) {
          const speed = 11.5 * dt;
          const sinY = Math.sin(state.yaw);
          const cosY = Math.cos(state.yaw);
          state.pos.x += (-sinY * fwd + cosY * strafe) * speed;
          state.pos.z += (-cosY * fwd - sinY * strafe) * speed;
          // Keep inside forest bounds
          state.pos.x = Math.max(-52, Math.min(52, state.pos.x));
          state.pos.z = Math.max(-52, Math.min(52, state.pos.z));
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

      // Animate interactive doors, drawers, curtains, shower seats, water
      for (let i = 0; i < state.animatedItems.length; i++) {
        const item = state.animatedItems[i];
        item.fn(item.entry.isOpen, dt);
      }

      // Detect room changes for Context-Aware Navigation UI
      const detected = detectCurrentRoom();
      if (detected !== state.currentRoomId) {
        state.currentRoomId = detected;
        if (window.AppUI) window.AppUI.onRoomChanged(detected);
      }
      if (window.AppUI) window.AppUI.drawMinimap();

      state.renderer.render(state.scene, state.camera);
    }
    requestAnimationFrame(animate);

    // Hide loading screen smoothly
    const loader = document.getElementById("loading-screen");
    if (loader) {
      loader.classList.add("fade-out");
      setTimeout(() => loader.remove(), 500);
    }
    if (window.AppUI) window.AppUI.init();
  }

  const api = {
    state,
    MAT,
    addBox,
    registerInteractive,
    toggleInteractive,
    createHingedLeaf,
    createSlidingPart,
    updateSun,
    updateInteriorLights,
    goToRoom,
    init
  };
  return api;
})();
