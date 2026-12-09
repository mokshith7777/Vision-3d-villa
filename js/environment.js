import * as THREE from 'three';

export function buildEnvironment(scene, renderer) {
  const animatedFoliage = [];

  const skyGeo = new THREE.SphereGeometry(260, 32, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color('#4d5f82') },
      midColor: { value: new THREE.Color('#df9c76') },
      horizonColor: { value: new THREE.Color('#ffd39b') },
      sunDir: { value: new THREE.Vector3(-0.82, 0.16, -0.55).normalize() }
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      uniform vec3 sunDir;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.28, h));
        col = mix(col, topColor, smoothstep(0.22, 0.82, h));
        float sunAmt = max(dot(dir, sunDir), 0.0);
        col += vec3(1.0, 0.82, 0.55) * pow(sunAmt, 24.0) * 0.65;
        col += vec3(1.0, 0.94, 0.80) * pow(sunAmt, 260.0) * 1.1;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const sky = new THREE.Mesh(skyGeo, skyMat);
  scene.add(sky);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(skyGeo.clone(), skyMat.clone()));
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;
  pmrem.dispose();

  scene.fog = new THREE.FogExp2('#d9b092', 0.0046);

  const seaMat = new THREE.MeshStandardMaterial({
    color: '#466d7e',
    roughness: 0.22,
    metalness: 0.55
  });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(520, 520, 48, 48), seaMat);
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(-140, -14, -60);
  scene.add(sea);

  const hillMat = new THREE.MeshStandardMaterial({
    color: '#5b634b',
    roughness: 0.95
  });
  const headlandConfigs = [
    { pos: [-52, -9, -36], scale: [28, 12, 22] },
    { pos: [-78, -8, -74], scale: [40, 16, 28] },
    { pos: [-38, -7, -96], scale: [46, 20, 32] },
    { pos: [26, -3, -24], scale: [34, 14, 28] },
    { pos: [16, -6.5, 16], scale: [26, 7, 22] }
  ];
  for (const h of headlandConfigs) {
    const geo = new THREE.DodecahedronGeometry(1, 2);
    const mesh = new THREE.Mesh(geo, hillMat);
    mesh.position.set(...h.pos);
    mesh.scale.set(...h.scale);
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  const groundSlope = new THREE.Mesh(
    new THREE.BoxGeometry(46, 12, 42),
    new THREE.MeshStandardMaterial({ color: '#6b6352', roughness: 0.96 })
  );
  groundSlope.position.set(6, -6.05, -2);
  groundSlope.receiveShadow = true;
  scene.add(groundSlope);

  const oliveGroup = createOliveTree();
  oliveGroup.position.set(10.8, 1.0, 5.2);
  scene.add(oliveGroup);
  animatedFoliage.push(oliveGroup);

  const leftOlive = createOliveTree(0.75);
  leftOlive.position.set(-9.5, 1.1, -3.5);
  scene.add(leftOlive);
  animatedFoliage.push(leftOlive);

  const sago = createSagoPalm();
  sago.position.set(1.8, 1.55, 5.1);
  scene.add(sago);
  animatedFoliage.push(sago);

  const lavenderSpots = [
    [-2.5, 0.25, 10.6], [-4.2, 0.15, 9.8], [6.6, 0.85, 9.6],
    [8.2, 0.9, 8.8], [9.8, 0.95, 7.6], [4.9, 0.6, 10.2],
    [-8.5, 0.4, 5.2], [-10.2, 0.2, 2.2], [0.6, 1.5, 5.8],
    [3.1, 1.5, 4.9], [6.2, 4.4, -1.8], [8.5, 4.4, -1.8]
  ];
  for (const [x, y, z] of lavenderSpots) {
    const bush = createLavenderBush();
    bush.position.set(x, y, z);
    scene.add(bush);
    animatedFoliage.push(bush);
  }

  const potPositions = [
    [1.8, 1.35, -0.5, '#c63b6d'],
    [4.6, 1.35, -0.2, '#6c8b48'],
    [7.2, 1.35, 0.1, '#c63b6d'],
    [-6.6, 1.35, 0.8, '#6c8b48']
  ];
  for (const [x, y, z, bloomColor] of potPositions) {
    const pot = createTerracottaPlanter(bloomColor);
    pot.position.set(x, y, z);
    scene.add(pot);
  }

  return { sea, animatedFoliage };
}

