/**
 * Vision 3D Villa v3 Engine:
 *   - 100% Preserved Villa Geometry, Rooms, Stairs, Pool & Outdoor Bath Pavilion
 *   - Real Human Eye-Level First-Person Camera (5'6" / 1.68m default, adjustable)
 *   - Natural Walking Head-Bob, Smooth Acceleration/Deceleration, Smooth Look Damping
 *   - Physically Accurate Capsule Collision (js/collision.js)
 *   - Photorealistic PMREM Reflections, Adaptive Soft Shadows & Mobile Quality Scaling
 */
window.AppEngine = (function () {
  const CFG = window.VILLA_CONFIG;
  let MAT = {};

  const state = {
    scene: null,
    camera: null,
    renderer: null,
    pmremGen: null,
    envRT: null,
    mode: "walk",
    cameraView: "third",
    avatar: null,
    avatarClock: 0,
    avatarSleeping: false,
    avatarClimbing: false,
    avatarSleepAnchor: null,
    sunTime: 10.5,
    lightsOn: true,
    exposure: 1.10,
    quality: "auto",
    currentRoomId: "g_hall",

    // Human First-Person Camera Parameters
    eyeHeight: CFG.EYE_HEIGHT, // 5.5 ft (5'6" / 1.68m)
    sensitivity: 1.0,
    walkSpeed: 1.0,
    headBobEnabled: true,

    // Physical walk state (feet position + velocity + head-bob phase)
    feetPos: new THREE.Vector3(8.0, CFG.PLINTH_Y, -2.0),
    vel: new THREE.Vector3(0, 0, 0),
    pos: new THREE.Vector3(8.0, CFG.PLINTH_Y + CFG.EYE_HEIGHT, -2.0),
    yaw: Math.PI * 0.65,
    pitch: -0.04,
    targetYaw: Math.PI * 0.65,
    targetPitch: -0.04,
    bobPhase: 0,
    bobAmp: 0,
    joyX: 0,
    joyY: 0,\n    touchSprint: false,

    // Orbit camera state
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
    // Enable architectural shadows on structural & furniture geometry (skip glowing LEDs/water)
    const isLightOrGlass = mat === MAT.ledWarm || mat === MAT.ledCool || mat === MAT.ledPool || mat === MAT.water;
    if (!isLightOrGlass) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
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

  // Procedural Sky/Ground PMREM Environment for Realistic PBR Reflections
  function buildEnvironmentMap(skyHex, groundHex) {
    if (!state.pmremGen) return;
    if (state.envRT) state.envRT.dispose();
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(skyHex);
    const hemi = new THREE.HemisphereLight(skyHex, groundHex, 1.4);
    envScene.add(hemi);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.MeshBasicMaterial({ color: groundHex })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -4;
    envScene.add(floor);
    state.envRT = state.pmremGen.fromScene(envScene, 0.04);
    state.scene.environment = state.envRT.texture;
  }

  // Adaptive Quality Scaling for Desktop & Android Mobile Hardware
  function applyQuality(tier) {
    state.quality = tier;
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const resolved = tier === "auto" ? (isMobile ? "medium" : "high") : tier;

    if (resolved === "high") {
      state.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.0));
      state.renderer.shadowMap.enabled = true;
      state.sunLight.castShadow = true;
      state.sunLight.shadow.mapSize.set(2048, 2048);
      state.sunLight.shadow.radius = 5;
    } else if (resolved === "medium") {
      state.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
      state.renderer.shadowMap.enabled = true;
      state.sunLight.castShadow = true;
      state.sunLight.shadow.mapSize.set(1024, 1024);
      state.sunLight.shadow.radius = 3;
    } else {
      state.renderer.setPixelRatio(1.0);
      state.renderer.shadowMap.enabled = false;
      state.sunLight.castShadow = false;
    }
    if (state.sunLight.shadow.map) {
      state.sunLight.shadow.map.dispose();
      state.sunLight.shadow.map = null;
    }
    state.renderer.shadowMap.needsUpdate = true;
  }

  // ==================== 100% PRESERVED VILLA GEOMETRY ====================
  function buildOpenLand() {
    const env = new THREE.Group();
    state.scene.add(env);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(460, 460), MAT.land);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    env.add(ground);

    addBox(env, 92, 0.14, 96, MAT.driveway, 4, 0.07, 14);
    addBox(env, 85, 0.12, 18, MAT.driveway, 88, 0.06, 0);

    const cH = 5.2;
    addBox(env, 98, cH, 0.65, MAT.wallWarm, 3, cH / 2, -34);
    addBox(env, 98, cH, 0.65, MAT.wallWarm, 3, cH / 2, 62);
    addBox(env, 0.65, cH, 96, MAT.wallWarm, -46, cH / 2, 14);
    addBox(env, 0.65, cH, 24, MAT.wallWarm, 52, cH / 2, -22);
    addBox(env, 0.65, cH, 52, MAT.wallWarm, 52, cH / 2, 36);
    [-10, 10].forEach((z) => {
      addBox(env, 1.6, 6.8, 1.6, MAT.plinth, 52, 3.4, z);
      addBox(env, 0.85, 0.5, 0.85, MAT.ledWarm, 52, 7.05, z);
    });
  }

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

    addBox(state.groundGroup, 64, gY, 44, MAT.plinth, 0, gY / 2, 0);
    addBox(state.groundGroup, 63.4, 0.14, 43.4, MAT.marble, 0, gY + 0.07, 0);

    for (let i = 0; i < 3; i++) {
      addBox(state.groundGroup, 1.8, 0.45, 14, MAT.marble, 32.8 + i * 1.4, gY - 0.25 - i * 0.48, 0);
      addBox(state.groundGroup, 12, 0.45, 1.8, MAT.travertine, 8, gY - 0.25 - i * 0.48, 22.8 + i * 1.4);
    }

    const hG = f1Y - gY;
    const midG = gY + hG / 2;
    addBox(state.groundGroup, 64, hG, 0.6, MAT.wall, 0, midG, -22);
    addBox(state.groundGroup, 0.6, hG, 44, MAT.wall, -32, midG, 0);
    addBox(state.groundGroup, 34, hG, 0.6, MAT.wall, -15, midG, 22);
    addBox(state.groundGroup, 18, hG, 0.6, MAT.wall, 23, midG, 22);
    addBox(state.groundGroup, 12, 3.0, 0.6, MAT.wall, 8, gY + hG - 1.5, 22);
    addBox(state.groundGroup, 0.6, hG, 16, MAT.wall, 32, midG, -14);
    addBox(state.groundGroup, 0.6, hG, 16, MAT.wall, 32, midG, 14);
    addBox(state.groundGroup, 0.6, 3.0, 12, MAT.wall, 32, gY + hG - 1.5, 0);

    const slabH = 0.6;
    addBox(state.firstFloorGroup, 45.5, slabH, 44, MAT.marble, 9.25, f1Y - slabH / 2, 0);
    addBox(state.firstFloorGroup, 18.5, slabH, 22, MAT.marble, -22.75, f1Y - slabH / 2, -11);
    addBox(state.firstFloorGroup, 18.5, slabH, 17.2, MAT.marble, -22.75, f1Y - slabH / 2, 13.4);
    addBox(state.firstFloorGroup, 4.0, slabH, 4.8, MAT.marble, -30, f1Y - slabH / 2, 2.4);

    addBox(state.firstFloorGroup, 7.2, 0.5, 44, MAT.teak, 35.6, f1Y - 0.25, 0);
    addBox(state.firstFloorGroup, 0.14, 3.5, 44, MAT.glass, 39.1, f1Y + 1.75, 0);
    addBox(state.firstFloorGroup, 0.2, 0.16, 44, MAT.metalBlack, 39.1, f1Y + 3.55, 0);
    addBox(state.firstFloorGroup, 7.2, 3.5, 0.14, MAT.glass, 35.6, f1Y + 1.75, -21.95);
    addBox(state.firstFloorGroup, 7.2, 3.5, 0.14, MAT.glass, 35.6, f1Y + 1.75, 21.95);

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
      str.castShadow = true;
      str.receiveShadow = true;
      state.groundGroup.add(str);
    });
    addBox(state.firstFloorGroup, 14.5, 3.4, 0.12, MAT.glass, -20.75, f1Y + 1.7, 0);
    addBox(state.firstFloorGroup, 14.5, 0.16, 0.18, MAT.metalBlack, -20.75, f1Y + 3.45, 0);
    addBox(state.firstFloorGroup, 0.12, 3.4, 4.8, MAT.glass, -28, f1Y + 1.7, 2.4);
    addBox(state.firstFloorGroup, 0.18, 0.16, 4.8, MAT.metalBlack, -28, f1Y + 3.45, 2.4);

    addBox(state.groundGroup, 0.7, 20.0, 7.0, MAT.glass, -32, gY + 11.5, 0);
    addBox(state.groundGroup, 0.78, 0.25, 7.2, MAT.metalBlack, -32, gY + 21.5, 0);
    addBox(state.groundGroup, 0.78, 0.25, 7.2, MAT.metalBlack, -32, gY + 1.5, 0);

    const hF1 = rY - f1Y;
    const midF1 = f1Y + hF1 / 2;
    addBox(state.firstFloorGroup, 64, hF1, 0.6, MAT.wall, 0, midF1, -22);
    addBox(state.firstFloorGroup, 64, hF1, 0.6, MAT.wall, 0, midF1, 22);
    addBox(state.firstFloorGroup, 0.6, hF1, 18.5, MAT.wall, -32, midF1, -12.75);
    addBox(state.firstFloorGroup, 0.6, hF1, 18.5, MAT.wall, -32, midF1, 12.75);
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
      state.scene.fog = new THREE.FogExp2(0x0c1320, 0.0042);
      state.sunLight.intensity = 0.18;
      state.hemiLight.intensity = 0.36;
      buildEnvironmentMap(0x162238, 0x0b1018);
    } else {
      state.sunLight.position.set(Math.cos(angle) * 95, Math.max(18, Math.sin(angle) * 84), 34);
      const isWarm = hour < 8.5 || hour > 16.5;
      const skyHex = isWarm ? 0xdba57a : 0xa5d0ee;
      state.scene.background = new THREE.Color(skyHex);
      state.scene.fog = new THREE.FogExp2(skyHex, 0.0024);
      state.sunLight.color.setHex(isWarm ? 0xffb36b : 0xfff8eb);
      state.sunLight.intensity = isWarm ? 1.05 : 1.35;
      state.hemiLight.intensity = isWarm ? 0.72 : 0.90;
      buildEnvironmentMap(skyHex, 0x5c754d);
    }
    updateInteriorLights();
  }

  function updateInteriorLights() {
    const mult = state.lightsOn ? 1 : 0;
    state.groundLight.intensity = 0.92 * mult;
    state.firstFloorLight.intensity = 0.96 * mult;
  }

  function setExposure(val) {
    state.exposure = val;
    if (state.renderer) state.renderer.toneMappingExposure = val;
  }

  function detectCurrentRoom() {
    const x = state.feetPos.x, z = state.feetPos.z;
    const floor = state.feetPos.y >= CFG.F1_Y - 1.5 ? 1 : 0;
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
    state.feetPos.set(target.x, target.y, target.z);
    state.vel.set(0, 0, 0);
    state.pos.set(target.x, target.y + state.eyeHeight, target.z);
    if (typeof target.yaw === "number") {
      state.yaw = target.yaw;
      state.targetYaw = target.yaw;
    }
    state.pitch = -0.04;
    state.targetPitch = -0.04;
    if (window.AppUI) window.AppUI.onRoomChanged(detectCurrentRoom());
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
    state.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.18, 420);

    state.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    state.renderer.setSize(window.innerWidth, window.innerHeight);
    state.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    state.renderer.outputEncoding = THREE.sRGBEncoding;
    state.renderer.physicallyCorrectLights = true;
    state.renderer.gammaFactor = 2.2;
    state.renderer.toneMappingExposure = state.exposure;
    state.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    state.renderer.shadowMap.autoUpdate = true;
    container.appendChild(state.renderer.domElement);

    state.pmremGen = new THREE.PMREMGenerator(state.renderer);
    state.pmremGen.compileEquirectangularShader();

    // Handle Android mobile WebGL context loss/restore cleanly
    state.renderer.domElement.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    state.renderer.domElement.addEventListener("webglcontextrestored", () => {
      updateSun(state.sunTime);
    });

    // Strict 4-Light Mobile-Safe Lighting Rig (Only 1 Shadow Caster: Sun DirectionalLight)
    state.hemiLight = new THREE.HemisphereLight(0xe6f3ff, 0x627354, 0.88);
    state.scene.add(state.hemiLight);

    state.sunLight = new THREE.DirectionalLight(0xfff6e5, 1.32);
    state.sunLight.position.set(60, 78, 34);
    state.sunLight.shadow.camera.left = -65;
    state.sunLight.shadow.camera.right = 65;
    state.sunLight.shadow.camera.top = 65;
    state.sunLight.shadow.camera.bottom = -65;
    state.sunLight.shadow.camera.near = 10;
    state.sunLight.shadow.camera.far = 220;
    state.sunLight.shadow.bias = -0.0006;
    state.sunLight.shadow.normalBias = 0.04;
    state.scene.add(state.sunLight);

    state.groundLight = new THREE.PointLight(0xfff1dc, 0.92, 95);
    state.groundLight.position.set(-4, CFG.PLINTH_Y + 10.5, 4);
    state.scene.add(state.groundLight);

    state.firstFloorLight = new THREE.PointLight(0xfff3e2, 0.96, 95);
    state.firstFloorLight.position.set(-2, CFG.F1_Y + 10.5, 0);
    state.scene.add(state.firstFloorLight);

    buildOpenLand();
    buildVillaStructure();

    if (window.BuildGroundFloor) window.BuildGroundFloor(state.groundGroup, MAT, api);
    if (window.BuildFirstFloor) window.BuildFirstFloor(state.firstFloorGroup, MAT, api);
    if (window.BuildOutdoorPoolAndBaths) window.BuildOutdoorPoolAndBaths(state.outdoorGroup, MAT, api);

    // Build physically accurate Capsule Colliders from untouched Villa geometry
    state.avatar = window.VillaAvatar ? window.VillaAvatar.create(state.scene) : null;
    window.VillaCollision.buildFromScene(state.scene, state.interactives);

    applyQuality("auto");
    updateSun(state.sunTime);

    window.addEventListener("resize", () => {
      state.camera.aspect = window.innerWidth / window.innerHeight;
      state.camera.updateProjectionMatrix();
      state.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Smooth Touch-Drag + Desktop Mouse Look & Direct 3D Tap Interaction
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0, downY = 0, startX = 0, startY = 0, dragging = false;
    const dom = state.renderer.domElement;

    dom.addEventListener("pointerdown", (e) => {
      downX = startX = e.clientX;
      downY = startY = e.clientY;
      dragging = true;
    });
    dom.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - downX, dy = e.clientY - downY;
      downX = e.clientX; downY = e.clientY;
      const s = state.sensitivity;
      if (state.mode === "walk") {
        state.targetYaw -= dx * 0.0042 * s;
        state.targetPitch = Math.max(-1.35, Math.min(1.35, state.targetPitch - dy * 0.0038 * s));
      } else {
        state.orbitAngle -= dx * 0.006 * s;
        state.orbitPitch = Math.max(0.18, Math.min(1.42, state.orbitPitch + dy * 0.005 * s));
      }
    });
    dom.addEventListener("pointerup", (e) => {
      dragging = false;
      // Only trigger 3D object tap if finger/mouse didn't drag
      if (Math.hypot(e.clientX - startX, e.clientY - startY) < 8) {
        const rect = dom.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, state.camera);
        const hits = raycaster.intersectObjects(state.raycastTargets, false);
        if (hits.length > 0 && hits[0].distance < 34) {
          const key = hits[0].object.userData.interactiveKey;
          if (key) toggleInteractive(key);
        }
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

      if (MAT.poolWaterMap) {
        MAT.poolWaterMap.offset.x = (MAT.poolWaterMap.offset.x + dt * 0.035) % 1;
        MAT.poolWaterMap.offset.y = (MAT.poolWaterMap.offset.y + dt * 0.022) % 1;
      }

      if (state.mode === "walk") {
        // Smooth natural head rotation damping
        const rotLerp = Math.min(1, dt * 16);
        state.yaw += (state.targetYaw - state.yaw) * rotLerp;
        state.pitch += (state.targetPitch - state.pitch) * rotLerp;

        // Desired movement input (Mobile Joystick + Desktop WASD/Arrows)
        let fwd = -state.joyY + (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
        let strafe = state.joyX + (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
        const inputLen = Math.hypot(fwd, strafe);
        if (inputLen > 1) { fwd /= inputLen; strafe /= inputLen; }

        const sprintMult = (keys.ShiftLeft || keys.ShiftRight || state.touchSprint) ? 1.55 : 1.0;
        const maxSpeed = 10.5 * state.walkSpeed * sprintMult; // ~3.2 m/s natural human walking pace
        const sinY = Math.sin(state.yaw), cosY = Math.cos(state.yaw);
        const targetVx = (-sinY * fwd + cosY * strafe) * maxSpeed;
        const targetVz = (-cosY * fwd - sinY * strafe) * maxSpeed;

        // Realistic human acceleration & deceleration inertia
        const accel = inputLen > 0.02 ? 10.0 : 12.0;
        const velLerp = Math.min(1, dt * accel);
        state.vel.x += (targetVx - state.vel.x) * velLerp;
        state.vel.z += (targetVz - state.vel.z) * velLerp;

        // Integrate horizontal movement & resolve Capsule Collision
        const nextX = state.feetPos.x + state.vel.x * dt;
        const nextZ = state.feetPos.z + state.vel.z * dt;
        const resolved = window.VillaCollision.resolveHorizontal(
          nextX, nextZ, state.feetPos.y, state.eyeHeight, state.interactives
        );
        state.feetPos.x = resolved.x;
        state.feetPos.z = resolved.z;

        // Smooth floor & staircase elevation solver
        const targetFeetY = window.VillaCollision.getFloorHeight(state.feetPos.x, state.feetPos.z, state.feetPos.y);
        state.feetPos.y += (targetFeetY - state.feetPos.y) * Math.min(1, dt * 14);

        // Subtle, natural human walking head-bob (decays to 0 when standing still)
        const horizSpeed = Math.hypot(state.vel.x, state.vel.z);
        const targetBobAmp = (state.headBobEnabled && horizSpeed > 0.4)
          ? Math.min(1, horizSpeed / 10.5) * 0.14
          : 0;
        state.bobAmp += (targetBobAmp - state.bobAmp) * Math.min(1, dt * 10);
        if (horizSpeed > 0.3) state.bobPhase += dt * (7.2 + horizSpeed * 0.25);

        const bobY = Math.sin(state.bobPhase) * state.bobAmp;
        const bobX = Math.cos(state.bobPhase * 0.5) * state.bobAmp * 0.35;

        state.pos.set(
          state.feetPos.x + cosY * bobX,
          state.feetPos.y + state.eyeHeight + bobY,
          state.feetPos.z - sinY * bobX
        );

        if (state.cameraView === "first" && !state.avatarSleeping) {
          state.camera.position.copy(state.pos);
          state.camera.rotation.order = "YXZ";
          state.camera.rotation.y = state.yaw;
          state.camera.rotation.x = state.pitch;
        }
      } else {
        const cx = state.orbitTarget.x + Math.cos(state.orbitAngle) * Math.cos(state.orbitPitch) * state.orbitDist;
        const cy = state.orbitTarget.y + Math.sin(state.orbitPitch) * state.orbitDist;
        const cz = state.orbitTarget.z + Math.sin(state.orbitAngle) * Math.cos(state.orbitPitch) * state.orbitDist;
        state.camera.position.set(cx, cy, cz);
        state.camera.lookAt(state.orbitTarget);
      }

      state.avatarClock += dt;
      if (state.avatar) {
        const avatarPos = state.avatarSleeping && state.avatarSleepAnchor ? state.avatarSleepAnchor.position : state.feetPos;
        const avatarYaw = state.avatarSleeping && state.avatarSleepAnchor ? state.avatarSleepAnchor.yaw : state.yaw;
        state.avatar.update(avatarPos, avatarYaw, Math.hypot(state.vel.x, state.vel.z), state.avatarClock);
        if (state.cameraView === "third" || state.avatarSleeping) {
          const distance = state.avatarSleeping ? 5.2 : 5.8;
          const height = state.avatarSleeping ? 2.4 : 2.7;
          state.camera.position.set(avatarPos.x + Math.sin(avatarYaw) * distance, avatarPos.y + height, avatarPos.z + Math.cos(avatarYaw) * distance);
          state.camera.lookAt(avatarPos.x, avatarPos.y + (state.avatarSleeping ? 0.75 : 1.25), avatarPos.z);
        }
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

  function toggleAvatarView() {
    state.cameraView = state.cameraView === "first" ? "third" : "first";
    if (state.avatarSleeping && state.cameraView === "first") state.cameraView = "third";
    return state.cameraView;
  }

  function toggleAvatarPose() {
    if (!state.avatar) return false;
    if (state.avatarSleeping) {
      state.avatarSleeping = false;
      state.avatar.setPose("climb");
      state.cameraView = "third";
      const path = (state.avatarClimbPath || []).slice().reverse();
      if (!path.length) {
        state.avatarSleepAnchor = null;
        state.avatar.setPose("stand");
        return false;
      }
      let segment = 0, progress = 0;
      function descendFrame() {
        const from = segment === 0 ? state.avatarSleepAnchor.position : path[segment - 1];
        const to = path[segment];
        progress += 0.055;
        state.feetPos.lerpVectors(from, to, Math.min(1, progress));
        if (progress >= 1) {
          segment++; progress = 0;
          if (segment >= path.length) {
            state.feetPos.copy(path[path.length - 1]);
            state.avatarSleepAnchor = null;
            state.avatarClimbPath = null;
            state.avatar.setPose("stand");
            const actionBtn = document.getElementById("btn-avatar-pose");
            if (actionBtn) { actionBtn.textContent = "🛏 Climb onto bed"; actionBtn.disabled = false; }
            if (window.AppUI) window.AppUI.showToast("Back on the bedroom floor");
            return;
          }
        }
        requestAnimationFrame(descendFrame);
      }
      requestAnimationFrame(descendFrame);
      return false;
    }
    if (state.avatarClimbing) return false;

    const floorY = window.VILLA_CONFIG.PLINTH_Y;
    const firstY = window.VILLA_CONFIG.F1_Y;
    const beds = {
      // NW ground suite: 7.7-unit loft mattress. Approach the visible six-step ladder.
      g_bed1: {
        climb: [
          new THREE.Vector3(-24.45, floorY, -7.3),
          new THREE.Vector3(-24.45, floorY + 1.1, -7.3),
          new THREE.Vector3(-24.45, floorY + 2.22, -7.3),
          new THREE.Vector3(-24.45, floorY + 3.34, -7.3),
          new THREE.Vector3(-24.45, floorY + 4.46, -7.3),
          new THREE.Vector3(-24.45, floorY + 5.58, -7.3),
          new THREE.Vector3(-24.45, floorY + 6.7, -7.3),
          new THREE.Vector3(-26.0, floorY + 7.75, -9.1)
        ],
        bed: new THREE.Vector3(-27.8, floorY + 8.15, -10.7), yaw: Math.PI
      },
      // SW ground master: 90 cm platform, with pull-out step drawers at its side.
      g_bed2: {
        climb: [
          new THREE.Vector3(-20.6, floorY, 10.9),
          new THREE.Vector3(-20.6, floorY + 0.45, 10.9),
          new THREE.Vector3(-20.6, floorY + 0.95, 10.9),
          new THREE.Vector3(-22.2, floorY + 1.5, 10.0)
        ],
        bed: new THREE.Vector3(-26.0, floorY + 3.9, 11.1), yaw: Math.PI
      },
      // First-floor NW dual pod platform.
      f1_bed1: {
        climb: [
          new THREE.Vector3(-24.0, firstY, -12.0),
          new THREE.Vector3(-24.0, firstY + 0.65, -12.0),
          new THREE.Vector3(-24.0, firstY + 1.3, -12.0),
          new THREE.Vector3(-26.0, firstY + 2.35, -10.0)
        ],
        bed: new THREE.Vector3(-27.8, firstY + 2.8, -9.7), yaw: Math.PI
      },
      // First-floor mezzanine bed: use the four visible pull-out storage steps.
      f1_bed2: {
        climb: [
          new THREE.Vector3(-15.2, firstY, 11.1),
          new THREE.Vector3(-15.2, firstY + 1.5, 11.1),
          new THREE.Vector3(-15.2, firstY + 3.0, 12.35),
          new THREE.Vector3(-15.2, firstY + 4.5, 13.6),
          new THREE.Vector3(-18.0, firstY + 6.0, 15.0),
          new THREE.Vector3(-24.5, firstY + 7.35, 16.9)
        ],
        bed: new THREE.Vector3(-26.8, firstY + 7.55, 16.9), yaw: Math.PI
      }
    };
    const route = beds[state.currentRoomId];
    if (!route) {
      if (window.AppUI) window.AppUI.showToast("This bed interaction is not configured for this room yet");
      return false;
    }
    const dx = state.feetPos.x - route.climb[0].x;
    const dz = state.feetPos.z - route.climb[0].z;
    if (Math.hypot(dx, dz) > 4.2) {
      if (window.AppUI) window.AppUI.showToast("Move beside the bed steps, then tap Climb onto bed");
      return false;
    }
    state.avatarClimbing = true;
    const actionBtn = document.getElementById("btn-avatar-pose");
    if (actionBtn) { actionBtn.textContent = "🪜 Climbing…"; actionBtn.disabled = true; }
    state.avatarClimbPath = [state.feetPos.clone()].concat(route.climb);
    state.cameraView = "third";
    state.vel.set(0, 0, 0);
    state.avatar.setPose("climb");
    const start = state.feetPos.clone();
    const points = [start].concat(route.climb);
    let segment = 0, progress = 0;
    function climbFrame() {
      if (!state.avatarClimbing) return;
      const from = points[segment], to = points[segment + 1];
      progress += 0.055;
      const t = Math.min(1, progress);
      state.feetPos.lerpVectors(from, to, t);
      if (t >= 1) {
        segment++; progress = 0;
        if (segment >= points.length - 1) {
          state.avatarClimbing = false;
          state.avatarSleepAnchor = { position: route.bed, yaw: route.yaw };
          state.avatarSleeping = true;
          state.avatar.setPose("sleep");
          const actionBtn = document.getElementById("btn-avatar-pose");
          if (actionBtn) { actionBtn.textContent = "↗ Get Up"; actionBtn.disabled = false; }
          if (window.AppUI) window.AppUI.showToast("On the mattress — resting");
          return;
        }
      }
      requestAnimationFrame(climbFrame);
    }
    requestAnimationFrame(climbFrame);
    return "climbing";
  }

  const api = {
    state, MAT, addBox, registerInteractive, toggleInteractive,
    createHingedLeaf, createSlidingPart, updateSun, updateInteriorLights,
    setExposure, applyQuality, goToRoom, toggleAvatarView, toggleAvatarPose, init
  };
  return api;
})();
