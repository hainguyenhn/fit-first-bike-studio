"""
Fit-First Bike Finder — Focused Bike Fit Studio (Flask Backend).

Focused purely on fit transfer and bike-to-bike fit comparison:
  1. Derive your current riding position (Guided Flow, Fitter X/Y, or Colnago A-E)
  2. Evaluate how you will fit on any target bike across every frame size
     with standover, reach, aero/upright posture classification, and step-by-step math.
"""

from __future__ import annotations

import json as _json
import math
import re
from typing import Any, Dict

from flask import Flask, jsonify, render_template, request, send_from_directory

import db
from data.bikes import STANDARD_COCKPIT, find_frame, get_all_models, _ett, _trail
from solver import (
    compute_bar_position,
    compute_saddle_from_setup,
    evaluate_bike_all_sizes,
    rank_all_models_for_fit,
    solve_point_to_point_ae,
    validate_fit_measurement,
    validate_frame_geometry,
)

app = Flask(__name__, static_folder="static", template_folder="templates")
app.config["TEMPLATES_AUTO_RELOAD"] = True
db.init_db()


HAI_PRESET: Dict[str, Any] = {
    "label": "Hai's XDS X-Lab RS7 (Size XS)",
    "current_model_id": "xds-xlab-rs7",
    "current_size": "XS",
    "rider": {
        "height_mm": 1600,     # 63 in
        "inseam_mm": 686,      # 27 in
        "arm_span_mm": 1600,   # 63 in
        "shoe_size_us": 7.5,
    },
    "setup_inputs": {
        "saddle_height_mm": 610,   # 24 in (exact from Appendix, matches 0.883 * 686 mm inseam!)
        "saddle_setback_mm": 25,
        "stem_length_mm": 90,
        "stem_angle_deg": -6,      # X-Lab Branta integrated carbon barstem (-6° fixed)
        "spacers_mm": 30,          # 30 mm spacers (max 40 mm on Branta cockpit)
        "crank_length_mm": 165,
        "bar_reach_mm": 75,
        "bar_drop_mm": 125,
        "tire_width_mm": 28,
    },
    "ae_inputs": {
        "a_bb_to_saddle": 610,
        "b_saddle_to_bar": 584,
        "c_bar_to_front_hub": 584,
        "d_bb_to_front_hub": 584,
        "e_front_hub_to_saddle": 876,
        "bb_drop_mm": 72,
    },
    "fit_profile": {
        "saddle_x": -160.0,
        "saddle_y": 544.2,         # 610 * sin(75.0°) - 45 mm saddle stack = 544.2 mm rail Y
        "bar_x": 426.1,            # RS7 XS (526/360, HTA 70°) + 10 mm cover + 30 mm spacers + 90 mm -6° stem
        "bar_y": 606.0,
        "crank_length_mm": 165.0,
        "bar_reach_mm": 75.0,
        "bar_drop_mm": 125.0,
        "shoe_size_us": 7.5,
        "tire_width_mm": 28.0,
        "height_mm": 1600.0,
        "inseam_mm": 686.0,
        "arm_span_mm": 1600.0,
    },
}


def _get_payload() -> Dict[str, Any]:
    if request.method == "POST":
        return request.get_json(silent=True) or {}
    raw = request.args.get("payload")
    if raw:
        try:
            return _json.loads(raw)
        except Exception:
            return {}
    return dict(request.args)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/manifest.json")
def manifest():
    return send_from_directory(app.static_folder, "manifest.json", mimetype="application/manifest+json")


@app.route("/sw.js")
def service_worker():
    return send_from_directory(app.static_folder, "sw.js", mimetype="application/javascript")


@app.route("/api/catalog", methods=["GET"])
def api_catalog():
    models = get_all_models(db.list_custom_models())
    return jsonify({
        "models": models,
        "brands": sorted({m["brand"] for m in models}),
        "total_models": len(models),
        "total_sizes": sum(len(m["sizes"]) for m in models),
    })


@app.route("/api/preset/hai", methods=["GET"])
def api_hai_preset():
    return jsonify(HAI_PRESET)


