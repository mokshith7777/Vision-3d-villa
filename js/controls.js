import * as THREE from 'three';

export const PRESETS = {
  hero:     { pos: [6.5, 4.2, 15.8],   look: [0.5, 2.6, -1.5],  t: 0.0 },
  pool:     { pos: [-1.4, 2.8, 7.2],   look: [-4.8, 1.3, 3.2],  t: 0.24 },
  lounge:   { pos: [5.4, 2.7, 4.8],    look: [9.0, 2.1, 1.4],   t: 0.42 },
  interior: { pos: [0.8, 2.95, -1.8],  look: [-2.2, 2.2, -5.4], t: 0.62 },
  kitchen:  { pos: [7.4, 2.95, -2.2],  look: [4.4, 2.3, -6.2],  t: 0.72 },
  master:   { pos: [4.6, 6.45, -3.2],  look: [1.6, 5.6, -7.0],  t: 0.92 },
  spa:      { pos: [6.4, 6.45, -2.8],  look: [7.8, 5.5, -5.8],  t: 0.98 }
};

const CINEMA_SHOTS = [
  { t: 0.0,  label: '01 / Golden Hour Arrival' },
  { t: 0.18, label: '02 / Ascending Travertine Steps' },
  { t: 0.36, label: '03 / Curved Infinity Pool Edge' },
  { t: 0.52, label: '04 / Olive Tree & Timber Pergola' },
  { t: 0.70, label: '05 / Inside the Great Room' },
  { t: 0.88, label: '06 / Upper Master Suite & Sunset Loggia' }
];

