/** Procedural articulated visitor avatar for the villa walkthrough. */
window.VillaAvatar = (function () {
  function create(scene) {
    const root = new THREE.Group();
    const skin = new THREE.MeshStandardMaterial({ color: 0xc58f6d, roughness: 0.82 });
    const shirt = new THREE.MeshStandardMaterial({ color: 0x263c4b, roughness: 0.78 });
    const pants = new THREE.MeshStandardMaterial({ color: 0x202833, roughness: 0.9 });
    const shoe = new THREE.MeshStandardMaterial({ color: 0x111820, roughness: 0.86 });
    const make = (geometry, material, parent, x, y, z) => {
      const m = new THREE.Mesh(geometry, material);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
    };
    const sphere = (parent, material, x, y, z, sx, sy, sz) => {
      const m = make(new THREE.SphereGeometry(1, 14, 12), material, parent, x, y, z);
      m.scale.set(sx, sy, sz); return m;
    };
    const torso = make(new THREE.CylinderGeometry(0.34, 0.34, 0.95, 14), shirt, root, 0, 1.12, 0);
    sphere(root, skin, 0, 1.88, 0, 0.23, 0.27, 0.23);
    const legPivots = [], armPivots = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group(); leg.position.set(side * 0.17, 0.78, 0); root.add(leg); legPivots.push(leg);
      make(new THREE.CylinderGeometry(0.105, 0.105, 0.62, 10), pants, leg, 0, -0.29, 0);
      make(new THREE.BoxGeometry(0.22, 0.12, 0.38), shoe, leg, 0, -0.62, -0.08);
      const arm = new THREE.Group(); arm.position.set(side * 0.39, 1.48, 0); root.add(arm); armPivots.push(arm);
      make(new THREE.CylinderGeometry(0.085, 0.085, 0.62, 10), shirt, arm, 0, -0.28, 0);
      sphere(arm, skin, 0, -0.58, 0, 0.09, 0.12, 0.09);
    }
    // Neck and simple hair cap keep the silhouette readable on mobile.
    make(new THREE.CylinderGeometry(0.09, 0.1, 0.16, 10), skin, root, 0, 1.67, 0);
    sphere(root, new THREE.MeshStandardMaterial({ color: 0x202027, roughness: 1 }), 0, 2.06, -0.035, 0.235, 0.12, 0.24);
    root.scale.setScalar(2.15);
    scene.add(root);
    let pose = "stand";
    function update(position, yaw, speed, time) {
      root.position.copy(position); root.rotation.y = yaw;
      if (pose === "climb") {
        root.rotation.z = 0;
        legPivots.forEach((p, i) => { p.rotation.x = Math.sin(time * 9 + (i ? Math.PI : 0)) * 0.62; });
        armPivots.forEach((p, i) => { p.rotation.x = -0.9 + Math.sin(time * 9 + (i ? Math.PI : 0)) * 0.35; });
        return;
      }
      if (pose === "sleep") {
        root.rotation.z = -Math.PI / 2;
        root.position.y += 0.35;
        torso.rotation.z = 0;
        legPivots.forEach((p, i) => { p.rotation.x = 0.08 * (i ? 1 : -1); p.rotation.z = 0; });
        armPivots.forEach((p) => { p.rotation.x = 0.15; p.rotation.z = 0.45; });
        return;
      }
      root.rotation.z = 0;
      const stride = Math.min(0.72, speed * 0.075);
      legPivots.forEach((p, i) => { p.rotation.x = Math.sin(time * 8 + (i ? Math.PI : 0)) * stride; });
      armPivots.forEach((p, i) => { p.rotation.x = -Math.sin(time * 8 + (i ? Math.PI : 0)) * stride * 0.72; });
    }
    function setPose(next) { pose = next === "sleep" || next === "climb" ? next : "stand"; }
    return { root, update, setPose, getPose: () => pose };
  }
  return { create };
})();