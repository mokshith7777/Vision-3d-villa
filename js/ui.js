/**
 * Context-Aware UI Controller for Vision 3D Villa v2
 */
window.AppUI = (function () {
  const CFG = window.VILLA_CONFIG;
  let toastTimer = null;
  let mapFloor = 0;

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2200);
  }

  function renderContextBar(roomId) {
    const room = CFG.ROOMS[roomId] || CFG.ROOMS.g_hall;
    const isOutdoor = room.id.startsWith("out_") || room.id === "exterior";
    document.getElementById("badge-floor").textContent = isOutdoor ? "Compound" : (room.floor === 1 ? "1st Floor" : "Ground Floor");
    document.getElementById("badge-room").textContent = room.name;
    document.getElementById("context-title").textContent = room.isHub ? `${room.shortName} — Navigation Hub` : `${room.shortName} — Room Controls`;

    const ctxActions = document.getElementById("context-actions");
    ctxActions.innerHTML = "";

    if (room.features && room.features.length > 0) {
      room.features.forEach((feat) => {
        const entry = window.AppEngine.state.interactives[feat.key];
        const btn = document.createElement("button");
        btn.className = "ctx-btn feature-btn" + (entry && entry.isOpen ? " is-open" : "");
        btn.textContent = (entry && entry.isOpen ? "✓ " : "") + feat.label;
        btn.onclick = () => window.AppEngine.toggleInteractive(feat.key);
        ctxActions.appendChild(btn);
      });
    }

    if (room.navButtons && room.navButtons.length > 0) {
      room.navButtons.forEach((nav) => {
        const btn = document.createElement("button");
        const styleClass = nav.isPool ? "pool-btn" : (nav.isHubJump ? "hub-btn" : "nav-btn");
        btn.className = "ctx-btn " + styleClass + (nav.pending ? " pending-btn" : "");
        btn.textContent = nav.label;
        btn.onclick = () => {
          if (nav.customPos) window.AppEngine.goToRoom(room.id, nav.customPos);
          else window.AppEngine.goToRoom(nav.targetRoom);
        };
        ctxActions.appendChild(btn);
      });
    }
  }

  function onRoomChanged(roomId) {
    const room = CFG.ROOMS[roomId];
    if (room && room.id !== "exterior") {
      mapFloor = room.floor;
      updateMapTabs();
    }
    renderContextBar(roomId);
  }

  function refreshContextButtons() {
    renderContextBar(window.AppEngine.state.currentRoomId);
  }

  function updateMapTabs() {
    document.getElementById("map-title").textContent = mapFloor === 1 ? "1ST FLOOR VILLA PLAN" : "GROUND & COMPOUND PLAN";
    document.querySelectorAll(".mini-tab").forEach((t) => {
      t.classList.toggle("active", Number(t.dataset.mapfloor) === mapFloor);
    });
  }

  function drawMinimap() {
    const panel = document.getElementById("map-panel");
    if (!panel || panel.classList.contains("hidden")) return;
    const canvas = document.getElementById("minimap-canvas");
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Map world X [-34..40] -> [8..W-8], Z [-24..56] -> [8..H-8]
    const toMX = (wx) => 8 + ((wx + 34) / 74) * (W - 16);
    const toMY = (wz) => 8 + ((wz + 24) / 80) * (H - 16);

    Object.values(CFG.ROOMS).forEach((r) => {
      if (r.floor !== mapFloor || !r.mapRect) return;
      const b = r.mapRect;
      const rx = toMX(b.x1), ry = toMY(b.z1);
      const rw = toMX(b.x2) - rx, rh = toMY(b.z2) - ry;
      const isActive = window.AppEngine.state.currentRoomId === r.id;

      let fill = "rgba(255, 255, 255, 0.08)";
      if (r.id === "out_pool") fill = "rgba(6, 182, 212, 0.28)";
      else if (r.isHub) fill = "rgba(56, 189, 248, 0.14)";
      if (isActive) fill = "rgba(245, 158, 11, 0.38)";

      ctx.fillStyle = fill;
      ctx.strokeStyle = isActive ? "#f59e0b" : "rgba(255, 255, 255, 0.25)";
      ctx.lineWidth = isActive ? 1.8 : 1;
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeRect(rx, ry, rw, rh);

      ctx.fillStyle = "#e6edf3";
      ctx.font = "600 8.5px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(r.shortName, rx + rw / 2, ry + rh / 2 + 3);
    });

    const st = window.AppEngine.state;
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.arc(toMX(st.pos.x), toMY(st.pos.z), 4.0, 0, Math.PI * 2);
    ctx.fill();
  }

  function setupJoystick() {
    const base = document.getElementById("joystick-base");
    const knob = document.getElementById("joystick-knob");
    const maxR = 28;
    let activeId = null;

    const updateStick = (clientX, clientY) => {
      const rect = base.getBoundingClientRect();
      let dx = clientX - (rect.left + rect.width / 2);
      let dy = clientY - (rect.top + rect.height / 2);
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      window.AppEngine.state.joyX = dx / maxR;
      window.AppEngine.state.joyY = dy / maxR;
    };

    const resetStick = () => {
      activeId = null;
      knob.style.transform = "translate(0px, 0px)";
      window.AppEngine.state.joyX = 0;
      window.AppEngine.state.joyY = 0;
    };

    base.addEventListener("pointerdown", (e) => { activeId = e.pointerId; base.setPointerCapture(e.pointerId); updateStick(e.clientX, e.clientY); });
    base.addEventListener("pointermove", (e) => { if (e.pointerId === activeId) updateStick(e.clientX, e.clientY); });
    base.addEventListener("pointerup", (e) => { if (e.pointerId === activeId) resetStick(); });
    base.addEventListener("pointercancel", resetStick);
  }

  function setupSprint() {
    const button = document.getElementById("btn-sprint");
    if (!button) return;
    const start = (event) => {
      event.preventDefault();
      window.AppEngine.state.touchSprint = true;
      button.classList.add("pressed");\n      if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
    };
    const stop = () => {
      window.AppEngine.state.touchSprint = false;
      button.classList.remove("pressed");
    };
    button.addEventListener("pointerdown", start);
    button.addEventListener("pointerup", stop);
    button.addEventListener("pointercancel", stop);
    button.addEventListener("lostpointercapture", stop);
    window.addEventListener("blur", stop);
  }

  function init() {
    setupJoystick();
    setupSprint();
    renderContextBar(window.AppEngine.state.currentRoomId);

    document.getElementById("btn-map").onclick = () => {
      document.getElementById("map-panel").classList.toggle("hidden");
      drawMinimap();
    };
    document.getElementById("btn-settings").onclick = () => document.getElementById("settings-drawer").classList.toggle("hidden");
    document.getElementById("btn-close-settings").onclick = () => document.getElementById("settings-drawer").classList.add("hidden");

    document.getElementById("btn-mode").onclick = (e) => {
      const st = window.AppEngine.state;
      st.mode = st.mode === "walk" ? "orbit" : "walk";
      e.target.textContent = st.mode === "walk" ? "🚶 Walk" : "🛰 Orbit";
      e.target.classList.toggle("active", st.mode === "walk");
      showToast(st.mode === "walk" ? "Walk Mode" : "Orbit Mode — Drag to inspect Villa, Pool & Outdoor Baths");
    };

    const avatarViewBtn = document.getElementById("btn-avatar-view");
    if (avatarViewBtn) avatarViewBtn.onclick = () => {
      const view = window.AppEngine.toggleAvatarView();
      avatarViewBtn.textContent = view === "third" ? "🧍 Third Person" : "👁 First Person";
      showToast(view === "third" ? "Third-person character view" : "First-person view");
    };
    const avatarPoseBtn = document.getElementById("btn-avatar-pose");
    if (avatarPoseBtn) avatarPoseBtn.onclick = () => {
      const result = window.AppEngine.toggleAvatarPose();
      const climbing = result === "climbing";
      const resting = !!result && !climbing;
      avatarPoseBtn.textContent = resting ? "↗ Get Up" : "🪜 Climb onto bed";
      showToast(climbing ? "Climbing up to the mattress…" : resting ? "Resting on bed" : "Standing");
    };

    document.getElementById("btn-fullscreen").onclick = () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    };

    document.querySelectorAll(".mini-tab").forEach((tab) => {
      tab.onclick = () => { mapFloor = Number(tab.dataset.mapfloor); updateMapTabs(); drawMinimap(); };
    });

    document.getElementById("minimap-canvas").onclick = (e) => {
      const rect = e.target.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * e.target.width;
      const my = ((e.clientY - rect.top) / rect.height) * e.target.height;
      const wx = ((mx - 8) / (e.target.width - 16)) * 74 - 34;
      const wz = ((my - 8) / (e.target.height - 16)) * 80 - 24;
      const rooms = Object.values(CFG.ROOMS).filter((r) => r.floor === mapFloor && r.mapRect);
      const hit = rooms.find((r) => !r.isHub && wx >= r.mapRect.x1 && wx <= r.mapRect.x2 && wz >= r.mapRect.z1 && wz <= r.mapRect.z2)
        || rooms.find((r) => r.isHub);
      if (hit) { window.AppEngine.goToRoom(hit.id); showToast(`Entered ${hit.name}`); }
    };

    const sunSlider = document.getElementById("sun-slider");
    const sunLabel = document.getElementById("sun-label");
    const setHour = (h) => {
      sunSlider.value = h;
      const hh = Math.floor(h);
      const mm = Math.round((h - hh) * 60).toString().padStart(2, "0");
      sunLabel.textContent = `${hh % 12 === 0 ? 12 : hh % 12}:${mm} ${hh >= 12 ? "PM" : "AM"}`;
      window.AppEngine.updateSun(h);
    };
    sunSlider.oninput = (e) => setHour(parseFloat(e.target.value));
    document.querySelectorAll(".tiny-btn").forEach((b) => { b.onclick = () => setHour(parseFloat(b.dataset.time)); });

    document.getElementById("chk-lights").onchange = (e) => {
      window.AppEngine.state.lightsOn = e.target.checked;
      window.AppEngine.updateInteriorLights();
    };
    document.getElementById("chk-roof").onchange = (e) => {
      window.AppEngine.state.roofGroup.visible = !e.target.checked;
    };
    document.getElementById("chk-hide-f1").onchange = (e) => {
      window.AppEngine.state.firstFloorGroup.visible = !e.target.checked;
      window.AppEngine.state.roofGroup.visible = !e.target.checked && !document.getElementById("chk-roof").checked;
    };

    // v3 First-Person Camera, Exposure & Quality Controls
    const expSlider = document.getElementById("exposure-slider");
    const expLabel = document.getElementById("exposure-label");
    if (expSlider) {
      expSlider.oninput = (e) => {
        const v = parseFloat(e.target.value);
        expLabel.textContent = v.toFixed(2);
        window.AppEngine.setExposure(v);
      };
    }

    const eyeSlider = document.getElementById("eye-slider");
    const eyeLabel = document.getElementById("eye-label");
    if (eyeSlider) {
      eyeSlider.oninput = (e) => {
        const ft = parseFloat(e.target.value);
        const wholeFt = Math.floor(ft);
        const inches = Math.round((ft - wholeFt) * 12);
        const meters = (ft * 0.3048).toFixed(2);
        eyeLabel.textContent = `${wholeFt}'${inches}" (${meters}m)`;
        window.AppEngine.state.eyeHeight = ft;
      };
    }

    const sensSlider = document.getElementById("sens-slider");
    const sensLabel = document.getElementById("sens-label");
    if (sensSlider) {
      sensSlider.oninput = (e) => {
        const v = parseFloat(e.target.value);
        sensLabel.textContent = `${v.toFixed(1)}x`;
        window.AppEngine.state.sensitivity = v;
      };
    }

    const speedSlider = document.getElementById("speed-slider");
    const speedLabel = document.getElementById("speed-label");
    if (speedSlider) {
      speedSlider.oninput = (e) => {
        const v = parseFloat(e.target.value);
        speedLabel.textContent = `${v.toFixed(1)}x`;
        window.AppEngine.state.walkSpeed = v;
      };
    }

    const chkBob = document.getElementById("chk-headbob");
    if (chkBob) {
      chkBob.onchange = (e) => {
        window.AppEngine.state.headBobEnabled = e.target.checked;
      };
    }

    const qualSelect = document.getElementById("quality-select");
    if (qualSelect) {
      qualSelect.onchange = (e) => {
        window.AppEngine.applyQuality(e.target.value);
        showToast(`Graphics Quality: ${e.target.value.toUpperCase()}`);
      };
    }
  }

  return { init, onRoomChanged, refreshContextButtons, drawMinimap, showToast };
})();

window.addEventListener("DOMContentLoaded", () => { window.AppEngine.init(); });