function createOliveTree(scale = 1) {
  const g = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: '#6b6154', roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#6b775c', roughness: 0.85 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, 2.4, 8), barkMat);
  trunk.position.y = 1.1;
  trunk.rotation.z = 0.08;
  trunk.castShadow = true;
  g.add(trunk);

  const branches = [
    [-0.7, 2.5, 0.2, 0.45, 0.3],
    [0.8, 2.6, -0.3, -0.5, -0.2],
    [0.1, 2.8, 0.7, 0.2, 0.5],
    [-0.4, 2.7, -0.7, 0.3, -0.4]
  ];
  for (const [x, y, z, rx, rz] of branches) {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, 1.6, 6), barkMat);
    br.position.set(x * 0.55, y - 0.5, z * 0.55);
    br.rotation.set(rx, 0, rz);
    br.castShadow = true;
    g.add(br);

    const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 1), leafMat);
    canopy.position.set(x * 1.15, y + 0.35, z * 1.15);
    canopy.scale.set(1.25, 0.72, 1.15);
    canopy.castShadow = true;
    g.add(canopy);
  }

  const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35, 1), leafMat);
  crown.position.set(0, 3.4, 0);
  crown.scale.set(1.35, 0.75, 1.25);
  crown.castShadow = true;
  g.add(crown);

  g.scale.setScalar(scale);
  return g;
}

function createSagoPalm() {
  const g = new THREE.Group();
  const frondMat = new THREE.MeshStandardMaterial({
    color: '#3f5f35',
    roughness: 0.75,
    side: THREE.DoubleSide
  });
  const base = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 8, 6),
    new THREE.MeshStandardMaterial({ color: '#5c4b3b', roughness: 0.95 })
  );
  g.add(base);

  const count = 14;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.45, 4), frondMat);
    frond.position.set(Math.cos(angle) * 0.65, 0.42, Math.sin(angle) * 0.65);
    frond.rotation.z = -Math.PI * 0.34;
    frond.rotation.y = -angle;
    frond.castShadow = true;
    g.add(frond);
  }
  return g;
}

function createLavenderBush() {
  const g = new THREE.Group();
  const foliage = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.68, 1),
    new THREE.MeshStandardMaterial({ color: '#52624a', roughness: 0.92 })
  );
  foliage.scale.set(1.25, 0.65, 1.15);
  foliage.position.y = 0.32;
  g.add(foliage);

  const bloomMat = new THREE.MeshStandardMaterial({ color: '#846ca6', roughness: 0.85 });
  for (let i = 0; i < 8; i++) {
    const spike = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.42, 5), bloomMat);
    const a = (i / 8) * Math.PI * 2;
    spike.position.set(Math.cos(a) * 0.38, 0.68, Math.sin(a) * 0.38);
    spike.rotation.z = Math.cos(a) * 0.25;
    spike.rotation.x = Math.sin(a) * 0.25;
    g.add(spike);
  }
  return g;
}

function createTerracottaPlanter(bloomColor) {
  const g = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: '#b56a46', roughness: 0.82 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.56, 12), potMat);
  pot.position.y = 0.28;
  pot.castShadow = true;
  g.add(pot);

  const bush = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.42, 1),
    new THREE.MeshStandardMaterial({ color: bloomColor, roughness: 0.85 })
  );
  bush.position.y = 0.82;
  bush.castShadow = true;
  g.add(bush);
  return g;
}
