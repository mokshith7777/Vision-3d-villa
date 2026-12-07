/**
 * Context-Aware UI Controller:
 *   - Dynamically updates bottom action bar based ONLY on the current room!
 *   - Halls act as Central Navigation Hubs showing connected rooms & stairs.
 *   - Individual rooms show ONLY their own interactive features + Exit to Hall.
 */
window.AppUI = (function () {
  const CFG = window.HOUSE_CONFIG;
  let toastTimer = null;
  let mapFloor = 1;

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2200);
  }

  function renderContextBar(roomId) {
    const room = CFG.ROOMS[roomId] || CFG.ROOMS.f1_hall;
    const badgeFloor = document.getElementById("badge-floor");
    const badgeRoom = document.getElementById("badge-room");
    const ctxTitle = document.getElementById("context-title");
    const ctxActions = document.getElementById("context-actions");

    badgeFloor.textContent = room.id === "exterior" ? "Exterior" : (room.floor === 1 ? "1st Floor" : "Ground Floor");
    badgeRoom.textContent = room.name;
    ctxTitle.textContent = room.isHub ? `${room.shortName} — Navigation Hub` : `${room.shortName} — Room Controls`;

    ctxActions.innerHTML = "";

    // 1. Show THIS ROOM'S Interactive Features ONLY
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

    // 2. Show Logical Navigation Exits (Hall Hub connects all rooms; Rooms connect back to Hall)
    if (room.navButtons && room.navButtons.length > 0) {
      room.navButtons.forEach((nav) => {
        const btn = document.createElement("button");
        btn.className = "ctx-btn " + (nav.isHubJump ? "hub-btn" : "nav-btn") + (nav.pending ? " pending-btn" : "");
        btn.textContent = nav.label;
        btn.onclick = () => {
          if (nav.customPos) {
            window.AppEngine.goToRoom(room.id, nav.customPos);
          } else {
            window.AppEngine.goToRoom(nav.targetRoom);
          }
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
    document.getElementById("map-title").textContent = mapFloor === 1 ? "1ST FLOOR PLAN" : "GROUND FLOOR PLAN";
    document.querySelectorAll(".mini-tab").forEach((t) => {
      t.classList.toggle("active", Number(t.dataset.mapfloor) === mapFloor);
    });
  }

  // Interactive 2D Floor Plan Renderer
  function drawMinimap() {
    const panel = document.getElementById("map-panel");
    if (!panel || panel.classList.contains("hidden")) return;
    const canvas = document.getElementById("minimap-canvas");
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Map world X [-22..26] -> [8..W-8], Z [-16..16] -> [8..H-8]
    const toMX = (wx) => 8 + ((wx + 22) / 48) * (W - 16);
    const toMY = (wz) => 8 + ((wz + 16) / 32) * (H - 16);

    Object.values(CFG.ROOMS).forEach((r) => {
      if (r.floor !== mapFloor || !r.mapRect) return;
      const b = r.mapRect;
      const rx = toMX(b.x1), ry = toMY(b.z1);
      const rw = toMX(b.x2) - rx, rh = toMY(b.z2) - ry;
      const isActive = window.AppEngine.state.currentRoomId === r.id;

      ctx.fillStyle = isActive ? "rgba(56, 189, 248, 0.34)" : (r.isHub ? "rgba(245, 158, 11, 0.14)" : "rgba(255, 255, 255, 0.08)");
      ctx.strokeStyle = isActive ? "#38bdf8" : "rgba(255, 255, 255, 0.25)";
      ctx.lineWidth = isActive ? 1.8 : 1;
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeRect(rx, ry, rw, rh);

      ctx.fillStyle = "#e6edf3";
      ctx.font = "600 9px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(r.shortName, rx + rw / 2, ry + rh / 2 + 3);
    });

    // Player Dot & Direction
    const st = window.AppEngine.state;
    const px = toMX(st.pos.x), py = toMY(st.pos.z);
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.arc(px, py, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function setupJoystick() {
    const base = document.getElementById("joystick-base");
    const knob = document.getElementById("joystick-knob");
    const maxR = 28;
    let activeId = null;

    const updateStick = (clientX, clientY) => {
      const rect = base.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx, dy = clientY - cy;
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

    base.addEventListener("pointerdown", (e) => {
      activeId = e.pointerId;
      base.setPointerCapture(e.pointerId);
      updateStick(e.clientX, e.clientY);
    });
    base.addEventListener("pointermove", (e) => {
      if (e.pointerId === activeId) updateStick(e.clientX, e.clientY);
    });
    base.addEventListener("pointerup", (e) => { if (e.pointerId === activeId) resetStick(); });
    base.addEventListener("pointercancel", resetStick);
  }

  function init() {
    setupJoystick();
    renderContextBar(window.AppEngine.state.currentRoomId);

    // Top Bar Controls
    document.getElementById("btn-map").onclick = () => {
      document.getElementById("map-panel").classList.toggle("hidden");
      drawMinimap();
    };

    document.getElementById("btn-settings").onclick = () => {
      document.getElementById("settings-drawer").classList.toggle("hidden");
    };
    document.getElementById("btn-close-settings").onclick = () => {
      document.getElementById("settings-drawer").classList.add("hidden");
    };

    document.getElementById("btn-mode").onclick = (e) => {
      const st = window.AppEngine.state;
      st.mode = st.mode === "walk" ? "orbit" : "walk";
      e.target.textContent = st.mode === "walk" ? "🚶 Walk" : "🛰 Orbit";
      e.target.classList.toggle("active", st.mode === "walk");
      showToast(st.mode === "walk" ? "Walk Mode — Use joystick & drag to look" : "Orbit Mode — Drag to rotate full 3D house");
    };

    document.getElementById("btn-fullscreen").onclick = () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    };

    // Map Floor Tabs & Tap-to-Teleport
    document.querySelectorAll(".mini-tab").forEach((tab) => {
      tab.onclick = () => {
        mapFloor = Number(tab.dataset.mapfloor);
        updateMapTabs();
        drawMinimap();
      };
    });

    document.getElementById("minimap-canvas").onclick = (e) => {
      const rect = e.target.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * e.target.width;
      const my = ((e.clientY - rect.top) / rect.height) * e.target.height;
      const wx = ((mx - 8) / (e.target.width - 16)) * 48 - 22;
      const wz = ((my - 8) / (e.target.height - 16)) * 32 - 16;
      const rooms = Object.values(CFG.ROOMS).filter((r) => r.floor === mapFloor && r.mapRect);
      const hit = rooms.find((r) => !r.isHub && wx >= r.mapRect.x1 && wx <= r.mapRect.x2 && wz >= r.mapRect.z1 && wz <= r.mapRect.z2)
        || rooms.find((r) => r.isHub);
      if (hit) {
        window.AppEngine.goToRoom(hit.id);
        showToast(`Entered ${hit.name}`);
      }
    };

    // Sky Slider & Presets
    const sunSlider = document.getElementById("sun-slider");
    const sunLabel = document.getElementById("sun-label");
    const setHour = (h) => {
      sunSlider.value = h;
      const hh = Math.floor(h);
      const mm = Math.round((h - hh) * 60).toString().padStart(2, "0");
      const ampm = hh >= 12 ? "PM" : "AM";
      const h12 = hh % 12 === 0 ? 12 : hh % 12;
      sunLabel.textContent = `${h12}:${mm} ${ampm}`;
      window.AppEngine.updateSun(h);
    };
    sunSlider.oninput = (e) => setHour(parseFloat(e.target.value));
    document.querySelectorAll(".tiny-btn").forEach((b) => {
      b.onclick = () => setHour(parseFloat(b.dataset.time));
    });

    // Checkboxes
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
  }

  return { init, onRoomChanged, refreshContextButtons, drawMinimap, showToast };
})();

window.addEventListener("DOMContentLoaded", () => {
  window.AppEngine.init();
});
