/**
 * 3D Interactive Bike & Rider Fit Animator (Three.js WebGL) + 2D SVG Side-View Fallback
 * Implements FR-9, FR-17, Q19, Q20, Q21.
 *
 * Uses the EXACT coordinates from solver.py (origin at BB center, +X forward, +Y up, mm)
 * so the 3D view, 2D view, and numerical readouts always agree 100%.
 */

import * as THREE from "/static/vendor/three.module.min.js";

// =============================================================================
// Shared Geometry & 2-Link Biomechanical Inverse Kinematics (mm)
// =============================================================================

export function solve2LinkIK(ax, ay, bx, by, L1, L2, bendDirection = 1) {
  const dx = bx - ax;
  const dy = by - ay;
  let d = Math.hypot(dx, dy);
  const maxD = Math.max(1, L1 + L2 - 2);
  const minD = Math.abs(L1 - L2) + 2;
  d = Math.min(maxD, Math.max(minD, d));

  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const ux = dx / (Math.hypot(dx, dy) || 1);
  const uy = dy / (Math.hypot(dx, dy) || 1);

  const mx = ax + a * ux;
  const my = ay + a * uy;
  // Perpendicular vector
  const px = -uy * bendDirection;
  const py = ux * bendDirection;

  return { x: mx + h * px, y: my + h * py };
}

export function computeBikePoints(frameGeom, setup, coords, tireWidthMm = 28) {
  const g = frameGeom || {
    stack_mm: 520,
    reach_mm: 376,
    hta_deg: 72,
    ht_length_mm: 115,
    sta_deg: 74,
    bb_drop_mm: 72,
    front_center_mm: 578,
    chainstay_mm: 408,
    fork_offset_mm: 45,
    seat_tube_mm: 460,
  };
  const wheelR = 311 + tireWidthMm;
  const bbDrop = Number(g.bb_drop_mm || 70);
  const fc = Number(g.front_center_mm || 580);
  const cs = Number(g.chainstay_mm || 410);
  const htaRad = (Number(g.hta_deg || 72) * Math.PI) / 180;
  const staRad = (Number(g.sta_deg || 74) * Math.PI) / 180;

  const bb = { x: 0, y: 0 };
  const frontAxle = {
    x: Math.sqrt(Math.max(100, fc * fc - bbDrop * bbDrop)),
    y: bbDrop,
  };
  const rearAxle = {
    x: -Math.sqrt(Math.max(100, cs * cs - bbDrop * bbDrop)),
    y: bbDrop,
  };

  const htTop = { x: Number(g.reach_mm), y: Number(g.stack_mm) };
  const htLen = Number(g.ht_length_mm || 115);
  const htBot = {
    x: htTop.x + htLen * Math.cos(htaRad),
    y: htTop.y - htLen * Math.sin(htaRad),
  };

  const stLen = Number(g.seat_tube_mm || 460);
  const stTop = {
    x: -stLen * Math.cos(staRad),
    y: stLen * Math.sin(staRad),
  };

  // Top tube junction slightly below head tube top
  const ttFront = {
    x: htTop.x + 18 * Math.cos(htaRad),
    y: htTop.y - 18 * Math.sin(htaRad),
  };
  const ttRear = {
    x: -(stLen - 22) * Math.cos(staRad),
    y: (stLen - 22) * Math.sin(staRad),
  };
  const ssTop = {
    x: -(stLen - 55) * Math.cos(staRad),
    y: (stLen - 55) * Math.sin(staRad),
  };

  const saddleRail = {
    x: Number(coords.saddle_x),
    y: Number(coords.saddle_y),
  };
  const saddleTop = { x: saddleRail.x, y: saddleRail.y + 42 };
  const seatpostClamp = {
    x: -saddleRail.y / Math.tan(staRad),
    y: saddleRail.y,
  };

  const barClamp = {
    x: Number(coords.bar_x),
    y: Number(coords.bar_y),
  };
  const steererClamp = {
    x: Number(coords.steerer_clamp_x ?? htTop.x - 18),
    y: Number(coords.steerer_clamp_y ?? htTop.y + 45),
  };

  const barReach = Number(coords.bar_reach_mm || 75);
  const barDrop = Number(coords.bar_drop_mm || 125);
  const hoods = {
    x: barClamp.x + barReach,
    y: barClamp.y + 12,
  };
  const drops = {
    x: barClamp.x + barReach * 0.65,
    y: barClamp.y - barDrop,
  };

  const floorY = bbDrop - wheelR;

  return {
    bb,
    frontAxle,
    rearAxle,
    htTop,
    htBot,
    stTop,
    ttFront,
    ttRear,
    ssTop,
    saddleRail,
    saddleTop,
    seatpostClamp,
    steererClamp,
    barClamp,
    hoods,
    drops,
    wheelR,
    tireWidthMm,
    floorY,
  };
}

