/**
 * Fit-First Bike Studio — Focused Mobile + Web PWA Controller
 */

import { GLOSSARY, tr, trGrade, formatLength, formatSignedLength } from "./i18n.js";
import { GUIDE_STEPS } from "./guide.js";
import { FitStage } from "./viewer3d.js";

const STORAGE_KEY = "fitfirst_studio_v5";

const state = {
  lang: "en",
  unit: "in",
  activeView: "fit",
  fitMode: "guide",
  guideStep: 0,
  catalog: [],

  profileLabel: "Hai's XDS X-Lab RS7 (XS)",
  currentModelId: "xds-xlab-rs7",
  currentSize: "XS",
  targetModelId: "cervelo-s5",
  targetSize: null,

  guideInputs: {
    height_mm: 1600, inseam_mm: 686, arm_span_mm: 1600, shoe_size_us: 7.5,
    saddle_height_mm: 610, saddle_setback_mm: 25, stem_length_mm: 90, stem_angle_deg: -6,
    spacers_mm: 30, measured_nose_to_bar_mm: "", measured_bar_drop_mm: "",
    crank_length_mm: 165, bar_reach_mm: 75, bar_drop_mm: 125, tire_width_mm: 28,
  },
  fitProfile: {
    saddle_x: -160.0, saddle_y: 544.2, bar_x: 426.1, bar_y: 606.0,
    crank_length_mm: 165.0, bar_reach_mm: 75.0, bar_drop_mm: 125.0,
    shoe_size_us: 7.5, tire_width_mm: 28.0, height_mm: 1600.0, inseam_mm: 686.0, arm_span_mm: 1600.0,
  },
  aeInputs: { a: 610, b: 584, c: 584, d: 584, e: 876, bbdrop: 72 },
};

let currentPreviewStage = null;
let targetStage = null;
let coordsDirty = false;
let aeDirty = false;

const t = (key, vars) => tr(state.lang, key, vars);

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 2500);
}

