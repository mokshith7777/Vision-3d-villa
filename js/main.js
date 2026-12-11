import * as THREE from 'three';
import { buildEnvironment } from './environment.js';
import { buildVilla } from './villa.js';
import { WalkthroughController } from './controls.js';

const root = document.getElementById('canvas-root');
const loader = document.getElementById('loader');
const progressBar = document.getElementById('progress-bar');
const loaderStatus = document.getElementById('loader-status');
const errorBanner = document.getElementById('error-banner');

function showError(msg) {
  errorBanner.textContent = msg;
  errorBanner.hidden = false;
  loader.classList.add('hidden');
}

try {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  root.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 420);

  const hemi = new THREE.HemisphereLight('#ffd8b1', '#5a6372', 0.85);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#ffbe7d', 2.6);
  sun.position.set(-48, 18, -28);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 5;
  sun.shadow.camera.far = 140;
  sun.shadow.camera.left = -28;
  sun.shadow.camera.right = 28;
  sun.shadow.camera.top = 24;
  sun.shadow.camera.bottom = -20;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  progressBar.style.width = '45%';
  loaderStatus.textContent = 'Building coastal cliffs, sunset sky & olive grove…';

  const env = buildEnvironment(scene, renderer);

  progressBar.style.width = '82%';
  loaderStatus.textContent = 'Constructing Villa Solis stone walls & infinity pool…';

  const { waterNormal } = buildVilla(scene);

  const ui = {
    btnCinema: document.getElementById('btn-cinema'),
    btnWalk: document.getElementById('btn-walk'),
    cinemaHud: document.getElementById('cinema-hud'),
    walkHud: document.getElementById('walk-hud'),
    btnAutoFilm: document.getElementById('btn-autofilm'),
    scrubber: document.getElementById('cinema-scrubber'),
    percent: document.getElementById('cinema-percent'),
    shotLabel: document.getElementById('shot-label'),
    joyMove: document.getElementById('joy-move'),
    knobMove: document.getElementById('knob-move'),
    joyLook: document.getElementById('joy-look'),
    knobLook: document.getElementById('knob-look')
  };

  const controller = new WalkthroughController(camera, renderer.domElement, ui);

  ui.btnCinema.addEventListener('click', () => controller.setMode('cinema'));
  ui.btnWalk.addEventListener('click', () => controller.setMode('walk'));

  ui.btnAutoFilm.addEventListener('click', () => {
    controller.autoFilm = !controller.autoFilm;
    if (controller.progress >= 0.99) controller.targetProgress = 0;
    ui.btnAutoFilm.classList.toggle('playing', controller.autoFilm);
    ui.btnAutoFilm.textContent = controller.autoFilm ? '❚❚ Pause' : '▶ Auto-Film';
  });

  ui.scrubber.addEventListener('input', (e) => {
    controller.autoFilm = false;
    ui.btnAutoFilm.classList.remove('playing');
    ui.btnAutoFilm.textContent = '▶ Auto-Film';
    controller.targetProgress = Number(e.target.value) / 1000;
  });

  document.querySelectorAll('.chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      btn.classList.add('active');
      controller.applyPreset(btn.dataset.preset);
    });
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  progressBar.style.width = '100%';
  setTimeout(() => loader.classList.add('hidden'), 350);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    waterNormal.offset.x = t * 0.04;
    waterNormal.offset.y = t * 0.025;
    for (let i = 0; i < env.animatedFoliage.length; i++) {
      env.animatedFoliage[i].rotation.z = Math.sin(t * 1.1 + i) * 0.018;
    }

    controller.update(dt);
    renderer.render(scene, camera);
  }
  animate();
} catch (err) {
  console.error(err);
  showError(`WebGL initialization failed: ${err.message}`);
}