export function computeRiderPose(bikePts, riderProfile, crankAngleRad = 0) {
  const height = Number(riderProfile?.height_mm || 1700);
  const inseam = Number(riderProfile?.inseam_mm || 780);
  const armSpan = Number(riderProfile?.arm_span_mm || height);
  const shoeUs = Number(riderProfile?.shoe_size_us || 8.5);
  const crankLen = Number(riderProfile?.crank_length_mm || 170);

  // FIXED anatomical limb lengths strictly from rider body measurements (NEVER stretched to fit the bike!)
  // Hip joint (greater trochanter) sits ~55 mm higher than barefoot crotch inseam -> straight hip-to-ankle ~= 1.075 * inseam
  const legTotal = inseam * 1.075;
  const thigh = legTotal * 0.525;
  const shin = legTotal * 0.475;
  const shoeLen = 210 + Math.max(0, shoeUs - 4) * 8.47;
  const footLever = shoeLen * 0.40;
  const torso = (height - inseam) * 0.51;
  const armTotal = armSpan * 0.43;
  const upperArm = armTotal * 0.48;
  const forearm = armTotal * 0.52;

  // Hip joint sits ~20 mm above saddle top
  const hip = {
    x: bikePts.saddleTop.x - 10,
    y: bikePts.saddleTop.y + 20,
  };

  // Target hand position on brake hoods
  const hoodTarget = {
    x: bikePts.hoods.x - 10,
    y: bikePts.hoods.y + 8,
  };

  // Solve shoulder & elbow strictly within real arm reach (do not stretch arms on an oversized frame!)
  const dxHH = hoodTarget.x - hip.x;
  const dyHH = hoodTarget.y - hip.y;
  const distHH = Math.hypot(dxHH, dyHH) || 1;
  const targetArmDist = Math.min(armTotal * 0.92, Math.max(armTotal * 0.62, distHH * 0.65));
  const shoulder = solve2LinkIK(hip.x, hip.y, hoodTarget.x, hoodTarget.y, torso, targetArmDist, 1);

  const backAngleRad = Math.atan2(shoulder.y - hip.y, shoulder.x - hip.x);
  const clampedBackRad = Math.max((22 * Math.PI) / 180, Math.min((65 * Math.PI) / 180, backAngleRad));
  const sh = {
    x: hip.x + torso * Math.cos(clampedBackRad),
    y: hip.y + torso * Math.sin(clampedBackRad),
  };

  const shToHood = Math.hypot(hoodTarget.x - sh.x, hoodTarget.y - sh.y) || 1;
  let elbow, hand, handGapMm = 0;
  if (shToHood > upperArm + forearm) {
    // Rider's arms cannot physically reach the hoods! Lock straight and show gap.
    handGapMm = Math.round(shToHood - (upperArm + forearm));
    const ux = (hoodTarget.x - sh.x) / shToHood;
    const uy = (hoodTarget.y - sh.y) / shToHood;
    elbow = { x: sh.x + upperArm * ux, y: sh.y + upperArm * uy };
    hand = { x: sh.x + (upperArm + forearm) * ux, y: sh.y + (upperArm + forearm) * uy };
  } else {
    hand = hoodTarget;
    elbow = solve2LinkIK(sh.x, sh.y, hand.x, hand.y, upperArm, forearm, -1);
  }

  const head = {
    x: sh.x + 125 * Math.cos(clampedBackRad * 0.65),
    y: sh.y + 125 * Math.sin(clampedBackRad * 0.65) + 45,
  };

  function solveLeg(angleRad) {
    const pedal = {
      x: crankLen * Math.cos(angleRad),
      y: crankLen * Math.sin(angleRad),
    };
    const heelAngle = ((12 + 6 * Math.sin(angleRad)) * Math.PI) / 180;
    const targetAnkle = {
      x: pedal.x - footLever * Math.cos(heelAngle),
      y: pedal.y + footLever * Math.sin(heelAngle) + 52,
    };

    const dxHA = targetAnkle.x - hip.x;
    const dyHA = targetAnkle.y - hip.y;
    const distHA = Math.hypot(dxHA, dyHA) || 1;

    if (distHA >= thigh + shin) {
      // Leg CANNOT reach the pedal! Lock leg fully straight (180°) and leave shoe hanging above pedal!
      const ux = dxHA / distHA;
      const uy = dyHA / distHA;
      const knee = { x: hip.x + thigh * ux, y: hip.y + thigh * uy };
      const ankle = { x: hip.x + (thigh + shin) * ux, y: hip.y + (thigh + shin) * uy };
      // Foot hangs down from actual ankle, NOT teleported to the pedal!
      const shoeTip = {
        x: ankle.x + footLever * Math.cos(heelAngle),
        y: ankle.y - footLever * Math.sin(heelAngle) - 20,
      };
      const gapMm = Math.round(distHA - (thigh + shin));
      return { pedal, ankle, shoeTip, knee, kneeDeg: 180, pedalGapMm: gapMm };
    }

    const knee = solve2LinkIK(hip.x, hip.y, targetAnkle.x, targetAnkle.y, thigh, shin, 1);
    const v1x = hip.x - knee.x;
    const v1y = hip.y - knee.y;
    const v2x = targetAnkle.x - knee.x;
    const v2y = targetAnkle.y - knee.y;
    const cosA = (v1x * v2x + v1y * v2y) / (Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y) || 1);
    const kneeDeg = (Math.acos(Math.max(-1, Math.min(1, cosA))) * 180) / Math.PI;
    return { pedal, ankle: targetAnkle, shoeTip: pedal, knee, kneeDeg, pedalGapMm: 0 };
  }

  const rightLeg = solveLeg(crankAngleRad);
  const leftLeg = solveLeg(crankAngleRad + Math.PI);
  // Also evaluate worst-case bottom-of-stroke (BDC) gap so HUD always alerts even when crank is at TDC!
  const bdcLeg = solveLeg(-Math.PI * 0.56);
  const torsoDeg = Math.round((clampedBackRad * 180) / Math.PI);

  return {
    hip,
    shoulder: sh,
    elbow,
    hand,
    hoodTarget,
    handGapMm,
    head,
    rightLeg,
    leftLeg,
    maxPedalGapMm: bdcLeg.pedalGapMm,
    torsoDeg,
    kneeDeg: Math.round(rightLeg.kneeDeg),
    shoeLen,
  };
}

function lerpObj(a, b, t) {
  const out = {};
  for (const k of Object.keys(b)) {
    if (typeof b[k] === "number" && typeof a[k] === "number") {
      out[k] = a[k] + (b[k] - a[k]) * t;
    } else if (b[k] && typeof b[k] === "object" && a[k]) {
      out[k] = lerpObj(a[k], b[k], t);
    } else {
      out[k] = b[k];
    }
  }
  return out;
}