async function apiGet(path, payload) {
  const qs = encodeURIComponent(JSON.stringify(payload || {}));
  const res = await fetch(`${path}?payload=${qs}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function saveLocal() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      unit: state.unit, lang: state.lang, profileLabel: state.profileLabel,
      currentModelId: state.currentModelId, currentSize: state.currentSize,
      targetModelId: state.targetModelId, guideInputs: state.guideInputs,
      fitProfile: state.fitProfile, aeInputs: state.aeInputs,
    }));
  } catch (_) {}
}

function loadLocal() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!raw) return;
    Object.assign(state, {
      unit: raw.unit || state.unit, lang: raw.lang || state.lang,
      profileLabel: raw.profileLabel || state.profileLabel,
      currentModelId: raw.currentModelId || state.currentModelId,
      currentSize: raw.currentSize || state.currentSize,
      targetModelId: raw.targetModelId || state.targetModelId,
    });
    if (raw.guideInputs) Object.assign(state.guideInputs, raw.guideInputs);
    if (raw.fitProfile) Object.assign(state.fitProfile, raw.fitProfile);
    if (raw.aeInputs) Object.assign(state.aeInputs, raw.aeInputs);
  } catch (_) {}
}

function displayToMm(v, u = state.unit) { const n = parseFloat(v); return Number.isNaN(n) ? 0 : (u === "in" ? Math.round(n * 25.4 * 10) / 10 : n); }
function mmToDisplay(mm, u = state.unit) { if (mm === "" || mm === null || mm === undefined) return ""; const n = Number(mm); return u === "in" ? (n / 25.4).toFixed(1) : Math.round(n * 10) / 10; }

function syncCoordInputs() {
  document.getElementById("coord-sx").value = mmToDisplay(state.fitProfile.saddle_x);
  document.getElementById("coord-sy").value = mmToDisplay(state.fitProfile.saddle_y);
  document.getElementById("coord-bx").value = mmToDisplay(state.fitProfile.bar_x);
  document.getElementById("coord-by").value = mmToDisplay(state.fitProfile.bar_y);
  document.getElementById("coord-h").value = mmToDisplay(state.fitProfile.height_mm);
  document.getElementById("coord-ins").value = mmToDisplay(state.fitProfile.inseam_mm);
  document.getElementById("coord-crank").value = state.fitProfile.crank_length_mm;
  document.getElementById("coord-shoe").value = state.fitProfile.shoe_size_us;
  coordsDirty = false;
}

function syncAEInputs() {
  document.getElementById("ae-a").value = mmToDisplay(state.aeInputs.a);
  document.getElementById("ae-b").value = mmToDisplay(state.aeInputs.b);
  document.getElementById("ae-c").value = mmToDisplay(state.aeInputs.c);
  document.getElementById("ae-d").value = mmToDisplay(state.aeInputs.d);
  document.getElementById("ae-e").value = mmToDisplay(state.aeInputs.e);
  document.getElementById("ae-bbdrop").value = mmToDisplay(state.aeInputs.bbdrop);
  aeDirty = false;
}

function getCurrentFrameGeometry() {
  const m = state.catalog.find((x) => x.model_id === state.currentModelId);
  if (m) return m.sizes.find((s) => s.size === state.currentSize) || m.sizes[0];
  return { stack_mm: 526, reach_mm: 360, hta_deg: 70.0, ht_length_mm: 112, sta_deg: 75.0, bb_drop_mm: 72, front_center_mm: 583.5, chainstay_mm: 408, fork_offset_mm: 45, seat_tube_mm: 420, standover_mm: 737 };
}

function buildCurrentBikeStageObj() {
  const g = getCurrentFrameGeometry();
  const m = state.catalog.find((x) => x.model_id === state.currentModelId);
  const hsCover = m?.cockpit?.headset_cover_mm ?? 10;
  const clampH = m?.cockpit?.stem_clamp_height_mm ?? 40;
  const htaRad = (Number(g.hta_deg || 72) * Math.PI) / 180;
  const hSteer = hsCover + Number(state.guideInputs.spacers_mm || 0) + clampH / 2;
  const scX = Math.round((Number(g.reach_mm) - hSteer * Math.cos(htaRad)) * 100) / 100;
  const scY = Math.round((Number(g.stack_mm) + hSteer * Math.sin(htaRad)) * 100) / 100;
  return {
    geometry: g,
    setup: { stem_length_mm: state.guideInputs.stem_length_mm, stem_angle_deg: state.guideInputs.stem_angle_deg, spacers_mm: state.guideInputs.spacers_mm },
    coords: {
      saddle_x: state.fitProfile.saddle_x, saddle_y: state.fitProfile.saddle_y,
      bar_x: state.fitProfile.bar_x, bar_y: state.fitProfile.bar_y,
      steerer_clamp_x: scX, steerer_clamp_y: scY,
      bar_reach_mm: state.fitProfile.bar_reach_mm, bar_drop_mm: state.fitProfile.bar_drop_mm,
    },
  };
}

function badgeClass(grade) {
  if (grade === "exact") return "badge-pass";
  if (grade === "aero" || grade === "upright") return "badge-neutral";
  if (grade === "close") return "badge-close";
  return "badge-no";
}

function updateFitBanner() {
  const lbl = document.getElementById("banner-fit-label");
  const coords = document.getElementById("banner-fit-coords");
  if (lbl) lbl.textContent = state.profileLabel;
  if (coords) {
    const fp = state.fitProfile;
    coords.textContent = `Saddle (${formatLength(fp.saddle_x, state.unit)}, ${formatLength(fp.saddle_y, state.unit)}) · Bar (${formatLength(fp.bar_x, state.unit)}, ${formatLength(fp.bar_y, state.unit)}) · Inseam ${formatLength(fp.inseam_mm, state.unit)}`;
  }
}

function applyTranslations() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.dataset.i18n;
    el.textContent = t(k);
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const k = el.dataset.i18nHtml;
    el.innerHTML = t(k);
  });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    const k = el.dataset.i18nPh;
    el.placeholder = t(k);
  });
  document.querySelectorAll("[data-lang]").forEach((b) => b.classList.toggle("active", b.dataset.lang === state.lang));
  document.querySelectorAll("[data-unit]").forEach((b) => b.classList.toggle("active", b.dataset.unit === state.unit));
  document.querySelectorAll(".unit-label").forEach((el) => (el.textContent = state.unit));
  updateDynamicCatalogCounts();
  renderGuideStep();
  if (state.activeView === "check") runTargetBikeComparison();
  if (state.activeView === "all") runAllFramesComparison();
}

function switchView(viewName) {
  state.activeView = viewName;
  document.querySelectorAll(".view-panel").forEach((p) => p.classList.toggle("active", p.id === `view-${viewName}`));
  document.querySelectorAll("[data-view]").forEach((btn) => btn.classList.toggle("active", btn.dataset.view === viewName));
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (viewName === "fit") updateCurrentPreview();
  if (viewName === "check") runTargetBikeComparison();
  if (viewName === "all") runAllFramesComparison();
}

// ---- View 1: My Current Bike & Guide ----

function updateCurrentPreview() {
  const host = document.getElementById("current-bike-stage");
  if (!currentPreviewStage) currentPreviewStage = new FitStage(host);
  const cur = buildCurrentBikeStageObj();
  currentPreviewStage.setComparison({ currentBike: cur, targetBike: cur, riderProfile: state.fitProfile, singleBike: true });
}

function renderGuideStep() {
  const step = GUIDE_STEPS[state.guideStep];
  const progEl = document.getElementById("guide-progress");
  progEl.innerHTML = GUIDE_STEPS.map((s, i) => `<div class="guide-prog-seg ${i < state.guideStep ? "done" : i === state.guideStep ? "active" : ""}" data-step-idx="${i}"></div>`).join("");
  progEl.querySelectorAll(".guide-prog-seg").forEach((seg) => seg.addEventListener("click", () => { state.guideStep = Number(seg.dataset.stepIdx); renderGuideStep(); }));

  document.getElementById("guide-step-counter").textContent = t("stepCounter", { i: state.guideStep + 1, n: GUIDE_STEPS.length });
  document.getElementById("guide-step-plain").textContent = t(`step_${step.id}_plain`) || step.plainLabel;
  document.getElementById("guide-step-title").textContent = t(`step_${step.id}_title`) || step.title;
  document.getElementById("guide-anim-box").innerHTML = step.svg;
  document.getElementById("guide-step-tip").textContent = t(`step_${step.id}_tip`) || step.tip;
  const msgEl = document.getElementById("guide-check-msg"); msgEl.className = "guide-check-msg"; msgEl.textContent = "";

  const fieldsEl = document.getElementById("guide-step-fields");
  const u = state.unit, g = state.guideInputs;

  if (step.id === "body") {
    fieldsEl.innerHTML = `<div class="field-grid cols-2">
      <div class="field"><label>${t("lblHeight")} (${u}) <span class="small muted">${t("hintTorso")}</span></label><input type="number" step="any" id="g-height" value="${mmToDisplay(g.height_mm)}"/></div>
      <div class="field"><label>${t("lblInseam")} (${u}) <span class="small muted">${t("hintInseam")}</span></label><input type="number" step="any" id="g-inseam" value="${mmToDisplay(g.inseam_mm)}"/></div>
      <div class="field"><label>${t("lblArmSpan")} (${u}) <span class="small muted">${t("hintArm")}</span></label><input type="number" step="any" id="g-arm" value="${mmToDisplay(g.arm_span_mm)}"/></div>
      <div class="field"><label>${t("lblShoeShort")} <span class="small muted">${t("hintToe")}</span></label><input type="number" step="0.5" id="g-shoe" value="${g.shoe_size_us}"/></div>
    </div>`;
    const onCh = () => {
      g.height_mm = displayToMm(document.getElementById("g-height").value);
      g.inseam_mm = displayToMm(document.getElementById("g-inseam").value);
      g.arm_span_mm = displayToMm(document.getElementById("g-arm").value);
      g.shoe_size_us = parseFloat(document.getElementById("g-shoe").value) || 8;
      Object.assign(state.fitProfile, { height_mm: g.height_mm, inseam_mm: g.inseam_mm, arm_span_mm: g.arm_span_mm, shoe_size_us: g.shoe_size_us });
      syncCoordInputs(); saveLocal(); updateFitBanner(); updateCurrentPreview();
    };
    ["g-height", "g-inseam", "g-arm", "g-shoe"].forEach((id) => document.getElementById(id).addEventListener("change", onCh));
  } else if (step.id === "bike") {
    const activeM = state.catalog.find((m) => m.model_id === state.currentModelId) || state.catalog[0];
    const activeBrand = activeM ? activeM.brand : "";
    const brands = [...new Set(state.catalog.map((m) => m.brand))].sort((a, b) => a.localeCompare(b));
    const brandModels = state.catalog.filter((m) => m.brand === activeBrand);
    fieldsEl.innerHTML = `<div class="field-grid cols-3">
      <div class="field"><label>${t("lblBrand")}</label><select id="g-brand">${brands.map((br) => `<option value="${br}" ${br === activeBrand ? "selected" : ""}>${br}</option>`).join("")}</select></div>
      <div class="field"><label>${t("lblModel")}</label><select id="g-model">${brandModels.map((m) => `<option value="${m.model_id}" ${m.model_id === state.currentModelId ? "selected" : ""}>${m.model}</option>`).join("")}</select></div>
      <div class="field"><label>${t("lblFrameSize")}</label><select id="g-size">${activeM ? activeM.sizes.map((sz) => `<option value="${sz.size}" ${sz.size === state.currentSize ? "selected" : ""}>${t("sizeWord")} ${sz.size} (${sz.stack_mm}/${sz.reach_mm})</option>`).join("") : ""}</select></div>
    </div>`;
    document.getElementById("g-brand").addEventListener("change", (e) => {
      const first = state.catalog.find((m) => m.brand === e.target.value);
      if (first) {
        state.currentModelId = first.model_id;
        state.currentSize = first.sizes[0].size;
        state.profileLabel = `${first.brand} ${first.model} (${state.currentSize})`;
        renderGuideStep(); deriveFitFromSetup();
      }
    });
    document.getElementById("g-model").addEventListener("change", (e) => { state.currentModelId = e.target.value; const m = state.catalog.find((x) => x.model_id === state.currentModelId); if (m) { state.currentSize = m.sizes[0].size; state.profileLabel = `${m.brand} ${m.model} (${state.currentSize})`; } renderGuideStep(); deriveFitFromSetup(); });
    document.getElementById("g-size").addEventListener("change", (e) => { state.currentSize = e.target.value; const m = state.catalog.find((x) => x.model_id === state.currentModelId); if (m) state.profileLabel = `${m.brand} ${m.model} (${state.currentSize})`; deriveFitFromSetup(); });
  } else if (step.id === "saddle_height") {
    fieldsEl.innerHTML = `<div class="field"><label>${t("lblSaddleH", { u })}</label><input type="number" step="any" id="g-sh" value="${mmToDisplay(g.saddle_height_mm)}"/></div>`;
    document.getElementById("g-sh").addEventListener("change", (e) => { g.saddle_height_mm = displayToMm(e.target.value); deriveFitFromSetup(); });
  } else if (step.id === "saddle_setback") {
    fieldsEl.innerHTML = `<div class="field"><label>${t("lblSetback", { u })}</label><input type="number" step="any" id="g-sb" value="${mmToDisplay(g.saddle_setback_mm)}"/></div>`;
    document.getElementById("g-sb").addEventListener("change", (e) => { g.saddle_setback_mm = displayToMm(e.target.value); deriveFitFromSetup(); });
  } else if (step.id === "stem_spacers") {
    fieldsEl.innerHTML = `<div class="field-grid cols-3">
      <div class="field"><label>${t("lblStemMm")}</label><input type="number" step="5" id="g-sl" value="${g.stem_length_mm}"/></div>
      <div class="field"><label>${t("lblAngle")}</label><select id="g-sa">${[-17,-12,-10,-8,-7,-6,0,6,7,10].map((a) => `<option value="${a}" ${Number(g.stem_angle_deg) === a ? "selected" : ""}>${a > 0 ? "+" + a : a}°</option>`).join("")}</select></div>
      <div class="field"><label>${t("lblSpacers", { u })}</label><input type="number" step="any" id="g-sp" value="${mmToDisplay(g.spacers_mm)}"/></div>
    </div>`;
    const onC = () => {
      g.stem_length_mm = parseFloat(document.getElementById("g-sl").value) || 90;
      const sa = parseFloat(document.getElementById("g-sa").value);
      g.stem_angle_deg = Number.isNaN(sa) ? -6 : sa;
      g.spacers_mm = displayToMm(document.getElementById("g-sp").value);
      deriveFitFromSetup();
    };
    ["g-sl", "g-sa", "g-sp"].forEach((id) => document.getElementById(id).addEventListener("change", onC));
  } else if (step.id === "reach_drop_check") {
    fieldsEl.innerHTML = `<p class="small muted" style="margin:0;">${t("reachDropNote")}</p>`;
  } else {
    fieldsEl.innerHTML = `<div class="field-grid cols-2">
      <div class="field"><label>${t("lblCrank")}</label><select id="g-cr">${[160,165,167.5,170,172.5,175].map((c) => `<option value="${c}" ${Number(g.crank_length_mm) === c ? "selected" : ""}>${c} mm</option>`).join("")}</select></div>
      <div class="field"><label>${t("lblTireW")}</label><select id="g-tw">${[25,28,30,32,35].map((w) => `<option value="${w}" ${Number(g.tire_width_mm) === w ? "selected" : ""}>${w} mm</option>`).join("")}</select></div>
    </div>`;
    const onCr = () => { g.crank_length_mm = parseFloat(document.getElementById("g-cr").value); g.tire_width_mm = parseFloat(document.getElementById("g-tw").value); state.fitProfile.crank_length_mm = g.crank_length_mm; state.fitProfile.tire_width_mm = g.tire_width_mm; syncCoordInputs(); saveLocal(); updateCurrentPreview(); };
    ["g-cr", "g-tw"].forEach((id) => document.getElementById(id).addEventListener("change", onCr));
  }

  document.getElementById("guide-prev-btn").style.visibility = state.guideStep === 0 ? "hidden" : "visible";
  document.getElementById("guide-next-btn").textContent = state.guideStep === GUIDE_STEPS.length - 1 ? t("btnCheckTarget") : t("btnNext");
}

async function deriveFitFromSetup() {
  try {
    const g = state.guideInputs;
    const data = await apiGet("/api/derive-fit", {
      mode: "setup", current_model_id: state.currentModelId, current_size: state.currentSize,
      saddle_height_mm: g.saddle_height_mm, saddle_setback_mm: g.saddle_setback_mm,
      stem_length_mm: g.stem_length_mm, stem_angle_deg: g.stem_angle_deg, spacers_mm: g.spacers_mm,
    });
    if (data.saddle_x !== undefined) {
      Object.assign(state.fitProfile, { saddle_x: data.saddle_x, saddle_y: data.saddle_y, bar_x: data.bar_x, bar_y: data.bar_y });
      state.targetSize = null;
      syncCoordInputs(); saveLocal(); updateFitBanner(); updateCurrentPreview();
    }
  } catch (err) { showToast("Could not compute fit: " + err.message); }
}

// ---- View 2: Check How I Fit on a Target Bike ----

function syncTargetBrandAndModelControls() {
  const brandSel = document.getElementById("target-brand-select");
  const pillStrip = document.getElementById("target-brand-models-strip");
  if (!brandSel || !state.catalog.length) return;

  const brands = [...new Set(state.catalog.map((m) => m.brand))].sort((a, b) => a.localeCompare(b));
  const counts = {};
  state.catalog.forEach((m) => { counts[m.brand] = (counts[m.brand] || 0) + 1; });

  brandSel.innerHTML = brands.map((br) => `<option value="${br}">${br} (${counts[br]} ${counts[br] === 1 ? t("modelWord1") : t("modelWordN")})</option>`).join("");

  const activeModel = state.catalog.find((m) => m.model_id === state.targetModelId) || state.catalog[0];
  const activeBrand = activeModel ? activeModel.brand : brands[0];
  brandSel.value = activeBrand;

  const brandModels = state.catalog.filter((m) => m.brand === activeBrand);
  if (pillStrip) {
    pillStrip.innerHTML = brandModels.map((m) => `
      <button type="button" class="chip ${m.model_id === activeModel.model_id ? "active" : ""}" style="${m.model_id === activeModel.model_id ? "background:var(--ink); color:#fff; border-color:var(--ink);" : ""}" data-brand-model="${m.model_id}">${m.model}</button>
    `).join("");
    pillStrip.querySelectorAll("[data-brand-model]").forEach((btn) => btn.addEventListener("click", () => {
      state.targetModelId = btn.dataset.brandModel;
      state.targetSize = null;
      saveLocal();
      runTargetBikeComparison();
    }));
  }
}

async function runTargetBikeComparison() {
  syncTargetBrandAndModelControls();

  let data;
  try {
    data = await apiGet("/api/compare-bike", {
      fit_profile: state.fitProfile,
      current_model_id: state.currentModelId,
      current_size: state.currentSize,
      target_model_id: state.targetModelId,
      selected_size: state.targetSize,
    });
  } catch (err) {
    showToast("Could not evaluate bike: " + err.message);
    return;
  }

  state.targetSize = data.selected_size;
  const strip = document.getElementById("target-size-strip");
  strip.innerHTML = data.all_sizes.map((r) => `
    <button type="button" class="size-chip ${r.size === data.selected_size ? "selected" : ""}" data-target-sz="${r.size}">
      <span>${t("sizeWord")} ${r.size}</span>
      ${r.is_recommended ? `<span class="badge" style="background:var(--accent); color:#fff;">${t("bestBadge")}</span>` : ""}
      <span class="badge ${badgeClass(r.grade)}">${trGrade(state.lang, r.grade_label)}</span>
    </button>
  `).join("");
  strip.querySelectorAll("[data-target-sz]").forEach((b) => b.addEventListener("click", () => { state.targetSize = b.dataset.targetSz; runTargetBikeComparison(); }));

  const r = data.active_result;
  const gLbl = trGrade(state.lang, r.grade_label);
  const detail = document.getElementById("target-fit-detail");
  detail.innerHTML = `
    <div class="stage-wrap" id="target-bike-stage"></div>

    <div class="card">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <h2 style="margin:0;">${r.brand} ${r.model} — ${t("sizeWord")} ${r.size}</h2>
          <span class="badge ${badgeClass(r.grade)}">${gLbl}</span>
        </div>
        <span class="badge badge-neutral">${r.cockpit_name}</span>
      </div>
      <p style="margin:0 0 14px; font-weight:600; font-size:14px;">${r.verdict_summary}</p>

      <div class="detail-metrics">
        <div class="metric-box"><div class="metric-label">${t("mBarChange")}</div><div class="metric-val">${formatSignedLength(r.coordinates.bar_dx_mm, state.unit)} X / ${formatSignedLength(r.coordinates.bar_dy_mm, state.unit)} Y</div></div>
        <div class="metric-box"><div class="metric-label">${t("mRecStem")}</div><div class="metric-val">${r.setup.stem_length_mm} mm (${r.setup.stem_angle_deg > 0 ? "+" : ""}${r.setup.stem_angle_deg}°)</div></div>
        <div class="metric-box"><div class="metric-label">${t("mSpacers")}</div><div class="metric-val">${formatLength(r.setup.spacers_mm, state.unit)} <span class="small muted">/ ${formatLength(r.setup.max_spacers_mm, state.unit)} ${t("maxWord")}</span></div></div>
        <div class="metric-box"><div class="metric-label">${t("mPosture")}</div><div class="metric-val">${t("backWord")} ${r.posture.current_torso_deg}° → ${r.posture.new_torso_deg}°</div><div class="small muted">${t("barsPosLabel", { pos: Math.abs(r.posture.new_drop_mm) < 3 ? t("dropLevelPos") : r.posture.new_drop_mm > 0 ? t("dropBelowPos", { d: formatLength(Math.abs(r.posture.new_drop_mm), state.unit) }) : t("dropAbovePos", { d: formatLength(Math.abs(r.posture.new_drop_mm), state.unit) }) })}</div></div>
      </div>
    </div>

    <div class="card">
      <h3>${t("mathTitle")}</h3>
      <div class="warning-list" style="margin-top:8px;">
        ${r.math_steps.map((step) => {
          const cls = step.status === "ok" ? "info" : step.status === "info" ? "info" : step.status === "warn" ? "medium" : "high";
          const stStyle = step.status === "ok" ? "background:var(--pass-soft); color:var(--pass);" : "";
          return `<div class="warning-item ${cls}" style="${stStyle}">
            <div style="font-weight:700; margin-bottom:2px;">${step.label}</div>
            <div>${step.feel_prefix ? `<strong>${step.feel_prefix}</strong> ` : ""}${step.feel || step.detail}</div>
            ${step.math ? `<div class="mono small muted" style="margin-top:3px;">${step.math}</div>` : ""}
          </div>`;
        }).join("")}
      </div>
    </div>

    <div class="card">
      <div class="field-grid cols-2">
        <div>
          <h3>${t("handlingTitle")}</h3>
          <p class="small" style="margin:4px 0;"><strong>${t("steeringLbl")}</strong> ${r.handling.summary}</p>
          <p class="small" style="margin:4px 0;"><strong>${t("toeLbl")}</strong> ${r.toe_overlap.note}</p>
          <p class="small" style="margin:4px 0;"><strong>${t("seatpostLbl")}</strong> ${r.setup.seatpost_offset_mm} mm (${r.setup.rail_description})</p>
        </div>
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <h3 style="margin:0;">${t("geoTitle", { sz: r.size })}</h3>
            ${r.source_url ? `<a href="${r.source_url}" target="_blank" rel="noopener" class="btn btn-sm">${t("mfgChart")}</a>` : ""}
          </div>
          <table class="geo-table mono">
            <tr><th>${t("geoStack")}</th><td>${formatLength(r.geometry.stack_mm, state.unit)}</td><th>${t("geoReach")}</th><td>${formatLength(r.geometry.reach_mm, state.unit)}</td></tr>
            <tr><th>${t("geoHtaSta")}</th><td>${r.geometry.hta_deg}° / ${r.geometry.sta_deg}°</td><th>${t("geoStandover")}</th><td>${r.posture.standover_is_published ? "" : "~"}${formatLength(r.posture.standover_mm, state.unit)}</td></tr>
            <tr><th>${t("geoTrail")}</th><td>${r.geometry.trail_mm} mm</td><th>${t("geoWB")}</th><td>${formatLength(r.geometry.wheelbase_mm, state.unit)}</td></tr>
          </table>
        </div>
      </div>
    </div>
  `;

  const prevAngle = targetStage ? targetStage.crankAngle : null;
  const prevPedal = targetStage ? targetStage.pedaling : null;
  if (targetStage) targetStage.dispose();
  targetStage = new FitStage(document.getElementById("target-bike-stage"));
  if (prevAngle !== null) targetStage.crankAngle = prevAngle;
  if (prevPedal !== null) targetStage.pedaling = prevPedal;
  targetStage.setComparison({
    currentBike: buildCurrentBikeStageObj(),
    targetBike: {
      geometry: r.geometry, setup: r.setup,
      coords: {
        saddle_x: r.coordinates.achieved_saddle_x, saddle_y: r.coordinates.achieved_saddle_y,
        bar_x: r.coordinates.achieved_bar_x, bar_y: r.coordinates.achieved_bar_y,
        steerer_clamp_x: r.coordinates.steerer_clamp_x, steerer_clamp_y: r.coordinates.steerer_clamp_y,
        bar_reach_mm: r.coordinates.bar_reach_mm, bar_drop_mm: r.coordinates.bar_drop_mm,
      },
    },
    riderProfile: state.fitProfile,
    deltaText: `${gLbl} · ${r.bar_delta_text}`,
    nearMissReason: r.grade === "too_big" || r.grade === "too_small" || r.grade === "no" ? r.verdict_summary : "",
  });
}

// ---- View 3: Compare All Road Frames Purely by Fit ----

async function runAllFramesComparison() {
  const cat = document.getElementById("all-category-filter").value;
  const brandSel = document.getElementById("all-brand-filter");
  if (brandSel && state.catalog.length) {
    const prevBrand = brandSel.value;
    const brands = [...new Set(state.catalog.map((m) => m.brand))].sort((a, b) => a.localeCompare(b));
    brandSel.innerHTML = `<option value="">${t("allBrandsOpt", { b: brands.length })}</option>` + brands.map((br) => `<option value="${br}">${br}</option>`).join("");
    brandSel.value = prevBrand;
  }
  const brandFilter = brandSel ? brandSel.value : "";
  const searchQuery = (document.getElementById("all-search-filter")?.value || "").trim().toLowerCase();

  let data;
  try {
    data = await apiGet("/api/rank-fit", {
      fit_profile: state.fitProfile, current_model_id: state.currentModelId, current_size: state.currentSize, category: cat,
    });
  } catch (err) { showToast("Could not rank frames: " + err.message); return; }

  let filtered = brandFilter ? data.results.filter((r) => r.brand === brandFilter) : data.results;
  if (searchQuery) {
    filtered = filtered.filter((r) =>
      `${r.brand} ${r.model} ${r.brand_category_label} ${r.category}`.toLowerCase().includes(searchQuery)
    );
  }
  const grid = document.getElementById("all-frames-grid");
  grid.innerHTML = filtered.length ? filtered.map((r) => `
    <article class="bike-card" data-open-model="${r.model_id}" data-open-sz="${r.size}">
      <div class="bike-card-top">
        <div>
          <div class="bike-card-name">${r.brand} ${r.model} <span class="mono" style="color:var(--accent); white-space:nowrap;">${t("sizeWord")} ${r.size}</span></div>
          <div class="bike-card-sub">${r.brand_category_label} · ${r.cockpit_name}</div>
        </div>
        <span class="badge ${badgeClass(r.grade)}">${trGrade(state.lang, r.grade_label)}</span>
      </div>
      <div style="font-size:13.5px; font-weight:600;">${r.bar_delta_text}</div>
      <div class="setup-strip">
        <span class="setup-pill">${t("pillStem")} ${r.setup.stem_length_mm}mm (${r.setup.stem_angle_deg > 0 ? "+" : ""}${r.setup.stem_angle_deg}°)</span>
        <span class="setup-pill">${t("pillSpacers")} ${formatLength(r.setup.spacers_mm, state.unit)}/${formatLength(r.setup.max_spacers_mm, state.unit)}</span>
        <span class="setup-pill">${t("pillBack")} ${r.posture.current_torso_deg}°→${r.posture.new_torso_deg}°</span>
      </div>
      <div class="bike-card-footer">
        <span>${t("standoverClrLbl")} ${formatSignedLength(r.posture.standover_clearance_mm, state.unit)}</span>
        <strong style="color:var(--accent);">${t("inspect3d")}</strong>
      </div>
    </article>
  `).join("") : `<div class="card muted">${t("emptySearch", { q: searchQuery.replace(/</g, "&lt;") })}</div>`;

  grid.querySelectorAll("[data-open-model]").forEach((card) => card.addEventListener("click", () => {
    state.targetModelId = card.dataset.openModel;
    state.targetSize = card.dataset.openSz;
    saveLocal();
    switchView("check");
  }));
}

function updateDynamicCatalogCounts() {
  const nModels = state.catalog.length;
  const nBrands = new Set(state.catalog.map((m) => m.brand)).size;
  const navDesk = document.getElementById("nav-all-desktop");
  if (navDesk) navDesk.textContent = t("navAll", { n: nModels });
  const navMob = document.getElementById("nav-all-mobile");
  if (navMob) navMob.textContent = t("mnavAll", { n: nModels });
  const tgtLbl = document.getElementById("target-brand-label");
  if (tgtLbl) tgtLbl.textContent = t("pickBrandLbl", { b: nBrands, n: nModels });
  const allH = document.getElementById("all-frames-heading");
  if (allH) allH.textContent = t("allHeading", { n: nModels });
  const allSub = document.getElementById("all-frames-sub");
  if (allSub) allSub.textContent = t("allSub", { b: nBrands });
}

// ---- Bootstrap ----

async function init() {
  loadLocal();
  const catRes = await fetch("/api/catalog");
  state.catalog = (await catRes.json()).models;
  syncCoordInputs();
  syncAEInputs();

  document.querySelectorAll("[data-view]").forEach((b) => b.addEventListener("click", () => switchView(b.dataset.view)));
  document.getElementById("brand-home-link").addEventListener("click", (e) => { e.preventDefault(); switchView("fit"); });
  document.getElementById("btn-jump-check")?.addEventListener("click", () => switchView("check"));
  document.getElementById("btn-preview-check").addEventListener("click", () => switchView("check"));

  document.querySelectorAll("[data-lang]").forEach((b) => {
    b.addEventListener("click", () => {
      state.lang = b.dataset.lang;
      saveLocal();
      applyTranslations();
    });
  });

  document.querySelectorAll("[data-unit]").forEach((b) => {
    b.addEventListener("click", () => {
      const nextUnit = b.dataset.unit;
      if (nextUnit === state.unit) return;
      const oldUnit = state.unit;
      let draftCoords = null;
      if (coordsDirty) {
        draftCoords = {
          sx: displayToMm(document.getElementById("coord-sx").value, oldUnit),
          sy: displayToMm(document.getElementById("coord-sy").value, oldUnit),
          bx: displayToMm(document.getElementById("coord-bx").value, oldUnit),
          by: displayToMm(document.getElementById("coord-by").value, oldUnit),
          h: displayToMm(document.getElementById("coord-h").value, oldUnit),
          ins: displayToMm(document.getElementById("coord-ins").value, oldUnit),
        };
      }
      if (aeDirty) {
        state.aeInputs.a = displayToMm(document.getElementById("ae-a").value, oldUnit);
        state.aeInputs.b = displayToMm(document.getElementById("ae-b").value, oldUnit);
        state.aeInputs.c = displayToMm(document.getElementById("ae-c").value, oldUnit);
        state.aeInputs.d = displayToMm(document.getElementById("ae-d").value, oldUnit);
        state.aeInputs.e = displayToMm(document.getElementById("ae-e").value, oldUnit);
        state.aeInputs.bbdrop = displayToMm(document.getElementById("ae-bbdrop").value, oldUnit);
      }
      state.unit = nextUnit;
      if (draftCoords) {
        document.getElementById("coord-sx").value = mmToDisplay(draftCoords.sx, nextUnit);
        document.getElementById("coord-sy").value = mmToDisplay(draftCoords.sy, nextUnit);
        document.getElementById("coord-bx").value = mmToDisplay(draftCoords.bx, nextUnit);
        document.getElementById("coord-by").value = mmToDisplay(draftCoords.by, nextUnit);
        document.getElementById("coord-h").value = mmToDisplay(draftCoords.h, nextUnit);
        document.getElementById("coord-ins").value = mmToDisplay(draftCoords.ins, nextUnit);
      } else {
        syncCoordInputs();
      }
      syncAEInputs();
      saveLocal(); updateFitBanner(); applyTranslations();
    });
  });

  ["coord-sx", "coord-sy", "coord-bx", "coord-by", "coord-h", "coord-ins", "coord-crank", "coord-shoe"].forEach((id) => {
    document.getElementById(id).addEventListener("input", () => { coordsDirty = true; });
  });
  ["ae-a", "ae-b", "ae-c", "ae-d", "ae-e", "ae-bbdrop"].forEach((id) => {
    document.getElementById(id).addEventListener("input", () => { aeDirty = true; });
  });

  document.querySelectorAll("[data-fit-mode]").forEach((b) => b.addEventListener("click", () => {
    state.fitMode = b.dataset.fitMode;
    document.querySelectorAll("[data-fit-mode]").forEach((x) => x.classList.toggle("active", x === b));
    ["guide", "coords", "ae"].forEach((k) => (document.getElementById(`fit-panel-${k}`).style.display = k === state.fitMode ? "block" : "none"));
    if (state.fitMode === "coords") syncCoordInputs();
    if (state.fitMode === "ae") syncAEInputs();
  }));

  document.getElementById("btn-load-hai")?.addEventListener("click", async () => {
    const preset = await (await fetch("/api/preset/hai")).json();
    state.profileLabel = preset.label; state.currentModelId = preset.current_model_id; state.currentSize = preset.current_size;
    Object.assign(state.fitProfile, preset.fit_profile);
    Object.assign(state.guideInputs, { ...preset.rider, ...preset.setup_inputs });
    state.targetSize = null; syncCoordInputs(); saveLocal(); updateFitBanner(); renderGuideStep();
    if (state.activeView === "check") runTargetBikeComparison();
    if (state.activeView === "fit") updateCurrentPreview();
    showToast("Loaded Hai's XDS X-Lab RS7 (XS)!");
  });

  document.getElementById("guide-prev-btn").addEventListener("click", () => { if (state.guideStep > 0) { state.guideStep--; renderGuideStep(); } });
  document.getElementById("guide-next-btn").addEventListener("click", () => { if (state.guideStep < GUIDE_STEPS.length - 1) { state.guideStep++; renderGuideStep(); } else switchView("check"); });

  const applyCoords = () => {
    state.fitProfile.saddle_x = displayToMm(document.getElementById("coord-sx").value);
    state.fitProfile.saddle_y = displayToMm(document.getElementById("coord-sy").value);
    state.fitProfile.bar_x = displayToMm(document.getElementById("coord-bx").value);
    state.fitProfile.bar_y = displayToMm(document.getElementById("coord-by").value);
    state.fitProfile.height_mm = displayToMm(document.getElementById("coord-h").value);
    state.fitProfile.inseam_mm = displayToMm(document.getElementById("coord-ins").value);
    state.fitProfile.crank_length_mm = parseFloat(document.getElementById("coord-crank").value) || 170;
    state.fitProfile.shoe_size_us = parseFloat(document.getElementById("coord-shoe").value) || 8.5;
    state.profileLabel = "Custom Fitter Coordinates"; state.targetSize = null; coordsDirty = false;
    saveLocal(); updateFitBanner(); updateCurrentPreview(); showToast(t("toastCoords"));
  };
  document.getElementById("btn-apply-coords").addEventListener("click", applyCoords);
  document.getElementById("btn-coords-check").addEventListener("click", () => { applyCoords(); switchView("check"); });

  const solveAE = async () => {
    state.aeInputs.a = displayToMm(document.getElementById("ae-a").value);
    state.aeInputs.b = displayToMm(document.getElementById("ae-b").value);
    state.aeInputs.c = displayToMm(document.getElementById("ae-c").value);
    state.aeInputs.d = displayToMm(document.getElementById("ae-d").value);
    state.aeInputs.e = displayToMm(document.getElementById("ae-e").value);
    state.aeInputs.bbdrop = displayToMm(document.getElementById("ae-bbdrop").value);
    const payload = {
      mode: "ae", a_bb_to_saddle: state.aeInputs.a, b_saddle_to_bar: state.aeInputs.b,
      c_bar_to_front_hub: state.aeInputs.c, d_bb_to_front_hub: state.aeInputs.d,
      e_front_hub_to_saddle: state.aeInputs.e, bb_drop_mm: state.aeInputs.bbdrop,
    };
    const res = await fetch(`/api/derive-fit?payload=${encodeURIComponent(JSON.stringify(payload))}`);
    const data = await res.json();
    const msgEl = document.getElementById("ae-msg");
    if (!res.ok) { msgEl.className = "guide-check-msg warning"; msgEl.textContent = "⚠ " + (data.error || "Invalid triangle"); return false; }
    Object.assign(state.fitProfile, { saddle_x: data.saddle_x, saddle_y: data.saddle_y, bar_x: data.bar_x, bar_y: data.bar_y });
    state.profileLabel = "Point-to-Point (A–E) Fit"; state.targetSize = null; aeDirty = false;
    syncCoordInputs(); saveLocal(); updateFitBanner(); updateCurrentPreview();
    msgEl.className = "guide-check-msg " + (data.warnings?.length ? "warning" : "ok");
    msgEl.textContent = t("aeSolved", {
      sx: formatLength(data.saddle_x, state.unit), sy: formatLength(data.saddle_y, state.unit),
      bx: formatLength(data.bar_x, state.unit), by: formatLength(data.bar_y, state.unit),
    }) + (data.warnings?.length ? " ⚠ " + data.warnings.join(" ") : "");
    return true;
  };
  document.getElementById("btn-solve-ae").addEventListener("click", solveAE);
  document.getElementById("btn-ae-check").addEventListener("click", async () => { if (await solveAE()) switchView("check"); });

  document.getElementById("target-brand-select").addEventListener("change", (e) => {
    const first = state.catalog.find((m) => m.brand === e.target.value);
    if (first) {
      state.targetModelId = first.model_id;
      state.targetSize = null;
      saveLocal();
      runTargetBikeComparison();
    }
  });
  document.getElementById("all-brand-filter")?.addEventListener("change", runAllFramesComparison);
  document.getElementById("all-category-filter").addEventListener("change", runAllFramesComparison);
  document.getElementById("all-search-filter")?.addEventListener("input", runAllFramesComparison);

  const customModal = document.getElementById("custom-frame-modal");
  const glossModal = document.getElementById("glossary-modal");
  document.getElementById("btn-open-custom-frame").addEventListener("click", () => customModal.classList.add("open"));
  document.getElementById("btn-close-custom").addEventListener("click", () => customModal.classList.remove("open"));
  document.getElementById("btn-close-glossary").addEventListener("click", () => glossModal.classList.remove("open"));
  customModal.addEventListener("click", (e) => { if (e.target === customModal) customModal.classList.remove("open"); });
  glossModal.addEventListener("click", (e) => { if (e.target === glossModal) glossModal.classList.remove("open"); });

  document.getElementById("custom-frame-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msgEl = document.getElementById("custom-frame-msg");
    const fd = new FormData(e.target);
    const body = Object.fromEntries(fd.entries());
    try {
      const res = await fetch("/api/custom-frame", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        msgEl.className = "guide-check-msg warning";
        msgEl.textContent = "⚠ " + (data.error || `HTTP ${res.status}`);
        return;
      }
      const catRes2 = await fetch("/api/catalog");
      state.catalog = (await catRes2.json()).models;
      state.targetModelId = data.model.model_id;
      state.targetSize = data.model.sizes[0]?.size || null;
      updateDynamicCatalogCounts();
      renderGuideStep();
      customModal.classList.remove("open");
      e.target.reset();
      showToast(t("customAdded", { name: `${data.model.brand} ${data.model.model}` }));
      switchView("check");
    } catch (err) {
      msgEl.className = "guide-check-msg warning";
      msgEl.textContent = "⚠ " + err.message;
    }
  });

  document.body.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-term]");
    if (btn && GLOSSARY[btn.dataset.term]) {
      const it = GLOSSARY[btn.dataset.term];
      const plain = (state.lang === "vi" && it.plain_vi) ? it.plain_vi : it.plain;
      const desc = (state.lang === "vi" && it.desc_vi) ? it.desc_vi : it.desc;
      document.getElementById("glossary-title").textContent = `${plain} (${it.term})`;
      document.getElementById("glossary-body").innerHTML = `<div class="guide-anim-box" style="margin-bottom:10px;">${it.svg}</div><p style="margin:0;">${desc}</p>`;
      glossModal.classList.add("open");
    }
  });

  if ("serviceWorker" in navigator) {
    if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
      navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister())).catch(() => {});
    } else {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }

  updateFitBanner();
  applyTranslations();
  switchView("fit");
}

init();
