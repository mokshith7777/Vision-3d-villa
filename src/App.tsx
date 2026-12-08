import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  VILLA_MEASUREMENTS,
  VILLA_ROOMS,
  DOOR_HOTSPOTS,
  RoomSpec,
  ViewMode,
} from './data/villaSchema';
import { createVillaMaterials } from './engine/pbrMaterials';
import { buildCompleteVillaScene, BuiltVillaScene } from './engine/villaSceneBuilder';
import { VillaCollisionSystem } from './engine/collision';
import { InteractiveFloorPlan } from './components/InteractiveFloorPlan';
import { InspectorDrawer } from './components/InspectorDrawer';

export const App: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [viewMode, setViewMode] = useState<ViewMode>('aerial');
  const [activeFloor, setActiveFloor] = useState<0 | 1>(0);
  const [currentRoomId, setCurrentRoomId] = useState<string>('g_hall');
  const [showPlan, setShowPlan] = useState<boolean>(window.innerWidth > 760);
  const [showInspector, setShowInspector] = useState<boolean>(false);
  const [openStates, setOpenStates] = useState<Record<string, boolean>>({});
  const [sunHour, setSunHour] = useState<number>(10.5);
  const [exposure, setExposure] = useState<number>(1.14);
  const [toast, setToast] = useState<string | null>(null);
  const [playerSnapshot, setPlayerSnapshot] = useState<{ pos: [number, number, number]; yaw: number }>({
    pos: [2.4, 0.48, -0.4],
    yaw: 2.0,
  });

  const simRef = useRef({
    mode: 'aerial' as ViewMode,
    feetPos: new THREE.Vector3(2.4, VILLA_MEASUREMENTS.PLINTH_Y, -0.4),
    targetFeetPos: new THREE.Vector3(2.4, VILLA_MEASUREMENTS.PLINTH_Y, -0.4),
    gliding: false,
    vel: new THREE.Vector3(),
    yaw: 2.0,
    pitch: -0.05,
    targetYaw: 2.0,
    targetPitch: -0.05,
    aerialAngle: 0.78,
    aerialPitch: 0.54,
    aerialDist: 28,
    panoYaw: 0,
    panoPitch: 0,
    joyX: 0,
    joyY: 0,
    bobPhase: 0,
    sceneData: null as BuiltVillaScene | null,
    collision: new VillaCollisionSystem(),
    cubeRenderTarget: null as THREE.WebGLCubeRenderTarget | null,
    cubeCamera: null as THREE.CubeCamera | null,
    panoBox: null as THREE.Mesh | null,
    sunLight: null as THREE.DirectionalLight | null,
    hemiLight: null as THREE.HemisphereLight | null,
    renderer: null as THREE.WebGLRenderer | null,
    scene: null as THREE.Scene | null,
  });

  const notify = (msg: string) => {
    setToast(msg);
    window.clearTimeout((window as unknown as { __t?: number }).__t);
    (window as unknown as { __t?: number }).__t = window.setTimeout(() => setToast(null), 2400);
  };

  const currentRoom: RoomSpec = VILLA_ROOMS.find((r) => r.id === currentRoomId) || VILLA_ROOMS[0];

  const enterRoomFreeRoam = (room: RoomSpec) => {
    const sim = simRef.current;
    sim.mode = 'freeroam';
    sim.targetFeetPos.set(room.cameraEntry.pos[0], room.cameraEntry.pos[1], room.cameraEntry.pos[2]);
    sim.gliding = true;
    sim.vel.set(0, 0, 0);
    sim.targetYaw = room.cameraEntry.yaw;
    sim.targetPitch = -0.04;
    if (sim.panoBox) sim.panoBox.visible = false;
    if (sim.sceneData) sim.sceneData.houseGroup.visible = true;

    setViewMode('freeroam');
    setActiveFloor(room.floor);
    setCurrentRoomId(room.id);
    notify(`Free-Roam 3D: ${room.name}`);
  };

  // Capture a LIVE 360° high-resolution cubemap panorama of the actual 3D PBR room!
  const openRoomPanorama = (room: RoomSpec) => {
    const sim = simRef.current;
    if (!sim.renderer || !sim.scene || !sim.cubeCamera || !sim.panoBox || !sim.sceneData) return;

    // Hide hotspots & pano box during 360° photographic capture
    sim.panoBox.visible = false;
    sim.sceneData.houseGroup.visible = true;
    sim.sceneData.hotspotGroup.visible = false;

    sim.cubeCamera.position.set(room.panoramaAnchor[0], room.panoramaAnchor[1], room.panoramaAnchor[2]);
    sim.cubeCamera.update(sim.renderer, sim.scene);

    // Show the captured 360° panorama sphere centered on the camera
    sim.panoBox.position.copy(sim.cubeCamera.position);
    sim.panoBox.visible = true;
    sim.sceneData.hotspotGroup.visible = true;

    sim.mode = 'panorama';
    sim.panoYaw = sim.yaw;
    sim.panoPitch = 0;

    setViewMode('panorama');
    setCurrentRoomId(room.id);
    notify(`Live 360° Twin Captured: ${room.panoramaLabel}`);
  };

  const returnToFreeRoam = () => {
    const sim = simRef.current;
    sim.mode = 'freeroam';
    sim.yaw = sim.panoYaw;
    sim.targetYaw = sim.panoYaw;
    sim.pitch = sim.panoPitch;
    sim.targetPitch = sim.panoPitch;
    if (sim.panoBox) sim.panoBox.visible = false;
    if (sim.sceneData) sim.sceneData.houseGroup.visible = true;
    setViewMode('freeroam');
    notify('Returned to 3D Free-Roam at exact location');
  };

  const switchToAerial = () => {
    const sim = simRef.current;
    sim.mode = 'aerial';
    if (sim.panoBox) sim.panoBox.visible = false;
    if (sim.sceneData) sim.sceneData.houseGroup.visible = true;
    setViewMode('aerial');
    notify('Aerial Villa Overview');
  };

  const toggleInteractiveObject = (key: string) => {
    const entry = simRef.current.sceneData?.interactives[key];
    if (!entry) return;
    entry.isOpen = !entry.isOpen;
    entry.onToggle?.(entry.isOpen);
    setOpenStates((prev) => ({ ...prev, [key]: entry.isOpen }));
    notify(`${entry.label}: ${entry.isOpen ? 'Opened / Active' : 'Closed'}`);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  useEffect(() => {
    const sim = simRef.current;
    if (!sim.scene || !sim.sunLight || !sim.hemiLight) return;
    const isNight = sunHour >= 19.2 || sunHour < 6.2;
    if (isNight) {
      sim.scene.background = new THREE.Color(0x0b1220);
      sim.scene.fog = new THREE.FogExp2(0x0b1220, 0.012);
      sim.sunLight.intensity = 0.24;
      sim.hemiLight.intensity = 0.44;
    } else {
      const t = Math.max(0, Math.min(1, (sunHour - 6) / 14));
      const ang = t * Math.PI;
      sim.sunLight.position.set(Math.cos(ang) * 28, Math.max(6, Math.sin(ang) * 26), 12);
      const warm = sunHour < 8.5 || sunHour > 16.5;
      const sky = warm ? 0xdba87e : 0xa6d2f0;
      sim.scene.background = new THREE.Color(sky);
      sim.scene.fog = new THREE.FogExp2(sky, 0.0065);
      sim.sunLight.color.setHex(warm ? 0xffb46e : 0xfff8eb);
      sim.sunLight.intensity = warm ? 1.18 : 1.48;
      sim.hemiLight.intensity = warm ? 0.74 : 0.94;
    }
  }, [sunHour]);

  useEffect(() => {
    if (simRef.current.renderer) {
      simRef.current.renderer.toneMappingExposure = exposure;
    }
  }, [exposure]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const sim = simRef.current;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xa6d2f0);
    sim.scene = scene;

    const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 240);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = exposure;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);
    sim.renderer = renderer;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0xb8dcf5);
    envScene.add(new THREE.HemisphereLight(0xdbeafe, 0x567846, 1.35));
    scene.environment = pmrem.fromScene(envScene, 0.04).texture;

    const hemi = new THREE.HemisphereLight(0xe6f3ff, 0x5c754d, 0.92);
    scene.add(hemi);
    sim.hemiLight = hemi;

    const sun = new THREE.DirectionalLight(0xfff8eb, 1.48);
    sun.position.set(18, 24, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -22;
    sun.shadow.camera.right = 22;
    sun.shadow.camera.top = 22;
    sun.shadow.camera.bottom = -22;
    sun.shadow.bias = -0.0005;
    scene.add(sun);
    sim.sunLight = sun;

    const indoorFill = new THREE.PointLight(0xfff2de, 0.9, 34);
    indoorFill.position.set(0, 5.5, 0);
    scene.add(indoorFill);

    const materials = createVillaMaterials();
    const sceneData = buildCompleteVillaScene(scene, materials);
    sim.sceneData = sceneData;
    sim.collision.buildFromScene(scene);

    // Live 360° CubeCamera for Real Photographic Room Twin Capture
    const cubeRT = new THREE.WebGLCubeRenderTarget(1024, {
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
    });
    const cubeCam = new THREE.CubeCamera(0.1, 120, cubeRT);
    scene.add(cubeCam);
    sim.cubeRenderTarget = cubeRT;
    sim.cubeCamera = cubeCam;

    const panoMat = new THREE.MeshBasicMaterial({
      envMap: cubeRT.texture,
      side: THREE.BackSide,
    });
    const panoBox = new THREE.Mesh(new THREE.BoxGeometry(36, 36, 36), panoMat);
    panoBox.visible = false;
    scene.add(panoBox);
    sim.panoBox = panoBox;

    // Pointer Look & Tap Raycasting (supports interactive objects + 3D door floor hotspots)
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let downX = 0;
    let downY = 0;

    const dom = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = downX = e.clientX;
      lastY = downY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      if (sim.mode === 'aerial') {
        sim.aerialAngle -= dx * 0.006;
        sim.aerialPitch = Math.max(0.22, Math.min(1.38, sim.aerialPitch + dy * 0.005));
      } else if (sim.mode === 'freeroam') {
        sim.targetYaw -= dx * 0.0042;
        sim.targetPitch = Math.max(-1.3, Math.min(1.3, sim.targetPitch - dy * 0.0038));
      } else {
        sim.panoYaw -= dx * 0.0045;
        sim.panoPitch = Math.max(-1.25, Math.min(1.25, sim.panoPitch - dy * 0.004));
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      if (sim.mode === 'freeroam' && Math.hypot(e.clientX - downX, e.clientY - downY) < 7) {
        const rect = dom.getBoundingClientRect();
        ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(sceneData.raycastTargets, false);
        if (hits.length > 0 && hits[0].distance < 14) {
          const hitObj = hits[0].object;
          if (hitObj.userData.doorTargetRoomId) {
            const targetRoom = VILLA_ROOMS.find((r) => r.id === hitObj.userData.doorTargetRoomId);
            if (targetRoom) enterRoomFreeRoam(targetRoom);
            return;
          }
          if (hitObj.userData.interactiveKey) {
            toggleInteractiveObject(hitObj.userData.interactiveKey);
          }
        }
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (sim.mode === 'aerial') {
        sim.aerialDist = Math.max(12, Math.min(48, sim.aerialDist + e.deltaY * 0.02));
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    const keys: Record<string, boolean> = {};
    const onKeyDown = (e: KeyboardEvent) => { keys[e.code] = true; };
    const onKeyUp = (e: KeyboardEvent) => { keys[e.code] = false; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onResize = () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let lastTime = performance.now();
    let frameCount = 0;
    let rafId = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      materials.poolWaterTex.offset.x = (materials.poolWaterTex.offset.x + dt * 0.04) % 1;
      materials.poolWaterTex.offset.y = (materials.poolWaterTex.offset.y + dt * 0.025) % 1;

      if (sim.mode === 'aerial') {
        sim.aerialAngle += dt * 0.07;
        const cx = Math.cos(sim.aerialAngle) * Math.cos(sim.aerialPitch) * sim.aerialDist;
        const cy = 3.0 + Math.sin(sim.aerialPitch) * sim.aerialDist;
        const cz = 3.0 + Math.sin(sim.aerialAngle) * Math.cos(sim.aerialPitch) * sim.aerialDist;
        camera.position.set(cx, cy, cz);
        camera.lookAt(0, 2.6, 3.0);
      } else if (sim.mode === 'freeroam') {
        sim.yaw += (sim.targetYaw - sim.yaw) * Math.min(1, dt * 16);
        sim.pitch += (sim.targetPitch - sim.pitch) * Math.min(1, dt * 16);

        if (sim.gliding) {
          sim.feetPos.lerp(sim.targetFeetPos, Math.min(1, dt * 9));
          if (sim.feetPos.distanceTo(sim.targetFeetPos) < 0.06) {
            sim.feetPos.copy(sim.targetFeetPos);
            sim.gliding = false;
          }
        } else {
          let fwd = -sim.joyY + (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
          let strafe = sim.joyX + (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
          const mag = Math.hypot(fwd, strafe);
          if (mag > 1) { fwd /= mag; strafe /= mag; }

          const speed = 3.4;
          const sinY = Math.sin(sim.yaw);
          const cosY = Math.cos(sim.yaw);
          const tvx = (-sinY * fwd + cosY * strafe) * speed;
          const tvz = (-cosY * fwd - sinY * strafe) * speed;

          sim.vel.x += (tvx - sim.vel.x) * Math.min(1, dt * 10);
          sim.vel.z += (tvz - sim.vel.z) * Math.min(1, dt * 10);

          const openMap: Record<string, boolean> = {};
          Object.values(sceneData.interactives).forEach((e) => { openMap[e.key] = e.isOpen; });

          const resolved = sim.collision.resolveHorizontal(
            sim.feetPos.x + sim.vel.x * dt,
            sim.feetPos.z + sim.vel.z * dt,
            sim.feetPos.y,
            VILLA_MEASUREMENTS.EYE_HEIGHT,
            openMap
          );
          sim.feetPos.x = resolved.x;
          sim.feetPos.z = resolved.z;

          const targetY = sim.collision.getFloorHeight(sim.feetPos.x, sim.feetPos.z, sim.feetPos.y);
          sim.feetPos.y += (targetY - sim.feetPos.y) * Math.min(1, dt * 14);
        }

        const horizSpeed = Math.hypot(sim.vel.x, sim.vel.z);
        if (horizSpeed > 0.2 && !sim.gliding) sim.bobPhase += dt * 8.0;
        const bob = horizSpeed > 0.2 && !sim.gliding ? Math.sin(sim.bobPhase) * 0.035 : 0;

        camera.position.set(
          sim.feetPos.x,
          sim.feetPos.y + VILLA_MEASUREMENTS.EYE_HEIGHT + bob,
          sim.feetPos.z
        );
        camera.rotation.order = 'YXZ';
        camera.rotation.y = sim.yaw;
        camera.rotation.x = sim.pitch;

        frameCount++;
        if (frameCount % 10 === 0) {
          setPlayerSnapshot({ pos: [sim.feetPos.x, sim.feetPos.y, sim.feetPos.z], yaw: sim.yaw });
          const fl = sim.feetPos.y >= VILLA_MEASUREMENTS.F1_Y - 0.8 ? 1 : 0;
          const matched = VILLA_ROOMS.find(
            (r) =>
              (r.floor === fl || (fl === 0 && r.zone === 'Compound Leisure')) &&
              sim.feetPos.x >= r.bounds.x1 &&
              sim.feetPos.x <= r.bounds.x2 &&
              sim.feetPos.z >= r.bounds.z1 &&
              sim.feetPos.z <= r.bounds.z2
          );
          if (matched) {
            setCurrentRoomId(matched.id);
            setActiveFloor(matched.floor);
          }
        }
      } else {
        camera.position.copy(panoBox.position);
        camera.rotation.order = 'YXZ';
        camera.rotation.y = sim.panoYaw;
        camera.rotation.x = sim.panoPitch;
      }

      Object.values(sceneData.interactives).forEach((entry) => {
        entry.onAnimate?.(entry.isOpen, dt);
      });

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.dispose();
    };
  }, []);

  const handleJoystickMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons === 0 && e.pointerType === 'mouse') return;
    simRef.current.gliding = false;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const maxR = 30;
    const dist = Math.hypot(dx, dy);
    const cx = dist > maxR ? (dx / dist) * maxR : dx;
    const cy = dist > maxR ? (dy / dist) * maxR : dy;
    simRef.current.joyX = cx / maxR;
    simRef.current.joyY = cy / maxR;
    const knob = e.currentTarget.firstElementChild as HTMLElement | null;
    if (knob) knob.style.transform = `translate(${cx}px, ${cy}px)`;
  };

  const resetJoystick = (e: React.PointerEvent<HTMLDivElement>) => {
    simRef.current.joyX = 0;
    simRef.current.joyY = 0;
    const knob = e.currentTarget.firstElementChild as HTMLElement | null;
    if (knob) knob.style.transform = 'translate(0px, 0px)';
  };

  const activeDoors = DOOR_HOTSPOTS.filter((d) => d.floor === activeFloor);

  return (
    <div className="hybrid-app">
      <div ref={mountRef} className="webgl-viewport" />

      {toast && <div className="toast-pill">{toast}</div>}

      <header className="top-hud">
        <div className="hud-cluster">
          <button className={`hud-btn ${viewMode === 'aerial' ? 'active' : ''}`} onClick={switchToAerial}>
            🚁 Aerial
          </button>
          <button
            className={`hud-btn ${viewMode === 'freeroam' ? 'active' : ''}`}
            onClick={() => (viewMode === 'panorama' ? returnToFreeRoam() : enterRoomFreeRoam(currentRoom))}
          >
            🚶 3D Walk
          </button>
          <button
            className={`hud-btn pano-btn ${viewMode === 'panorama' ? 'active' : ''}`}
            onClick={() => openRoomPanorama(currentRoom)}
          >
            🌐 360° Twin
          </button>
        </div>

        <div className="hud-cluster">
          <button className="hud-btn" onClick={() => setShowPlan((v) => !v)}>
            🗺 Plan
          </button>
          <button className="hud-btn" onClick={() => setShowInspector((v) => !v)}>
            📐 Specs
          </button>
          <button className="hud-btn" onClick={toggleFullscreen} title="Fullscreen">
            ⛶
          </button>
        </div>
      </header>

      {viewMode === 'panorama' && (
        <div className="pano-banner">
          <span>🌐 <b>{currentRoom.panoramaLabel}</b></span>
          <button onClick={returnToFreeRoam}>← Return to 3D Walk</button>
        </div>
      )}

      {showPlan && (
        <InteractiveFloorPlan
          activeFloor={activeFloor}
          onChangeFloor={(f) => setActiveFloor(f)}
          currentRoomId={currentRoomId}
          playerPos={playerSnapshot.pos}
          playerYaw={playerSnapshot.yaw}
          onSelectRoomFreeRoam={enterRoomFreeRoam}
          onSelectRoomPanorama={openRoomPanorama}
        />
      )}

      {showInspector && (
        <InspectorDrawer
          room={currentRoom}
          openStates={openStates}
          onToggleInteractive={toggleInteractiveObject}
          onOpenPanorama={openRoomPanorama}
          onClose={() => setShowInspector(false)}
        />
      )}

      {viewMode === 'freeroam' && (
        <div
          className="touch-joystick"
          onPointerDown={handleJoystickMove}
          onPointerMove={handleJoystickMove}
          onPointerUp={resetJoystick}
          onPointerCancel={resetJoystick}
        >
          <div className="touch-knob" />
        </div>
      )}

      <footer className="bottom-dock">
        <div className="door-hotspots">
          <span className="dock-label">Doors:</span>
          {activeDoors.map((door) => (
            <button
              key={door.id}
              className="door-chip"
              onClick={() => {
                const target = VILLA_ROOMS.find((r) => r.id === door.targetRoomId);
                if (target) enterRoomFreeRoam(target);
              }}
            >
              🚪 {door.label}
            </button>
          ))}
        </div>

        <div className="env-sliders">
          <label>
            ☀ Sky
            <input type="range" min={6} max={22} step={0.5} value={sunHour} onChange={(e) => setSunHour(parseFloat(e.target.value))} />
          </label>
          <label>
            📷 Exp
            <input type="range" min={0.75} max={1.45} step={0.05} value={exposure} onChange={(e) => setExposure(parseFloat(e.target.value))} />
          </label>
        </div>
      </footer>
    </div>
  );
};