@app.route("/api/custom-frame", methods=["POST"])
def api_add_custom_frame():
    data = _get_payload()
    brand = str(data.get("brand", "")).strip() or "Custom"
    model_name = str(data.get("model", "")).strip() or "My Frame"
    size_label = str(data.get("size", "")).strip() or "M"
    year = int(data.get("year") or 2025)
    category = str(data.get("category") or "all-round").lower()

    stack_mm = float(data["stack_mm"])
    reach_mm = float(data["reach_mm"])
    hta_deg = float(data.get("hta_deg", 72.5))
    sta_deg = float(data.get("sta_deg", 73.5))
    bb_drop_mm = float(data.get("bb_drop_mm", 70.0))
    front_center_mm = float(data.get("front_center_mm", 580.0))
    chainstay_mm = float(data.get("chainstay_mm", 410.0))
    fork_offset_mm = float(data.get("fork_offset_mm", 45.0))
    ett_mm = float(data["ett_mm"]) if data.get("ett_mm") else _ett(stack_mm, reach_mm, sta_deg)

    fc_x = math.sqrt(max(1.0, front_center_mm ** 2 - bb_drop_mm ** 2))
    cs_x = math.sqrt(max(1.0, chainstay_mm ** 2 - bb_drop_mm ** 2))
    wb = round(fc_x + cs_x, 1)

    frame_sz = {
        "size": size_label,
        "stack_mm": stack_mm,
        "reach_mm": reach_mm,
        "hta_deg": hta_deg,
        "ht_length_mm": float(data.get("ht_length_mm") or max(90, round(stack_mm - 405))),
        "sta_deg": sta_deg,
        "ett_mm": ett_mm,
        "bb_drop_mm": bb_drop_mm,
        "front_center_mm": front_center_mm,
        "chainstay_mm": chainstay_mm,
        "wheelbase_mm": wb,
        "fork_offset_mm": fork_offset_mm,
        "trail_mm": _trail(hta_deg, fork_offset_mm, 28.0),
        "stock_stem_mm": int(data.get("stock_stem_mm") or 90),
        "stock_bar_width_mm": int(data.get("stock_bar_width_mm") or 400),
        "stock_crank_mm": float(data.get("stock_crank_mm") or 170),
        "seat_tube_mm": float(data.get("seat_tube_mm") or 455),
    }

    validation = validate_frame_geometry(frame_sz)
    slug = re.sub(r"[^a-z0-9]+", "-", f"{brand}-{model_name}-{size_label}".lower()).strip("-")
    model_id = f"custom-{slug}"

    custom_model = {
        "model_id": model_id,
        "brand": brand,
        "model": model_name,
        "years": [year],
        "latest_year": year,
        "category": category,
        "brand_category_label": f"Custom ({category.title()})",
        "brake_type": "disc",
        "max_tire_mm": int(data.get("max_tire_mm") or 32),
        "source_url": str(data.get("source_url") or ""),
        "cockpit": dict(STANDARD_COCKPIT, verified=False),
        "seatpost": {
            "type": "standard-27.2",
            "offsets_mm": [0, 15, 20],
            "min_saddle_height_mm": 540,
            "max_saddle_height_mm": 820,
            "rail_range_mm": 25,
            "notes": "Custom entered frame.",
        },
        "sizes": [frame_sz],
        "notes": "Manually entered frame geometry.",
    }
    db.save_custom_model(custom_model)
    return jsonify({"model": custom_model, "validation": validation}), 201


@app.route("/api/validate-step", methods=["GET", "POST"])
def api_validate_step():
    data = _get_payload()
    return jsonify(validate_fit_measurement(str(data.get("step", "")), float(data.get("value", 0)), data.get("context") or {}))