// =============================================================================
// Interactive FitStage Controller (3D WebGL + 2D SVG Fallback)
// =============================================================================

export class FitStage {
  constructor(containerEl, options = {}) {
    this.container = containerEl;
    this.options = options;
    this.mode = "new"; // 'new' | 'compare' | 'current'
    this.renderMode = "3d"; // '3d' | '2d'
    this.pedaling = true;
    this.crankAngle = -Math.PI * 0.42; // starts near BDC so knee extension is visible
    this.morphT = 1.0;
    this.morphActive = false;
    this.morphStart = 0;

    this.currentBike = null;
    this.targetBike = null;
    this.riderProfile = null;
    this.meta = {};

    // Orbit camera state (opens from exact side view per Q20!)
    this.camAzimuth = 0; // 0 = pure side profile (+Z looking at XY plane)
    this.camElevation = 0.06;
    this.camDistance = 2.75;
    this.camTarget = new THREE.Vector3(0.08, 0.78, 0);

    this.rafId = null;
    this.webglReady = false;
    this.disposed = false;

    this._initDOM();
    this._initWebGL();
    this._bindInteractions();
    this._startLoop();
  }

  _initDOM() {
    this.container.innerHTML = `
      <div class="stage-canvas-wrap">
        <canvas class="stage-webgl"></canvas>
        <svg class="stage-svg" viewBox="-780 -1380 1680 1760" preserveAspectRatio="xMidYMid meet" aria-hidden="true"></svg>
        <div class="stage-hud-top">
          <div class="stage-delta-pill" data-role="delta-pill"></div>
          <div class="stage-angles" data-role="angles-pill">
            <span>Knee <strong data-role="knee-deg">—°</strong></span>
            <span>Back <strong data-role="back-deg">—°</strong></span>
          </div>
        </div>
        <div class="stage-hint">Drag to rotate · Pinch/scroll to zoom</div>
      </div>
      <div class="stage-controls">
        <div class="stage-btn-group">
          <button type="button" class="stage-btn active" data-bike-mode="new">New Bike</button>
          <button type="button" class="stage-btn" data-bike-mode="compare">Overlay</button>
          <button type="button" class="stage-btn" data-bike-mode="current">Current</button>
        </div>
        <div class="stage-btn-group">
          <button type="button" class="stage-btn accent" data-action="replay">↻ Replay</button>
          <button type="button" class="stage-btn active" data-action="pedal">⏸ Pedal</button>
          <button type="button" class="stage-btn" data-cam="side">Side</button>
          <button type="button" class="stage-btn" data-cam="threequarter">3/4</button>
          <button type="button" class="stage-btn" data-action="toggle-dim">2D</button>
        </div>
      </div>
      <p class="sr-only" data-role="sr-summary" aria-live="polite"></p>
    `;

    this.canvas = this.container.querySelector(".stage-webgl");
    this.svgEl = this.container.querySelector(".stage-svg");
    this.deltaPill = this.container.querySelector('[data-role="delta-pill"]');
    this.kneeEl = this.container.querySelector('[data-role="knee-deg"]');
    this.backEl = this.container.querySelector('[data-role="back-deg"]');
    this.srEl = this.container.querySelector('[data-role="sr-summary"]');
    this.hintEl = this.container.querySelector(".stage-hint");

    // Control buttons
    this.container.querySelectorAll("[data-bike-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.mode = btn.dataset.bikeMode;
        this.morphActive = false;
        this.morphT = this.mode === "current" ? 0 : 1;
        this.container.querySelectorAll("[data-bike-mode]").forEach((b) => b.classList.toggle("active", b === btn));
        this._syncScene();
      });
    });

    const replayBtn = this.container.querySelector('[data-action="replay"]');
    replayBtn.addEventListener("click", () => this.replayMorph());

    const pedalBtn = this.container.querySelector('[data-action="pedal"]');
    pedalBtn.addEventListener("click", () => {
      this.pedaling = !this.pedaling;
      pedalBtn.textContent = this.pedaling ? "⏸ Pedal" : "▶ Pedal";
      pedalBtn.classList.toggle("active", this.pedaling);
    });

    this.container.querySelectorAll("[data-cam]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.cam === "side") {
          this.camAzimuth = 0;
          this.camElevation = 0.06;
          this.camDistance = 2.75;
        } else {
          this.camAzimuth = 0.58;
          this.camElevation = 0.24;
          this.camDistance = 2.85;
        }
        this._updateCamera();
      });
    });

    const dimBtn = this.container.querySelector('[data-action="toggle-dim"]');
    dimBtn.addEventListener("click", () => {
      if (!this.webglReady) return;
      this.renderMode = this.renderMode === "3d" ? "2d" : "3d";
      dimBtn.textContent = this.renderMode === "3d" ? "2D" : "3D";
      this._applyRenderModeVisibility();
      this._syncScene();
    });
  }

  _applyRenderModeVisibility() {
    const is3d = this.renderMode === "3d" && this.webglReady;
    this.canvas.style.display = is3d ? "block" : "none";
    this.svgEl.style.display = is3d ? "none" : "block";
    this.hintEl.style.display = is3d ? "block" : "none";
  }

  _initWebGL() {
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setClearColor(0xf2f0ea, 1);

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(34, 16 / 10, 0.05, 20);

      // Clean studio lighting
      const hemi = new THREE.HemisphereLight(0xffffff, 0xd9d4c7, 1.1);
      this.scene.add(hemi);

      const key = new THREE.DirectionalLight(0xfffaf0, 1.15);
      key.position.set(2.2, 3.8, 3.2);
      this.scene.add(key);

      const rim = new THREE.DirectionalLight(0xdbeafe, 0.55);
      rim.position.set(-2.5, 2.0, -2.5);
      this.scene.add(rim);

      // Minimal studio floor line & subtle shadow mat
      const floorGeo = new THREE.PlaneGeometry(5, 3);
      const floorMat = new THREE.MeshStandardMaterial({ color: 0xeceae2, roughness: 0.95 });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0;
      this.scene.add(floor);

      const lineMat = new THREE.LineBasicMaterial({ color: 0xd2cec3 });
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-1.3, 0.002, 0),
        new THREE.Vector3(1.5, 0.002, 0),
      ]);
      this.scene.add(new THREE.Line(lineGeo, lineMat));

      this.bikeGroup = new THREE.Group();
      this.ghostGroup = new THREE.Group();
      this.riderGroup = new THREE.Group();
      this.deltaGroup = new THREE.Group();
      this.scene.add(this.ghostGroup);
      this.scene.add(this.bikeGroup);
      this.scene.add(this.riderGroup);
      this.scene.add(this.deltaGroup);

      this._resize();
      this._updateCamera();
      this.webglReady = true;
      this._applyRenderModeVisibility();

      this._resizeObserver = new ResizeObserver(() => this._resize());
      this._resizeObserver.observe(this.container);
    } catch (err) {
      console.warn("WebGL unavailable, falling back to 2D SVG side view:", err);
      this.webglReady = false;
      this.renderMode = "2d";
      this._applyRenderModeVisibility();
    }
  }

  _resize() {
    if (!this.renderer || !this.canvas) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const w = Math.max(260, rect.width);
    const h = Math.max(240, rect.height);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  _updateCamera() {
    if (!this.camera) return;
    const r = this.camDistance;
    const x = this.camTarget.x + r * Math.sin(this.camAzimuth) * Math.cos(this.camElevation);
    const y = this.camTarget.y + r * Math.sin(this.camElevation);
    const z = this.camTarget.z + r * Math.cos(this.camAzimuth) * Math.cos(this.camElevation);
    this.camera.position.set(x, y, z);
    this.camera.lookAt(this.camTarget);
  }

  _bindInteractions() {
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let pinchDist = 0;

    const onDown = (x, y) => {
      dragging = true;
      lastX = x;
      lastY = y;
    };
    const onMove = (x, y) => {
      if (!dragging) return;
      const dx = x - lastX;
      const dy = y - lastY;
      lastX = x;
      lastY = y;
      this.camAzimuth -= dx * 0.008;
      this.camElevation = Math.max(-0.08, Math.min(1.05, this.camElevation + dy * 0.006));
      this._updateCamera();
    };
    const onUp = () => {
      dragging = false;
    };

    this.canvas.addEventListener("mousedown", (e) => onDown(e.clientX, e.clientY));
    window.addEventListener("mousemove", (e) => onMove(e.clientX, e.clientY));
    window.addEventListener("mouseup", onUp);

    this.canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        this.camDistance = Math.max(1.35, Math.min(4.0, this.camDistance + e.deltaY * 0.0015));
        this._updateCamera();
      },
      { passive: false }
    );

    // Touch orbit & pinch zoom for mobile phones!
    this.canvas.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length === 1) {
          onDown(e.touches[0].clientX, e.touches[0].clientY);
        } else if (e.touches.length === 2) {
          dragging = false;
          pinchDist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
        }
      },
      { passive: true }
    );
    this.canvas.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length === 1 && dragging) {
          e.preventDefault();
          onMove(e.touches[0].clientX, e.touches[0].clientY);
        } else if (e.touches.length === 2) {
          e.preventDefault();
          const d = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          const delta = pinchDist - d;
          pinchDist = d;
          this.camDistance = Math.max(1.35, Math.min(4.0, this.camDistance + delta * 0.005));
          this._updateCamera();
        }
      },
      { passive: false }
    );
    this.canvas.addEventListener("touchend", () => {
      dragging = false;
    });
  }

  /**
   * Load current bike + target candidate bike + rider profile, then play morph animation!
   */
  setComparison({ currentBike, targetBike, riderProfile, deltaText, nearMissReason, singleBike = false }) {
    this.currentBike = currentBike;
    this.targetBike = targetBike || currentBike;
    this.riderProfile = riderProfile;
    this.singleBike = singleBike;
    this.meta = { deltaText: deltaText || "", nearMissReason: nearMissReason || "" };

    // Hide compare/current buttons if previewing only current bike in Measuring Guide
    const compareGroup = this.container.querySelectorAll("[data-bike-mode], [data-action='replay']");
    compareGroup.forEach((el) => {
      el.style.display = singleBike ? "none" : "";
    });

    if (singleBike) {
      this.mode = "new";
      this.morphT = 1;
      this.morphActive = false;
      this.deltaPill.textContent = "Your current bike position";
      this.deltaPill.className = "stage-delta-pill neutral";
    } else {
      this.mode = "compare";
      this.container.querySelectorAll("[data-bike-mode]").forEach((b) =>
        b.classList.toggle("active", b.dataset.bikeMode === "compare")
      );
      this.deltaPill.textContent = nearMissReason || deltaText || "Exact position match";
      this.deltaPill.className = "stage-delta-pill " + (nearMissReason ? "warn" : "good");
      this.replayMorph();
    }

    if (this.srEl) {
      this.srEl.textContent = singleBike
        ? "Animated side view of your current bike fit."
        : `Fit comparison animation: ${deltaText || ""}. ${nearMissReason || ""}`;
    }
    this._syncScene();
  }

  replayMorph() {
    if (this.singleBike) return;
    this.morphActive = true;
    this.morphT = 0;
    this.morphStart = performance.now();
  }

  // ---- Three.js Mesh Builders ----

  _clearGroup(grp) {
    while (grp.children.length > 0) {
      const child = grp.children.pop();
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
    }
  }

  _tube(p1, p2, radius, mat, z1 = 0, z2 = 0) {
    const v1 = new THREE.Vector3(p1.x, p1.y, z1);
    const v2 = new THREE.Vector3(p2.x, p2.y, z2);
    const dir = new THREE.Vector3().subVectors(v2, v1);
    const len = dir.length();
    if (len < 0.001) return new THREE.Object3D();
    const geo = new THREE.CylinderGeometry(radius, radius, len, 10);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(v1).add(v2).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return mesh;
  }

  _buildBike3D(group, pts, style = "solid", refFloorY = null) {
    this._clearGroup(group);
    const s = 0.001; // mm -> meters
    const yOff = -(refFloorY ?? pts.floorY); // Keep BB & ground reference consistent across sizes
    const P = (pt) => ({ x: pt.x * s, y: (pt.y + yOff) * s });

    const isGhost = style === "ghost";
    const frameMat = isGhost
      ? new THREE.MeshStandardMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.28, roughness: 0.6 })
      : new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.32, metalness: 0.25 });
    const accentMat = isGhost
      ? new THREE.MeshStandardMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.35 })
      : new THREE.MeshStandardMaterial({ color: 0xd94826, roughness: 0.38, metalness: 0.15 });
    const tireMat = isGhost
      ? new THREE.MeshStandardMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.2 })
      : new THREE.MeshStandardMaterial({ color: 0x262a2e, roughness: 0.85 });
    const rimMat = isGhost
      ? tireMat
      : new THREE.MeshStandardMaterial({ color: 0x14171a, roughness: 0.3, metalness: 0.3 });
    const metalMat = isGhost
      ? frameMat
      : new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.35, metalness: 0.7 });

    const bb = P(pts.bb);
    const fa = P(pts.frontAxle);
    const ra = P(pts.rearAxle);
    const htT = P(pts.htTop);
    const htB = P(pts.htBot);
    const stT = P(pts.stTop);
    const ttF = P(pts.ttFront);
    const ttR = P(pts.ttRear);
    const ssT = P(pts.ssTop);
    const sadR = P(pts.saddleRail);
    const sadT = P(pts.saddleTop);
    const stC = P(pts.steererClamp);
    const bar = P(pts.barClamp);
    const hood = P(pts.hoods);
    const drop = P(pts.drops);

    const wR = pts.wheelR * s;
    const tireR = Math.max(0.013, (pts.tireWidthMm * s) / 2);

    // Wheels (deep aero carbon rim + rubber tire + hub + disc rotor)
    [fa, ra].forEach((hub) => {
      const tire = new THREE.Mesh(new THREE.TorusGeometry(wR - tireR, tireR, 12, 40), tireMat);
      tire.position.set(hub.x, hub.y, 0);
      group.add(tire);

      if (!isGhost) {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(wR - tireR * 2.4, 0.018, 8, 40), rimMat);
        rim.position.set(hub.x, hub.y, 0);
        group.add(rim);

        const hubMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.1, 12), metalMat);
        hubMesh.rotation.x = Math.PI / 2;
        hubMesh.position.set(hub.x, hub.y, 0);
        group.add(hubMesh);

        // Disc rotor
        const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.003, 20), metalMat);
        rotor.rotation.x = Math.PI / 2;
        rotor.position.set(hub.x, hub.y, -0.042);
        group.add(rotor);
      }
    });

    // Main carbon triangle
    group.add(this._tube(bb, htB, 0.022, frameMat)); // Down tube
    group.add(this._tube(bb, stT, 0.017, frameMat)); // Seat tube
    group.add(this._tube(ttR, ttF, 0.016, frameMat)); // Top tube
    group.add(this._tube(htB, htT, 0.021, frameMat)); // Head tube

    // Rear stays (left & right)
    [-0.052, 0.052].forEach((zOff) => {
      group.add(this._tube(bb, ra, 0.01, frameMat, zOff * 0.45, zOff));
      group.add(this._tube(ssT, ra, 0.008, frameMat, zOff * 0.3, zOff));
      group.add(this._tube(htB, fa, 0.012, frameMat, zOff * 0.35, zOff));
    });

    // Seatpost & sculpted saddle
    group.add(this._tube(stT, sadR, 0.013, frameMat));
    const saddleGeo = new THREE.BoxGeometry(0.25, 0.024, 0.135);
    const saddleMesh = new THREE.Mesh(saddleGeo, isGhost ? frameMat : accentMat);
    saddleMesh.position.set(sadT.x + 0.015, sadT.y - 0.01, 0);
    group.add(saddleMesh);

    // Spacers (highlighted in vermilion accent!) & stem
    group.add(this._tube(htT, stC, 0.016, accentMat));
    group.add(this._tube(stC, bar, 0.015, frameMat));

    // Drop handlebars (left & right sides, width ~400 mm)
    const halfW = 0.19;
    group.add(this._tube(bar, bar, 0.015, frameMat, -halfW, halfW));
    [-halfW, halfW].forEach((zW) => {
      group.add(this._tube(bar, hood, 0.012, frameMat, zW, zW));
      group.add(this._tube(hood, drop, 0.012, frameMat, zW, zW));
      // Brake hood lever
      const hoodMesh = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.07, 0.026), accentMat);
      hoodMesh.position.set(hood.x + 0.012, hood.y + 0.02, zW);
      hoodMesh.rotation.z = -0.25;
      group.add(hoodMesh);
    });

    // Chainring
    if (!isGhost) {
      const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.006, 24), metalMat);
      cr.rotation.x = Math.PI / 2;
      cr.position.set(bb.x, bb.y, 0.045);
      group.add(cr);
    }
  }

  _buildRider3D(pts, pose, refFloorY = null) {
    this._clearGroup(this.riderGroup);
    const s = 0.001;
    const yOff = -(refFloorY ?? pts.floorY);
    const P = (pt) => ({ x: pt.x * s, y: (pt.y + yOff) * s });

    const kitMat = new THREE.MeshStandardMaterial({ color: 0x2a323b, roughness: 0.65 });
    const jerseyMat = new THREE.MeshStandardMaterial({ color: 0x3b4856, roughness: 0.6 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9b391, roughness: 0.7 });
    const helmetMat = new THREE.MeshStandardMaterial({ color: 0xf6f5f1, roughness: 0.3 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xd94826, roughness: 0.45 });
    const crankMat = new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.3, metalness: 0.6 });

    const bb = P(pts.bb);
    const hip = P(pose.hip);
    const sh = P(pose.shoulder);
    const elb = P(pose.elbow);
    const hand = P(pose.hand);
    const head = P(pose.head);

    // Torso & Pelvis
    this.riderGroup.add(this._tube(hip, sh, 0.072, jerseyMat));
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 12), kitMat);
    pelvis.position.set(hip.x, hip.y, 0);
    this.riderGroup.add(pelvis);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.076, 12, 12), jerseyMat);
    chest.position.set(sh.x, sh.y, 0);
    this.riderGroup.add(chest);

    // Head & Aero Helmet
    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.074, 14, 14), skinMat);
    headMesh.position.set(head.x, head.y, 0);
    this.riderGroup.add(headMesh);

    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.084, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), helmetMat);
    helmet.position.set(head.x - 0.008, head.y + 0.01, 0);
    helmet.scale.set(1.22, 0.96, 1.0);
    helmet.rotation.z = -0.18;
    this.riderGroup.add(helmet);

    // Arms (left & right)
    [-0.17, 0.17].forEach((zArm) => {
      const zHand = zArm > 0 ? 0.19 : -0.19;
      this.riderGroup.add(this._tube(sh, elb, 0.032, jerseyMat, zArm, zArm * 1.04));
      this.riderGroup.add(this._tube(elb, hand, 0.026, skinMat, zArm * 1.04, zHand));
      const elbJoint = new THREE.Mesh(new THREE.SphereGeometry(0.029, 10, 10), skinMat);
      elbJoint.position.set(elb.x, elb.y, zArm * 1.04);
      this.riderGroup.add(elbJoint);
    });

    // Legs & Crank Arms (right = +Z near camera, left = -Z far side)
    [
      { leg: pose.rightLeg, zHip: 0.075, zPedal: 0.09 },
      { leg: pose.leftLeg, zHip: -0.075, zPedal: -0.09 },
    ].forEach(({ leg, zHip, zPedal }) => {
      const knee = P(leg.knee);
      const ankle = P(leg.ankle);
      const pedal = P(leg.pedal);

      // Crank arm
      this.riderGroup.add(this._tube(bb, pedal, 0.011, crankMat, zPedal * 0.72, zPedal * 0.85));

      // Thigh & Shin
      this.riderGroup.add(this._tube(hip, knee, 0.052, kitMat, zHip, zPedal));
      this.riderGroup.add(this._tube(knee, ankle, 0.035, skinMat, zPedal, zPedal));

      const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), skinMat);
      kneeJoint.position.set(knee.x, knee.y, zPedal);
      this.riderGroup.add(kneeJoint);

      const shoeTip = P(leg.shoeTip);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(pose.shoeLen * s, 0.045, 0.075), shoeMat);
      shoe.position.set((ankle.x + shoeTip.x) / 2 + 0.02, (ankle.y + shoeTip.y) / 2 - 0.01, zPedal);
      shoe.rotation.z = Math.atan2(shoeTip.y - ankle.y, shoeTip.x - ankle.x);
      this.riderGroup.add(shoe);

      // Pedal spindle marker
      const pedalDot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.014, 0.06), crankMat);
      pedalDot.position.set(pedal.x, pedal.y, zPedal);
      this.riderGroup.add(pedalDot);
    });
  }

  _buildDeltaArrows3D(curPts, tgtPts) {
    this._clearGroup(this.deltaGroup);
    if (this.singleBike || this.mode === "current") return;

    const s = 0.001;
    const yOff = -curPts.floorY;
    const dx = tgtPts.barClamp.x - curPts.barClamp.x;
    const dy = tgtPts.barClamp.y - curPts.barClamp.y;
    const dist = Math.hypot(dx, dy);
    if (dist >= 2) {
      const from = new THREE.Vector3(curPts.barClamp.x * s, (curPts.barClamp.y + yOff) * s, 0.24);
      const to = new THREE.Vector3(tgtPts.barClamp.x * s, (tgtPts.barClamp.y + yOff) * s, 0.24);
      const dir = new THREE.Vector3().subVectors(to, from);
      const arrow = new THREE.ArrowHelper(dir.clone().normalize(), from, Math.max(0.035, dir.length()), 0xd94826, 0.03, 0.02);
      this.deltaGroup.add(arrow);
    }
    const sdx = tgtPts.saddleTop.x - curPts.saddleTop.x;
    const sdy = tgtPts.saddleTop.y - curPts.saddleTop.y;
    if (Math.hypot(sdx, sdy) >= 3) {
      const fromS = new THREE.Vector3(curPts.saddleTop.x * s, (curPts.saddleTop.y + yOff) * s, 0.12);
      const toS = new THREE.Vector3(tgtPts.saddleTop.x * s, (tgtPts.saddleTop.y + yOff) * s, 0.12);
      const dirS = new THREE.Vector3().subVectors(toS, fromS);
      const arrowS = new THREE.ArrowHelper(dirS.clone().normalize(), fromS, Math.max(0.035, dirS.length()), 0xe11d48, 0.03, 0.02);
      this.deltaGroup.add(arrowS);
    }
  }

  // ---- 2D SVG Fallback Blueprint Renderer ----

  _render2D(activePts, pose, curPts) {
    const svgY = (y) => -y; // Flip Y for SVG coordinates (BB at 0,0)
    const showGhost = !this.singleBike && this.mode === "compare" && curPts;

    const drawFrameSvg = (pts, stroke, accent, dashed = false) => {
      const dash = dashed ? 'stroke-dasharray="10 7" opacity="0.45"' : "";
      return `
        <g ${dash}>
          <circle cx="${pts.rearAxle.x}" cy="${svgY(pts.rearAxle.y)}" r="${pts.wheelR}" fill="none" stroke="${stroke}" stroke-width="${dashed ? 8 : 20}"/>
          <circle cx="${pts.frontAxle.x}" cy="${svgY(pts.frontAxle.y)}" r="${pts.wheelR}" fill="none" stroke="${stroke}" stroke-width="${dashed ? 8 : 20}"/>
          <line x1="${pts.bb.x}" y1="${svgY(pts.bb.y)}" x2="${pts.rearAxle.x}" y2="${svgY(pts.rearAxle.y)}" stroke="${stroke}" stroke-width="12" stroke-linecap="round"/>
          <line x1="${pts.ssTop.x}" y1="${svgY(pts.ssTop.y)}" x2="${pts.rearAxle.x}" y2="${svgY(pts.rearAxle.y)}" stroke="${stroke}" stroke-width="10" stroke-linecap="round"/>
          <line x1="${pts.bb.x}" y1="${svgY(pts.bb.y)}" x2="${pts.stTop.x}" y2="${svgY(pts.stTop.y)}" stroke="${stroke}" stroke-width="18" stroke-linecap="round"/>
          <line x1="${pts.bb.x}" y1="${svgY(pts.bb.y)}" x2="${pts.htBot.x}" y2="${svgY(pts.htBot.y)}" stroke="${stroke}" stroke-width="22" stroke-linecap="round"/>
          <line x1="${pts.ttRear.x}" y1="${svgY(pts.ttRear.y)}" x2="${pts.ttFront.x}" y2="${svgY(pts.ttFront.y)}" stroke="${stroke}" stroke-width="16" stroke-linecap="round"/>
          <line x1="${pts.htBot.x}" y1="${svgY(pts.htBot.y)}" x2="${pts.htTop.x}" y2="${svgY(pts.htTop.y)}" stroke="${stroke}" stroke-width="22" stroke-linecap="round"/>
          <line x1="${pts.htBot.x}" y1="${svgY(pts.htBot.y)}" x2="${pts.frontAxle.x}" y2="${svgY(pts.frontAxle.y)}" stroke="${stroke}" stroke-width="14" stroke-linecap="round"/>
          <line x1="${pts.stTop.x}" y1="${svgY(pts.stTop.y)}" x2="${pts.saddleRail.x}" y2="${svgY(pts.saddleRail.y)}" stroke="${stroke}" stroke-width="13" stroke-linecap="round"/>
          <line x1="${pts.htTop.x}" y1="${svgY(pts.htTop.y)}" x2="${pts.steererClamp.x}" y2="${svgY(pts.steererClamp.y)}" stroke="${accent}" stroke-width="18" stroke-linecap="round"/>
          <line x1="${pts.steererClamp.x}" y1="${svgY(pts.steererClamp.y)}" x2="${pts.barClamp.x}" y2="${svgY(pts.barClamp.y)}" stroke="${stroke}" stroke-width="16" stroke-linecap="round"/>
          <path d="M ${pts.barClamp.x} ${svgY(pts.barClamp.y)} L ${pts.hoods.x} ${svgY(pts.hoods.y)} Q ${pts.hoods.x + 25} ${svgY(pts.barClamp.y - 60)} ${pts.drops.x} ${svgY(pts.drops.y)}" fill="none" stroke="${stroke}" stroke-width="13" stroke-linecap="round"/>
          <rect x="${pts.saddleTop.x - 115}" y="${svgY(pts.saddleTop.y) - 10}" width="245" height="22" rx="10" fill="${accent}"/>
          <circle cx="${pts.barClamp.x}" cy="${svgY(pts.barClamp.y)}" r="12" fill="${accent}"/>
        </g>
      `;
    };

    const legSvg = (leg, opacity = 1) => `
      <g opacity="${opacity}">
        <line x1="0" y1="0" x2="${leg.pedal.x}" y2="${svgY(leg.pedal.y)}" stroke="#64748B" stroke-width="12" stroke-linecap="round"/>
        <circle cx="${leg.pedal.x}" cy="${svgY(leg.pedal.y)}" r="12" fill="#475569"/>
        <line x1="${pose.hip.x}" y1="${svgY(pose.hip.y)}" x2="${leg.knee.x}" y2="${svgY(leg.knee.y)}" stroke="#2A323B" stroke-width="46" stroke-linecap="round"/>
        <line x1="${leg.knee.x}" y1="${svgY(leg.knee.y)}" x2="${leg.ankle.x}" y2="${svgY(leg.ankle.y)}" stroke="#D9B391" stroke-width="32" stroke-linecap="round"/>
        <line x1="${leg.ankle.x}" y1="${svgY(leg.ankle.y)}" x2="${leg.shoeTip.x + 42}" y2="${svgY(leg.shoeTip.y)}" stroke="#D94826" stroke-width="26" stroke-linecap="round"/>
      </g>
    `;

    const floorY = svgY((curPts || activePts).floorY);
    const barDeltaLine = (!this.singleBike && this.mode !== "current" && curPts && Math.hypot(activePts.barClamp.x - curPts.barClamp.x, activePts.barClamp.y - curPts.barClamp.y) > 3)
      ? `<line x1="${curPts.barClamp.x}" y1="${svgY(curPts.barClamp.y)}" x2="${activePts.barClamp.x}" y2="${svgY(activePts.barClamp.y)}" stroke="#D94826" stroke-width="10" stroke-dasharray="12 8" stroke-linecap="round"/>`
      : "";
    const sadDeltaLine = (!this.singleBike && this.mode !== "current" && curPts && Math.hypot(activePts.saddleTop.x - curPts.saddleTop.x, activePts.saddleTop.y - curPts.saddleTop.y) > 3)
      ? `<line x1="${curPts.saddleTop.x}" y1="${svgY(curPts.saddleTop.y)}" x2="${activePts.saddleTop.x}" y2="${svgY(activePts.saddleTop.y)}" stroke="#E11D48" stroke-width="10" stroke-dasharray="12 8" stroke-linecap="round"/>`
      : "";
    this.svgEl.innerHTML = `
      <line x1="-800" y1="${floorY}" x2="900" y2="${floorY}" stroke="#CFCBC0" stroke-width="4"/>
      ${showGhost ? drawFrameSvg(curPts, "#2563EB", "#2563EB", true) : ""}
      ${legSvg(pose.leftLeg, 0.45)}
      ${drawFrameSvg(activePts, "#181C21", "#D94826", false)}
      ${legSvg(pose.rightLeg, 0.96)}
      <line x1="${pose.hip.x}" y1="${svgY(pose.hip.y)}" x2="${pose.shoulder.x}" y2="${svgY(pose.shoulder.y)}" stroke="#3B4856" stroke-width="64" stroke-linecap="round"/>
      <line x1="${pose.shoulder.x}" y1="${svgY(pose.shoulder.y)}" x2="${pose.elbow.x}" y2="${svgY(pose.elbow.y)}" stroke="#3B4856" stroke-width="30" stroke-linecap="round"/>
      <line x1="${pose.elbow.x}" y1="${svgY(pose.elbow.y)}" x2="${pose.hand.x}" y2="${svgY(pose.hand.y)}" stroke="#D9B391" stroke-width="24" stroke-linecap="round"/>
      <circle cx="${pose.head.x}" cy="${svgY(pose.head.y)}" r="68" fill="#D9B391"/>
      <path d="M ${pose.head.x - 78} ${svgY(pose.head.y) - 6} A 82 68 0 0 1 ${pose.head.x + 82} ${svgY(pose.head.y) - 10} Z" fill="#F6F5F1" stroke="#181C21" stroke-width="6"/>
      ${barDeltaLine}
      ${sadDeltaLine}
    `;
  }

  _syncScene() {
    if (!this.targetBike) return;
    const curPts = computeBikePoints(
      this.currentBike.geometry,
      this.currentBike.setup,
      this.currentBike.coords,
      this.riderProfile?.tire_width_mm || 28
    );
    const tgtPts = computeBikePoints(
      this.targetBike.geometry,
      this.targetBike.setup,
      this.targetBike.coords,
      this.riderProfile?.tire_width_mm || 28
    );

    const t = this.mode === "current" ? 0 : this.morphT;
    const activePts = t <= 0.001 ? curPts : t >= 0.999 ? tgtPts : lerpObj(curPts, tgtPts, t);
    // Keep the stick figure FIXED in the rider's current bike posture so ONLY the bike changes across target sizes!
    const pose = computeRiderPose(curPts, this.riderProfile, this.crankAngle);
    const tgtPose = (!this.singleBike && this.mode !== "current")
      ? computeRiderPose(tgtPts, this.riderProfile, this.crankAngle)
      : pose;

    if (this.kneeEl) this.kneeEl.textContent = `${pose.kneeDeg}°`;
    if (this.backEl) this.backEl.textContent = `${pose.torsoDeg}°`;

    if (this.deltaPill && !this.singleBike && this.mode !== "current") {
      if (tgtPose.maxPedalGapMm > 3) {
        this.deltaPill.textContent = `⚠ Leg too short — foot misses pedal by ${tgtPose.maxPedalGapMm} mm at bottom of stroke!`;
        this.deltaPill.className = "stage-delta-pill warn";
      } else if (tgtPose.handGapMm > 3) {
        this.deltaPill.textContent = `⚠ Reach too long — hands fall ${tgtPose.handGapMm} mm short of hoods!`;
        this.deltaPill.className = "stage-delta-pill warn";
      } else {
        this.deltaPill.textContent = this.meta.nearMissReason || this.meta.deltaText || "Exact position match";
        this.deltaPill.className = "stage-delta-pill " + (this.meta.nearMissReason ? "warn" : "good");
      }
    }

    if (this.renderMode === "3d" && this.webglReady) {
      this._buildBike3D(this.bikeGroup, activePts, "solid", curPts.floorY);
      if (!this.singleBike && (this.mode === "compare" || this.morphActive)) {
        this._buildBike3D(this.ghostGroup, curPts, "ghost", curPts.floorY);
      } else {
        this._clearGroup(this.ghostGroup);
      }
      this._buildRider3D(curPts, pose, curPts.floorY);
      this._buildDeltaArrows3D(curPts, tgtPts);
      this.renderer.render(this.scene, this.camera);
    } else {
      this._render2D(activePts, pose, curPts);
    }
  }

  _startLoop() {
    let lastTime = performance.now();
    const tick = (now) => {
      if (this.disposed) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      let needsUpdate = false;
      if (this.pedaling) {
        // Gentle slow-motion cadence (~15 RPM) so knee extension & reach are easy to inspect
        this.crankAngle -= dt * 1.6;
        needsUpdate = true;
      }
      if (this.morphActive) {
        const elapsed = (now - this.morphStart) / 1800;
        if (elapsed >= 1) {
          this.morphT = 1;
          this.morphActive = false;
        } else {
          // Smooth cubic ease-in-out
          this.morphT = elapsed < 0.5 ? 4 * elapsed * elapsed * elapsed : 1 - Math.pow(-2 * elapsed + 2, 3) / 2;
        }
        needsUpdate = true;
      }

      if (needsUpdate && this.targetBike) {
        this._syncScene();
      } else if (this.renderMode === "3d" && this.webglReady && this.renderer) {
        this.renderer.render(this.scene, this.camera);
      }

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this._resizeObserver) this._resizeObserver.disconnect();
    if (this.renderer) this.renderer.dispose();
  }
}