export class WalkthroughController {
  constructor(camera, domElement, ui) {
    this.camera = camera;
    this.dom = domElement;
    this.ui = ui;

    this.mode = 'cinema';
    this.progress = 0;
    this.targetProgress = 0;
    this.autoFilm = false;

    this.posCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(6.8, 4.3, 15.6),
      new THREE.Vector3(4.1, 2.1, 9.6),
      new THREE.Vector3(3.6, 2.85, 5.2),
      new THREE.Vector3(-0.6, 2.75, 4.2),
      new THREE.Vector3(4.6, 2.8, 2.5),
      new THREE.Vector3(-0.8, 2.85, -2.2),
      new THREE.Vector3(5.8, 2.9, -4.4),
      new THREE.Vector3(7.6, 6.35, -4.6),
      new THREE.Vector3(2.8, 6.45, -3.5),
      new THREE.Vector3(-3.2, 6.4, -2.8)
    ]);

    this.lookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.4, 2.6, -1.6),
      new THREE.Vector3(1.8, 2.4, 1.5),
      new THREE.Vector3(-3.2, 1.6, 3.2),
      new THREE.Vector3(-6.2, 1.4, -1.5),
      new THREE.Vector3(2.5, 2.8, -3.0),
      new THREE.Vector3(1.6, 2.6, -6.5),
      new THREE.Vector3(8.5, 4.5, -5.0),
      new THREE.Vector3(4.2, 6.0, -5.2),
      new THREE.Vector3(-4.5, 5.0, -2.5),
      new THREE.Vector3(-18.0, 3.2, -4.5)
    ]);

    this.yaw = 0.35;
    this.pitch = -0.08;
    this.keys = {};
    this.joyMove = { x: 0, y: 0 };
    this.joyLook = { x: 0, y: 0 };
    this.bobPhase = 0;
    this.isDragging = false;
    this.lastPointer = { x: 0, y: 0 };

    this.bindInputs();
    this.applyPreset('hero');
  }

  setMode(mode) {
    this.mode = mode;
    this.autoFilm = false;
    this.ui.btnAutoFilm.classList.remove('playing');
    this.ui.btnAutoFilm.textContent = '▶ Auto-Film';
    this.ui.cinemaHud.hidden = mode !== 'cinema';
    this.ui.walkHud.hidden = mode !== 'walk';
    this.ui.btnCinema.classList.toggle('active', mode === 'cinema');
    this.ui.btnWalk.classList.toggle('active', mode === 'walk');

    if (mode === 'walk') {
      const dir = new THREE.Vector3();
      this.camera.getWorldDirection(dir);
      this.yaw = Math.atan2(-dir.x, -dir.z);
      this.pitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.85, 0.85));
    }
  }

  applyPreset(key) {
    const p = PRESETS[key];
    if (!p) return;
    if (this.mode === 'cinema') {
      this.targetProgress = p.t;
    } else {
      this.camera.position.set(...p.pos);
      this.camera.lookAt(...p.look);
      const dir = new THREE.Vector3();
      this.camera.getWorldDirection(dir);
      this.yaw = Math.atan2(-dir.x, -dir.z);
      this.pitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.85, 0.85));
    }
  }

  bindInputs() {
    window.addEventListener('wheel', (e) => {
      if (this.mode !== 'cinema') return;
      this.autoFilm = false;
      this.ui.btnAutoFilm.classList.remove('playing');
      this.ui.btnAutoFilm.textContent = '▶ Auto-Film';
      this.targetProgress = THREE.MathUtils.clamp(
        this.targetProgress + e.deltaY * 0.00035, 0, 1
      );
    }, { passive: true });

    this.dom.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.lastPointer = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer = { x: e.clientX, y: e.clientY };

      if (this.mode === 'cinema') {
        this.autoFilm = false;
        this.targetProgress = THREE.MathUtils.clamp(this.targetProgress - dy * 0.0014, 0, 1);
      } else {
        this.yaw -= dx * 0.004;
        this.pitch = THREE.MathUtils.clamp(this.pitch - dy * 0.0035, -1.1, 1.1);
      }
    });
    window.addEventListener('pointerup', () => { this.isDragging = false; });

    window.addEventListener('keydown', (e) => { this.keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

    this.bindJoystick(this.ui.joyMove, this.ui.knobMove, this.joyMove);
    this.bindJoystick(this.ui.joyLook, this.ui.knobLook, this.joyLook);
  }

  bindJoystick(zone, knob, targetVec) {
    let activeId = null;
    const maxR = 34;

    const updateStick = (clientX, clientY) => {
      const rect = zone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      targetVec.x = dx / maxR;
      targetVec.y = dy / maxR;
    };

    zone.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      activeId = e.pointerId;
      zone.setPointerCapture(activeId);
      updateStick(e.clientX, e.clientY);
    });
    zone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activeId) return;
      updateStick(e.clientX, e.clientY);
    });
    const reset = (e) => {
      if (e.pointerId !== activeId) return;
      activeId = null;
      targetVec.x = 0;
      targetVec.y = 0;
      knob.style.transform = 'translate(-50%, -50%)';
    };
    zone.addEventListener('pointerup', reset);
    zone.addEventListener('pointercancel', reset);
  }

  getFloorHeight(x, z) {
    if (this.camera.position.y > 4.6 && z < -1.5 && x > -6 && x < 10) return 4.82;
    if (x > 7.4 && x < 9.8 && z < -2.0 && z > -7.5) {
      const ramp = THREE.MathUtils.clamp((-2.0 - z) / 4.8, 0, 1);
      return 1.35 + ramp * 3.47;
    }
    if (x > 2.4 && x < 5.8 && z > 5.4 && z < 8.6) {
      const ramp = THREE.MathUtils.clamp((8.4 - z) / 2.8, 0, 1);
      return ramp * 1.2;
    }
    if (z >= 8.4) return 0.0;
    return 1.25;
  }

  update(dt) {
    if (this.mode === 'cinema') {
      if (this.autoFilm) {
        this.targetProgress += dt * 0.032;
        if (this.targetProgress >= 1) {
          this.targetProgress = 1;
          this.autoFilm = false;
          this.ui.btnAutoFilm.classList.remove('playing');
          this.ui.btnAutoFilm.textContent = '▶ Auto-Film';
        }
      }
      this.progress = THREE.MathUtils.lerp(this.progress, this.targetProgress, Math.min(1, dt * 5.5));
      const pos = this.posCurve.getPointAt(this.progress);
      const look = this.lookCurve.getPointAt(this.progress);

      const breathe = Math.sin(performance.now() * 0.0018) * 0.035;
      this.camera.position.set(pos.x, pos.y + breathe, pos.z);
      this.camera.lookAt(look);

      const pct = Math.round(this.progress * 100);
      this.ui.scrubber.value = Math.round(this.progress * 1000);
      this.ui.percent.textContent = `${pct}%`;

      let currentLabel = CINEMA_SHOTS[0].label;
      for (const s of CINEMA_SHOTS) {
        if (this.progress >= s.t) currentLabel = s.label;
      }
      this.ui.shotLabel.textContent = currentLabel;
    } else {
      this.yaw -= this.joyLook.x * dt * 2.1;
      this.pitch = THREE.MathUtils.clamp(this.pitch - this.joyLook.y * dt * 1.5, -1.1, 1.1);

      const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

      let moveZ = -this.joyMove.y;
      let moveX = this.joyMove.x;
      if (this.keys['KeyW'] || this.keys['ArrowUp']) moveZ += 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) moveZ -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) moveX += 1;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveX -= 1;

      const speed = 4.6;
      const velocity = new THREE.Vector3()
        .addScaledVector(forward, moveZ)
        .addScaledVector(right, moveX);

      if (velocity.lengthSq() > 0.001) {
        velocity.normalize().multiplyScalar(speed * dt);
        this.camera.position.x = THREE.MathUtils.clamp(this.camera.position.x + velocity.x, -11, 14);
        this.camera.position.z = THREE.MathUtils.clamp(this.camera.position.z + velocity.z, -8.3, 16.5);
        this.bobPhase += dt * 9.0;
      }

      const targetEyeY = this.getFloorHeight(this.camera.position.x, this.camera.position.z) + 1.62;
      const bob = velocity.lengthSq() > 0.001 ? Math.sin(this.bobPhase) * 0.045 : 0;
      this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, targetEyeY + bob, Math.min(1, dt * 9));

      const euler = new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ');
      this.camera.quaternion.setFromEuler(euler);
    }
  }
}