@app.route("/api/derive-fit", methods=["GET", "POST"])
def api_derive_fit():
    data = _get_payload()
    mode = str(data.get("mode", "setup"))

    if mode == "ae":
        try:
            solved = solve_point_to_point_ae(
                a_bb_to_saddle=float(data["a_bb_to_saddle"]),
                b_saddle_to_bar=float(data["b_saddle_to_bar"]),
                c_bar_to_front_hub=float(data["c_bar_to_front_hub"]),
                d_bb_to_front_hub=float(data["d_bb_to_front_hub"]),
                e_front_hub_to_saddle=float(data["e_front_hub_to_saddle"]),
                bb_drop_mm=float(data.get("bb_drop_mm", 70.0)),
            )
            return jsonify({"mode": "ae", **solved})
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400

    if mode == "coords":
        return jsonify({
            "mode": "coords",
            "saddle_x": float(data["saddle_x"]),
            "saddle_y": float(data["saddle_y"]),
            "bar_x": float(data["bar_x"]),
            "bar_y": float(data["bar_y"]),
            "warnings": [],
        })

    model_id = data.get("current_model_id")
    size_label = data.get("current_size")
    found = find_frame(model_id, size_label, db.list_custom_models()) if (model_id and size_label) else None
    if found:
        model, sz = found
        stack_mm, reach_mm = float(sz["stack_mm"]), float(sz["reach_mm"])
        hta_deg, sta_deg = float(sz["hta_deg"]), float(sz["sta_deg"])
        hs_cover = float(model["cockpit"].get("headset_cover_mm", 10.0))
        clamp_h = float(model["cockpit"].get("stem_clamp_height_mm", 40.0))
    else:
        stack_mm, reach_mm, hta_deg, sta_deg, hs_cover, clamp_h = 525.0, 378.0, 72.0, 74.0, 10.0, 40.0

    saddle_pts = compute_saddle_from_setup(
        saddle_height_mm=float(data.get("saddle_height_mm", 650)),
        saddle_setback_mm=float(data.get("saddle_setback_mm", 45)),
        sta_deg=sta_deg,
    )
    bar_pts = compute_bar_position(
        stack_mm=stack_mm, reach_mm=reach_mm, hta_deg=hta_deg,
        headset_cover_mm=hs_cover, spacers_mm=float(data.get("spacers_mm", 20)),
        stem_clamp_height_mm=clamp_h, stem_length_mm=float(data.get("stem_length_mm", 90)),
        stem_angle_deg=float(data.get("stem_angle_deg", -6)),
    )

    return jsonify({
        "mode": "setup",
        "saddle_x": saddle_pts["saddle_x"],
        "saddle_y": saddle_pts["saddle_y"],
        "bar_x": bar_pts["bar_x"],
        "bar_y": bar_pts["bar_y"],
        "steerer_clamp_x": bar_pts["steerer_clamp_x"],
        "steerer_clamp_y": bar_pts["steerer_clamp_y"],
        "warnings": [],
    })


@app.route("/api/compare-bike", methods=["GET", "POST"])
def api_compare_bike():
    """Evaluate how the rider fits across every size of a chosen target bike."""
    data = _get_payload()
    fit_profile = data.get("fit_profile") or HAI_PRESET["fit_profile"]
    target_model_id = str(data.get("target_model_id") or "cervelo-s5")
    selected_size = data.get("selected_size")

    models = get_all_models(db.list_custom_models())
    target_model = next((m for m in models if m["model_id"] == target_model_id), None)
    if not target_model:
        return jsonify({"error": "Target bike model not found."}), 404

    current_size = None
    if data.get("current_model_id") and data.get("current_size"):
        f_cur = find_frame(data["current_model_id"], data["current_size"], db.list_custom_models())
        if f_cur:
            current_size = f_cur[1]

    return jsonify(evaluate_bike_all_sizes(target_model, fit_profile, current_size, selected_size))


@app.route("/api/rank-fit", methods=["GET", "POST"])
def api_rank_fit():
    """Rank all road models purely by fit quality (no used/new/price shopping)."""
    data = _get_payload()
    fit_profile = data.get("fit_profile") or HAI_PRESET["fit_profile"]
    category = data.get("category") or None
    models = get_all_models(db.list_custom_models())

    current_size = None
    if data.get("current_model_id") and data.get("current_size"):
        f_cur = find_frame(data["current_model_id"], data["current_size"], db.list_custom_models())
        if f_cur:
            current_size = f_cur[1]

    ranked = rank_all_models_for_fit(models, fit_profile, current_size, category=category)
    return jsonify({"results": ranked, "total": len(ranked)})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5050, debug=False)
