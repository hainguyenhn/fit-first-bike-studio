"""
Deterministic Fit Solver & Biomechanical Kinematics Engine.

No LLM is involved in any fit math.
Coordinate system:
  Origin (0, 0) at Bottom Bracket (BB) center
  +X forward (toward front wheel), +Y upward
  All internal distances in millimeters (mm), angles in degrees.

Posture-aware grading distinguishes:
  - exact      : Exact Fit (reproduces saddle, reach, and bar height within 12 mm; rideable standover)
  - aero       : Fits — More Aero (frame fits your body/standover & reach; bars sit 12–50 mm lower for a more aero posture)
  - upright    : Fits — More Upright (frame fits your body/standover & reach; bars sit 12–40 mm higher)
  - close      : Close / Compromise (small reach, height, or standover compromise)
  - too_big    : Too Big (unsafe standover vs rider inseam, saddle too high, or reach too long even at shortest stem)
  - too_small  : Too Small (saddle exceeds max extension or reach too short even at longest stem)
  - no         : Doesn't Fit
"""

from __future__ import annotations

import math
from typing import Any, Dict, List, Optional, Tuple


# =============================================================================
# Core Forward Kinematics
# =============================================================================

def compute_bar_position(
    stack_mm: float,
    reach_mm: float,
    hta_deg: float,
    headset_cover_mm: float,
    spacers_mm: float,
    stem_clamp_height_mm: float,
    stem_length_mm: float,
    stem_angle_deg: float,
) -> Dict[str, float]:
    """
    Compute bar clamp center (X, Y) from head tube top + spacers + stem.
    A 0° stem is perpendicular to the steerer tube; -17° on a 73° HTA is horizontal.
    """
    hta_rad = math.radians(hta_deg)
    h_steer = headset_cover_mm + spacers_mm + (stem_clamp_height_mm / 2.0)

    sc_x = reach_mm - h_steer * math.cos(hta_rad)
    sc_y = stack_mm + h_steer * math.sin(hta_rad)

    stem_global_deg = (90.0 - hta_deg) + stem_angle_deg
    stem_global_rad = math.radians(stem_global_deg)

    bar_x = sc_x + stem_length_mm * math.cos(stem_global_rad)
    bar_y = sc_y + stem_length_mm * math.sin(stem_global_rad)

    return {
        "steerer_clamp_x": round(sc_x, 2),
        "steerer_clamp_y": round(sc_y, 2),
        "bar_x": round(bar_x, 2),
        "bar_y": round(bar_y, 2),
        "stem_global_deg": round(stem_global_deg, 2),
    }


def compute_saddle_from_setup(
    saddle_height_mm: float,
    saddle_setback_mm: float,
    sta_deg: float,
    saddle_stack_mm: float = 45.0,
    saddle_nose_to_rail_center_mm: float = 135.0,
) -> Dict[str, float]:
    """Derive saddle rail center (X, Y) and saddle top/nose from setup inputs."""
    sta_rad = math.radians(sta_deg)
    saddle_top_y = saddle_height_mm * math.sin(sta_rad)
    saddle_rail_y = saddle_top_y - saddle_stack_mm
    saddle_nose_x = -abs(saddle_setback_mm)
    saddle_rail_x = saddle_nose_x - saddle_nose_to_rail_center_mm

    return {
        "saddle_x": round(saddle_rail_x, 2),
        "saddle_y": round(saddle_rail_y, 2),
        "saddle_top_y": round(saddle_top_y, 2),
        "saddle_nose_x": round(saddle_nose_x, 2),
        "saddle_nose_y": round(saddle_top_y, 2),
    }


def estimate_standover_mm(frame_size: Dict[str, Any], tire_width_mm: float = 28.0) -> float:
    """
    Estimate mid-top-tube standover height (mm from ground).
    Validated within ~1-3 mm against published compact/aero road charts (e.g., Cervélo S5 48-58).
    """
    if frame_size.get("standover_mm"):
        return float(frame_size["standover_mm"])
    bb_height = (311.0 + tire_width_mm) - float(frame_size.get("bb_drop_mm", 72.0))
    stack = float(frame_size["stack_mm"])
    sta_rad = math.radians(float(frame_size["sta_deg"]))
    st_top_y = float(frame_size.get("seat_tube_mm", 460.0)) * math.sin(sta_rad)
    return round(bb_height + 0.38 * stack + 0.62 * st_top_y, 1)


def estimate_torso_angle_deg(
    saddle_x: float,
    saddle_y: float,
    bar_x: float,
    bar_y: float,
    height_mm: float,
    inseam_mm: float,
    arm_span_mm: float,
    bar_reach_mm: float = 75.0,
) -> int:
    """Estimate back/torso angle from horizontal (degrees) on the hoods."""
    torso = (height_mm - inseam_mm) * 0.51
    arm_total = arm_span_mm * 0.43
    hip_x = saddle_x - 10.0
    hip_y = saddle_y + 42.0 + 22.0
    hand_x = bar_x + bar_reach_mm - 10.0
    hand_y = bar_y + 12.0 + 8.0

    dx = hand_x - hip_x
    dy = hand_y - hip_y
    d = max(1.0, math.hypot(dx, dy))
    target_arm = min(arm_total * 0.92, max(arm_total * 0.62, d * 0.65))

    d_clamped = min(torso + target_arm - 2.0, max(abs(torso - target_arm) + 2.0, d))
    a = (torso ** 2 - target_arm ** 2 + d_clamped ** 2) / (2.0 * d_clamped)
    h = math.sqrt(max(0.0, torso ** 2 - a ** 2))
    ux, uy = dx / d, dy / d
    sh_x = hip_x + a * ux - uy * h
    sh_y = hip_y + a * uy + ux * h
    ang = math.degrees(math.atan2(sh_y - hip_y, sh_x - hip_x))
    return int(round(max(22.0, min(65.0, ang))))


def solve_point_to_point_ae(
    a_bb_to_saddle: float,
    b_saddle_to_bar: float,
    c_bar_to_front_hub: float,
    d_bb_to_front_hub: float,
    e_front_hub_to_saddle: float,
    bb_drop_mm: float = 70.0,
) -> Dict[str, Any]:
    """Triangulate Saddle Rail Center and Bar Clamp Center from Colnago A-E distances."""
    if d_bb_to_front_hub <= bb_drop_mm:
        raise ValueError("Front axle to BB distance (D) must exceed BB drop.")

    fx = math.sqrt(d_bb_to_front_hub ** 2 - bb_drop_mm ** 2)
    fy = bb_drop_mm

    def intersect_circles(x0, y0, r0, x1, y1, r1) -> Tuple[float, float]:
        dx, dy = x1 - x0, y1 - y0
        d = math.hypot(dx, dy)
        if d > r0 + r1 + 5.0 or d < abs(r0 - r1) - 5.0 or d == 0:
            raise ValueError(
                f"Measurements do not form a valid triangle (distance {d:.1f} mm vs radii {r0:.1f}, {r1:.1f} mm)."
            )
        a = (r0 ** 2 - r1 ** 2 + d ** 2) / (2 * d)
        h = math.sqrt(max(0.0, r0 ** 2 - a ** 2))
        xm, ym = x0 + a * dx / d, y0 + a * dy / d
        rx, ry = -dy * (h / d), dx * (h / d)
        p1, p2 = (xm + rx, ym + ry), (xm - rx, ym - ry)
        return p1 if p1[1] >= p2[1] else p2

    sx, sy = intersect_circles(0.0, 0.0, a_bb_to_saddle, fx, fy, e_front_hub_to_saddle)
    bx, by = intersect_circles(sx, sy, b_saddle_to_bar, fx, fy, c_bar_to_front_hub)

    warnings = []
    if len({round(v) for v in [b_saddle_to_bar, c_bar_to_front_hub, d_bb_to_front_hub]}) == 1:
        warnings.append(
            "B, C, and D are identical — they may be rounded to whole inches (~25 mm uncertainty). "
            "Re-measuring in mm improves accuracy."
        )

    return {
        "saddle_x": round(sx, 1),
        "saddle_y": round(sy, 1),
        "bar_x": round(bx, 1),
        "bar_y": round(by, 1),
        "front_axle_x": round(fx, 1),
        "front_axle_y": round(fy, 1),
        "warnings": warnings,
    }


def validate_frame_geometry(frame_size: Dict[str, Any]) -> Dict[str, Any]:
    """Validate geometry consistency (recompute ETT from stack, reach, STA)."""
    stack = float(frame_size["stack_mm"])
    reach = float(frame_size["reach_mm"])
    sta = float(frame_size["sta_deg"])
    hta = float(frame_size["hta_deg"])
    published_ett = frame_size.get("ett_mm")

    computed_ett = reach + stack / math.tan(math.radians(sta))
    issues: List[str] = []

    if published_ett is not None:
        diff = abs(computed_ett - float(published_ett))
        if diff > 5.0:
            issues.append(
                f"Published top tube ({published_ett:.1f} mm) differs from stack/reach/STA ({computed_ett:.1f} mm) by {diff:.1f} mm."
            )
    if not (450 <= stack <= 670):
        issues.append(f"Stack ({stack} mm) is outside typical road range (450–670 mm).")
    if not (330 <= reach <= 455):
        issues.append(f"Reach ({reach} mm) is outside typical road range (330–455 mm).")
    if not (68.0 <= hta <= 76.0):
        issues.append(f"Head tube angle ({hta}°) is outside typical road range (68°–76°).")
    if not (70.0 <= sta <= 77.0):
        issues.append(f"Seat tube angle ({sta}°) is outside typical road range (70°–77°).")

    return {"valid": len(issues) == 0, "computed_ett_mm": round(computed_ett, 1), "issues": issues}


def validate_fit_measurement(step: str, value: float, context: Dict[str, Any]) -> Dict[str, Any]:
    """Live range check for the beginner measuring guide."""
    inseam = float(context.get("inseam_mm") or 780)
    height = float(context.get("height_mm") or 1700)

    if step == "height" and (value < 1350 or value > 2150):
        return {"status": "warning", "message": "Height looks unusual. Enter full standing height (e.g. 1600 mm / 63 in)."}
    if step == "inseam":
        ratio = value / height if height > 0 else 0.45
        if value < 550 or value > 1050 or ratio < 0.36 or ratio > 0.54:
            return {"status": "warning", "message": f"Inseam ({value:.0f} mm) looks off compared to height ({height:.0f} mm). Pull the book snugly up like a saddle barefoot."}
    if step == "arm_span":
        ratio = value / height if height > 0 else 1.0
        if ratio < 0.88 or ratio > 1.12:
            return {"status": "warning", "message": f"Arm span ({value:.0f} mm) is usually close to your height ({height:.0f} mm)."}
    if step == "saddle_height":
        expected = inseam * 0.883
        if abs(value - expected) > 65:
            return {"status": "warning", "message": f"Saddle height ({value:.0f} mm) is far from typical (~{expected:.0f} mm for a {inseam:.0f} mm inseam). Measure from crank center to saddle TOP."}
    if step == "saddle_setback" and (value < -20 or value > 130):
        return {"status": "warning", "message": "Saddle nose setback is normally 10–95 mm behind the crank center."}
    if step == "crank_length" and (value < 150 or value > 180):
        return {"status": "warning", "message": "Road cranks are normally 160–175 mm."}
    return {"status": "ok", "message": "Looks right in range."}


# =============================================================================
# Toe Overlap & Handling
# =============================================================================

def estimate_toe_overlap(
    front_center_mm: float,
    crank_length_mm: float,
    shoe_size_us: float,
    tire_width_mm: float = 28.0,
) -> Dict[str, Any]:
    wheel_radius = 311.0 + tire_width_mm
    shoe_length_mm = 210.0 + max(0.0, shoe_size_us - 4.0) * 8.47
    toe_ahead_of_spindle = shoe_length_mm * 0.36 + 8.0
    clearance_mm = front_center_mm - (crank_length_mm + toe_ahead_of_spindle + wheel_radius)

    if clearance_mm < -10:
        level = "high"
        note = f"Likely toe overlap (~{abs(clearance_mm):.0f} mm in sharp U-turns). Common on smaller road frames — keep the outside pedal down."
    elif clearance_mm < 5:
        level = "moderate"
        note = f"Slight toe overlap possible ({clearance_mm:+.0f} mm clearance) during sharp low-speed turns."
    else:
        level = "none"
        note = f"No toe overlap expected (+{clearance_mm:.0f} mm clearance)."

    return {"clearance_mm": round(clearance_mm, 1), "risk": level, "note": note}


def compare_handling(
    candidate_size: Dict[str, Any],
    current_size: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    cand_trail = float(candidate_size["trail_mm"])
    cand_wb = float(candidate_size["wheelbase_mm"])
    cand_fc = float(candidate_size["front_center_mm"])
    cand_hta = float(candidate_size["hta_deg"])

    if not current_size:
        summary = "Nimble race steering." if cand_trail < 57 else "Calm, steady handling." if cand_trail > 63 else "Balanced all-round road handling."
        return {
            "trail_mm": cand_trail, "wheelbase_mm": cand_wb, "front_center_mm": cand_fc, "hta_deg": cand_hta,
            "delta_trail_mm": None, "delta_wheelbase_mm": None, "delta_front_center_mm": None,
            "summary": summary, "details": [summary],
        }

    d_trail = round(cand_trail - float(current_size["trail_mm"]), 1)
    d_wb = round(cand_wb - float(current_size["wheelbase_mm"]), 1)
    d_fc = round(cand_fc - float(current_size["front_center_mm"]), 1)

    details: List[str] = []
    if d_trail <= -3.0:
        details.append(f"Quicker, livelier steering in tight turns ({abs(d_trail):.1f} mm less trail).")
    elif d_trail >= 3.0:
        details.append(f"Calmer, steadier steering on fast descents (+{d_trail:.1f} mm more trail).")
    else:
        details.append(f"Very similar steering feel to your current bike ({d_trail:+.1f} mm trail).")

    if d_wb >= 12.0:
        details.append(f"More planted and stable at speed (+{d_wb:.0f} mm longer wheelbase).")
    elif d_wb <= -12.0:
        details.append(f"Snappier and more agile in corners ({abs(d_wb):.0f} mm shorter wheelbase).")

    return {
        "trail_mm": cand_trail, "wheelbase_mm": cand_wb, "front_center_mm": cand_fc, "hta_deg": cand_hta,
        "delta_trail_mm": d_trail, "delta_wheelbase_mm": d_wb, "delta_front_center_mm": d_fc,
        "summary": details[0], "details": details,
    }


# =============================================================================
# Core Posture-Aware Fit Solver
# =============================================================================

def check_saddle_reachability(
    target_saddle_x: float,
    target_saddle_y: float,
    frame_size: Dict[str, Any],
    seatpost: Dict[str, Any],
    saddle_stack_mm: float = 45.0,
) -> Dict[str, Any]:
    sta = float(frame_size["sta_deg"])
    sta_rad = math.radians(sta)
    st_x_at_y = -target_saddle_y / math.tan(sta_rad)

    saddle_top_y = target_saddle_y + saddle_stack_mm
    effective_saddle_height = saddle_top_y / math.sin(sta_rad)

    st_len = float(frame_size.get("seat_tube_mm", 450))
    min_sh = max(float(seatpost.get("min_saddle_height_mm", 540)), st_len + 125.0)
    max_sh = min(float(seatpost.get("max_saddle_height_mm", 820)), st_len + 320.0)
    # Modern road saddle rails provide ~25 mm fore-aft clamping adjustment from rail center
    rail_range = max(25.0, float(seatpost.get("rail_range_mm", 25)))
    offsets = list(seatpost.get("offsets_mm", [0, 20]))

    height_ok = min_sh <= effective_saddle_height <= max_sh
    height_error = 0.0
    if effective_saddle_height < min_sh:
        height_error = effective_saddle_height - min_sh
    elif effective_saddle_height > max_sh:
        height_error = effective_saddle_height - max_sh

    best_offset = offsets[0]
    best_rail_shift = 9999.0
    best_x_error = 9999.0

    for off in offsets:
        clamp_x = st_x_at_y - off
        shift_needed = target_saddle_x - clamp_x
        x_err = 0.0 if abs(shift_needed) <= rail_range else shift_needed - math.copysign(rail_range, shift_needed)
        if (abs(x_err) < abs(best_x_error) - 0.01) or (
            abs(abs(x_err) - abs(best_x_error)) <= 0.01 and abs(shift_needed) < abs(best_rail_shift)
        ):
            best_offset = off
            best_rail_shift = shift_needed
            best_x_error = x_err

    reachable = height_ok and abs(best_x_error) <= 0.5
    if abs(best_rail_shift) < 2.0:
        rail_desc = "centered on rails"
    elif best_rail_shift > 0:
        rail_desc = f"saddle slid {abs(best_rail_shift):.0f} mm forward"
    else:
        rail_desc = f"saddle slid {abs(best_rail_shift):.0f} mm back"

    achieved_x = target_saddle_x - best_x_error
    achieved_y = target_saddle_y - (height_error * math.sin(sta_rad))

    return {
        "reachable": reachable,
        "height_ok": height_ok,
        "height_error_mm": round(height_error, 1),
        "seatpost_offset_mm": best_offset,
        "rail_shift_mm": round(best_rail_shift, 1),
        "rail_description": rail_desc,
        "saddle_error_x_mm": round(-best_x_error, 1),
        "saddle_error_y_mm": round(achieved_y - target_saddle_y, 1),
        "achieved_saddle_x": round(achieved_x, 1),
        "achieved_saddle_y": round(achieved_y, 1),
        "effective_saddle_height_mm": round(effective_saddle_height, 1),
        "min_saddle_height_mm": round(min_sh, 1),
        "max_saddle_height_mm": round(max_sh, 1),
    }


def solve_frame_fit(
    model: Dict[str, Any],
    frame_size: Dict[str, Any],
    fit_profile: Dict[str, Any],
    current_size: Optional[Dict[str, Any]] = None,
    allow_lower_bar_mm: float = 0.0,
) -> Dict[str, Any]:
    """
    Evaluate how the rider will fit on (model, frame_size).
    Checks:
      1. Body/Frame Size compatibility (standover clearance vs rider inseam+shoes, seatpost min/max height)
      2. Saddle fore-aft reachability
      3. Best legal cockpit setup (stem length, stem angle, spacer stack) prioritizing Reach (X) accuracy
         while getting as close as possible to target Bar Height (Y)
      4. Posture classification: Exact Fit vs Fits (More Aero) vs Fits (More Upright) vs Close vs Too Big / Too Small
      5. Transparent step-by-step math explanation so the rider understands every millimeter.
    """
    target_sx = float(fit_profile["saddle_x"])
    target_sy = float(fit_profile["saddle_y"])
    target_bx = float(fit_profile["bar_x"])
    target_by = float(fit_profile["bar_y"])
    crank_mm = float(fit_profile.get("crank_length_mm", 170.0))
    bar_reach_mm = float(fit_profile.get("bar_reach_mm", 75.0))
    bar_drop_mm = float(fit_profile.get("bar_drop_mm", 125.0))
    shoe_us = float(fit_profile.get("shoe_size_us", 8.5))
    tire_mm = float(fit_profile.get("tire_width_mm", 28.0))
    height_mm = float(fit_profile.get("height_mm", 1700.0))
    inseam_mm = float(fit_profile.get("inseam_mm", 780.0))
    arm_span_mm = float(fit_profile.get("arm_span_mm", height_mm))

    effective_target_by = target_by - max(0.0, allow_lower_bar_mm)

    cockpit = model["cockpit"]
    seatpost = model["seatpost"]

    # 1. Standover check (cycling shoes + cleats add ~28 mm to barefoot inseam)
    standover_is_published = bool(frame_size.get("standover_mm"))
    standover_mm = estimate_standover_mm(frame_size, tire_mm)
    inseam_with_shoes_mm = inseam_mm + 28.0
    standover_clearance_mm = round(inseam_with_shoes_mm - standover_mm, 1)
    cur_standover_mm = estimate_standover_mm(current_size, tire_mm) if current_size else None
    # If the rider already rides a realistically rideable bike with the same or taller standover
    # (within 2 mm, and current standover no more than 40 mm above inseam+shoes), don't downgrade
    # a target frame that matches or beats their current bike's standover.
    cur_standover_rideable = cur_standover_mm is not None and (inseam_with_shoes_mm - cur_standover_mm) >= -40.0
    standover_ok_vs_current = cur_standover_rideable and standover_mm <= cur_standover_mm + 2.0
    eff_standover_clr = max(standover_clearance_mm, 0.0) if standover_ok_vs_current else standover_clearance_mm

    # 2. Saddle reachability
    saddle_res = check_saddle_reachability(target_sx, target_sy, frame_size, seatpost)

    # 3. Search cockpit grid
    spacers_list = list(
        range(
            int(cockpit.get("min_spacers_mm", 0)),
            int(cockpit.get("max_spacers_mm", 40)) + 1,
            int(cockpit.get("spacer_step_mm", 5)),
        )
    )
    stem_lengths = cockpit["stem_lengths_mm"]
    stem_angles = cockpit["stem_angles_deg"]
    hs_cover = float(cockpit.get("headset_cover_mm", 10.0))
    clamp_h = float(cockpit.get("stem_clamp_height_mm", 40.0))

    best = None
    best_score = float("inf")

    for stem_len in stem_lengths:
        for stem_ang in stem_angles:
            for sp in spacers_list:
                pos = compute_bar_position(
                    stack_mm=float(frame_size["stack_mm"]),
                    reach_mm=float(frame_size["reach_mm"]),
                    hta_deg=float(frame_size["hta_deg"]),
                    headset_cover_mm=hs_cover,
                    spacers_mm=sp,
                    stem_clamp_height_mm=clamp_h,
                    stem_length_mm=stem_len,
                    stem_angle_deg=stem_ang,
                )
                dx = pos["bar_x"] - target_bx
                dy_eff = pos["bar_y"] - effective_target_by

                # Prioritize Reach (X) accuracy so the solver doesn't stretch you onto an overly long stem
                # just to claw back 1-2 mm of vertical rise on a low-stack aero frame.
                x_weight = 2.1 if dy_eff < -12.0 else 1.4
                score = math.hypot(dx * x_weight, dy_eff) + 0.025 * abs(stem_len - 95) + (0.45 if stem_ang > 0 else 0.0) + 0.015 * sp

                if score < best_score:
                    best_score = score
                    best = {
                        "stem_length_mm": stem_len,
                        "stem_angle_deg": stem_ang,
                        "spacers_mm": sp,
                        "bar_x": pos["bar_x"],
                        "bar_y": pos["bar_y"],
                        "steerer_clamp_x": pos["steerer_clamp_x"],
                        "steerer_clamp_y": pos["steerer_clamp_y"],
                        "dx_mm": round(pos["bar_x"] - target_bx, 1),
                        "dy_mm": round(pos["bar_y"] - target_by, 1),
                        "eff_dy_mm": round(dy_eff, 1),
                        "err_mm": round(math.hypot(pos["bar_x"] - target_bx, pos["bar_y"] - target_by), 1),
                    }

    assert best is not None

    # 4. Biomechanical posture shift (saddle-to-bar drop & torso angle)
    current_saddle_top_y = target_sy + 42.0
    current_drop_mm = round(current_saddle_top_y - target_by, 1)  # positive = bars below saddle top
    new_saddle_top_y = saddle_res["achieved_saddle_y"] + 42.0
    new_drop_mm = round(new_saddle_top_y - best["bar_y"], 1)

    cur_torso_deg = estimate_torso_angle_deg(target_sx, target_sy, target_bx, target_by, height_mm, inseam_mm, arm_span_mm, bar_reach_mm)
    new_torso_deg = estimate_torso_angle_deg(
        saddle_res["achieved_saddle_x"], saddle_res["achieved_saddle_y"], best["bar_x"], best["bar_y"],
        height_mm, inseam_mm, arm_span_mm, bar_reach_mm,
    )

    # 5. Posture-Aware Grading
    abs_dx = abs(best["dx_mm"])
    dy = best["dy_mm"]
    sad_x_err = abs(saddle_res["saddle_error_x_mm"])

    # Determine grade & human label
    if eff_standover_clr < -30.0:
        grade = "too_big"
        grade_label = "Too Big"
        verdict_summary = f"Frame is too tall for your inseam (top tube ~{abs(standover_clearance_mm):.0f} mm above your standing leg clearance)."
    elif not saddle_res["height_ok"] and saddle_res["height_error_mm"] < 0:
        grade = "too_big"
        grade_label = "Too Big"
        verdict_summary = f"Seat tube is too tall for your saddle height (minimum saddle height is {saddle_res['min_saddle_height_mm']:.0f} mm)."
    elif not saddle_res["height_ok"] and saddle_res["height_error_mm"] > 0:
        grade = "too_small"
        grade_label = "Too Small"
        verdict_summary = f"Frame is too small — your saddle exceeds the seatpost's maximum safe height ({saddle_res['max_saddle_height_mm']:.0f} mm)."
    elif best["dx_mm"] > 20.0:
        grade = "too_big"
        grade_label = "Too Long"
        verdict_summary = f"Reach is {best['dx_mm']:.0f} mm too long even with the shortest {min(stem_lengths)} mm stem."
    elif best["dx_mm"] < -20.0:
        grade = "too_small"
        grade_label = "Too Short"
        verdict_summary = f"Reach is {abs(best['dx_mm']):.0f} mm too short even with the longest {max(stem_lengths)} mm stem."
    elif abs_dx <= 12.0 and sad_x_err <= 8.0 and eff_standover_clr >= -10.0:
        # Frame fits your body & reach cleanly! Classify by vertical posture shift:
        if abs(dy) <= 12.0:
            grade = "exact"
            grade_label = "Exact Fit"
            verdict_summary = "Reproduces your current saddle, reach, and bar height almost identically."
        elif -52.0 <= dy < -12.0 and new_drop_mm <= 115.0:
            grade = "aero"
            grade_label = "Fits — More Aero"
            verdict_summary = (
                f"Right frame size for your body & reach, with a lower aero front end "
                f"({abs(dy):.0f} mm lower bars; {new_drop_mm:.0f} mm saddle-to-bar drop; back angle {cur_torso_deg}° → {new_torso_deg}°)."
            )
        elif 12.0 < dy <= 42.0:
            grade = "upright"
            grade_label = "Fits — More Upright"
            verdict_summary = (
                f"Right frame size for your body & reach, with a slightly taller, more relaxed front end "
                f"(+{dy:.0f} mm higher bars; back angle {cur_torso_deg}° → {new_torso_deg}°)."
            )
        else:
            grade = "close"
            grade_label = "Close (Big Height Shift)"
            verdict_summary = f"Reach fits, but bar height shifts by {dy:+.0f} mm — test ride before committing."
    elif abs_dx <= 20.0 and sad_x_err <= 12.0 and eff_standover_clr >= -30.0:
        grade = "close"
        if eff_standover_clr < -10.0:
            grade_label = "Close (Tall Standover)"
            verdict_summary = f"Reach can work, but standover is tight (~{abs(standover_clearance_mm):.0f} mm taller than your inseam + shoes)."
        else:
            grade_label = "Close"
            verdict_summary = "Workable with a small compromise in reach, height, or saddle setback."
    else:
        grade = "no"
        grade_label = "Doesn't Fit"
        verdict_summary = "Cannot comfortably reach your riding position within this frame's cockpit and seatpost limits."

    # 6. Transparent Step-by-Step Feel & Math Explanation ("How this fit feels & exact math")
    def _fmt_drop_pos(drop_mm: float) -> str:
        if abs(drop_mm) < 3.0:
            return "level with saddle"
        return f"{abs(drop_mm):.0f} mm below saddle" if drop_mm > 0 else f"{abs(drop_mm):.0f} mm above saddle"

    so_kind = "Published" if standover_is_published else "Estimated"
    if standover_clearance_mm >= 25.0:
        ms1_feel = "Plenty of room over the top tube — easy and comfortable to stand flat-footed at stoplights."
    elif standover_clearance_mm >= 0.0:
        ms1_feel = "Comfortable clearance over the top tube when standing flat-footed at stops."
    elif standover_ok_vs_current and cur_standover_mm is not None:
        so_diff = round(standover_mm - cur_standover_mm)
        if so_diff <= -2:
            so_cmp = f"lower than your current bike ({cur_standover_mm:.0f} mm)"
        elif so_diff <= 2:
            so_cmp = f"virtually the same as your current bike ({cur_standover_mm:.0f} mm)"
        else:
            so_cmp = f"just {so_diff} mm taller than your current bike ({cur_standover_mm:.0f} mm)"
        ms1_feel = f"Top tube feels familiar at stops ({so_cmp}) — lean the bike slightly when putting a foot down."
    elif eff_standover_clr >= -25.0:
        ms1_feel = "Snug over the top tube — you'll need to tilt the bike a bit when stopping at lights."
    else:
        ms1_feel = "Top tube sits noticeably higher than your inseam — awkward to straddle at stops; size down if possible."
    ms1_math = (
        f"{so_kind} standover: {standover_mm:.0f} mm · Your inseam + shoes: ~{inseam_with_shoes_mm:.0f} mm · "
        f"Clearance: {standover_clearance_mm:+.0f} mm"
    )

    if not saddle_res["height_ok"]:
        ms2_feel = (
            "Saddle can't go low enough on this frame — your legs would be overextended at the bottom of the pedal stroke."
            if saddle_res["effective_saddle_height_mm"] < saddle_res["min_saddle_height_mm"]
            else "Seatpost runs out of length before reaching your leg height — your knees would stay too cramped."
        )
    elif saddle_res["reachable"]:
        ms2_feel = "Exact match for your saddle height and knee-over-pedal position — your legs and pedaling feel stay identical."
    elif sad_x_err <= 8.0:
        ms2_feel = f"Matches your saddle height with only a tiny fore/aft compromise (~{sad_x_err:.0f} mm) — barely noticeable while pedaling."
    else:
        ms2_feel = f"Seat tube angle shifts your hips ~{sad_x_err:.0f} mm off your usual spot — may subtly change quad vs. glute feel on long rides."
    ms2_math = (
        f"STA {frame_size['sta_deg']}° · {saddle_res['seatpost_offset_mm']} mm offset post ({saddle_res['rail_description']}) · "
        f"Saddle height {saddle_res['effective_saddle_height_mm']:.0f} mm "
        f"(range {saddle_res['min_saddle_height_mm']:.0f}–{saddle_res['max_saddle_height_mm']:.0f} mm)"
    )

    if abs_dx <= 6.0 and abs(dy) <= 6.0:
        ms3_feel = "Handlebars land right where your hands already expect them — zero awkward stretching or cramping."
    elif best["dx_mm"] > 20.0:
        ms3_feel = f"Bars sit noticeably too far away ({best['dx_mm']:.0f} mm farther) even with the shortest stem — expect stretched shoulders and hand fatigue."
    elif best["dx_mm"] < -20.0:
        ms3_feel = f"Cockpit feels cramped ({abs(best['dx_mm']):.0f} mm closer) even with the longest stem — knees and elbows may feel crowded climbing out of the saddle."
    else:
        r_part = (
            "Your arm reach matches your current bike"
            if abs_dx <= 6.0
            else f"Your arms reach slightly farther ({best['dx_mm']:.0f} mm)"
            if best["dx_mm"] > 0
            else f"Your hands sit slightly closer ({abs(best['dx_mm']):.0f} mm)"
        )
        h_part = (
            "at the same bar height."
            if abs(dy) <= 6.0
            else f"with a noticeably lower front end ({abs(dy):.0f} mm lower) — check the posture feel below."
            if dy < -25.0
            else f"with a slightly lower front end ({abs(dy):.0f} mm lower)."
            if dy < 0
            else f"with a noticeably taller front end ({dy:.0f} mm higher)."
            if dy > 25.0
            else f"with a slightly taller front end ({dy:.0f} mm higher)."
        )
        ms3_feel = f"{r_part} {h_part}"
    ms3_math = (
        f"Stack {frame_size['stack_mm']} mm / Reach {frame_size['reach_mm']} mm + "
        f"{hs_cover:.0f} mm cover + {best['spacers_mm']} mm spacers (max {max(spacers_list)} mm) + "
        f"{best['stem_length_mm']} mm ({best['stem_angle_deg']:+}°) stem → "
        f"Bar X {best['bar_x']:.0f} mm ({best['dx_mm']:+.0f} mm), Y {best['bar_y']:.0f} mm ({best['dy_mm']:+.0f} mm)"
    )

    if best["dx_mm"] > 20.0:
        ms4_feel = f"Stretched out across the top tube. Reaching {best['dx_mm']:.0f} mm farther pulls extra weight onto your palms, shoulders, and lower back — likely fatiguing on rides over an hour."
    elif best["dx_mm"] < -20.0:
        ms4_feel = f"Cramped and bunched up. Bars sitting {abs(best['dx_mm']):.0f} mm closer leave less room to breathe deeply or stretch out on faster flats and climbs."
    elif abs(dy) <= 8.0 and abs_dx <= 8.0:
        ms4_feel = "Virtually identical to your current bike. Your back angle, hand pressure, and neck comfort will feel natural from ride one."
    elif dy < -45.0 or new_drop_mm > 110.0:
        ms4_feel = "Much lower, pro-level race tuck. Very aerodynamic, but demands strong core and hamstring flexibility — higher chance of numb hands, tight neck, or lower-back soreness on long rides."
    elif dy < -20.0:
        ms4_feel = (
            "Noticeably lower than what you're used to, though the overall drop stays moderate. Expect a faster, more forward feel and a bit more weight on your hands and shoulders while you adapt."
            if new_drop_mm <= 15.0
            else "Noticeably lower and more aero. Faster into the wind, but expect more load on your hands, neck, core, and hamstrings — give yourself a few rides (or test ride) to confirm comfort."
        )
    elif dy < -8.0:
        ms4_feel = (
            "A tiny bit lower and sportier than your current bike, but still comfortably upright overall. Expect a touch more weight on your palms and slightly better aero, with virtually no extra neck or back strain."
            if new_drop_mm <= 10.0
            else "Slightly lower and more athletic. Better aerodynamics and front-wheel grip, with a mild increase in core and palm engagement on longer rides."
        )
    elif dy > 20.0:
        ms4_feel = "Noticeably more upright and comfortable. Much lighter pressure on your palms, shoulders, and lower back with better traffic visibility, at the cost of a less aerodynamic tuck."
    elif dy > 8.0:
        ms4_feel = "Slightly more upright and relaxed. Takes pressure off your hands, wrists, and neck — nicer for long endurance rides with a tiny bit more wind drag."
    elif best["dx_mm"] > 0:
        ms4_feel = f"Same bar height, just slightly more stretched forward ({best['dx_mm']:.0f} mm farther). You may feel a touch more shoulder reach and slightly more forward weight bias."
    else:
        ms4_feel = f"Same bar height, just slightly more compact ({abs(best['dx_mm']):.0f} mm closer). Feels a bit more relaxed in the shoulders and easier to sit up on climbs."
    ms4_math = (
        f"Bars: {_fmt_drop_pos(current_drop_mm)} → {_fmt_drop_pos(new_drop_mm)} "
        f"({dy:+.0f} mm Y, {best['dx_mm']:+.0f} mm X) · Back angle: {cur_torso_deg}° → {new_torso_deg}°"
    )

    math_steps: List[Dict[str, str]] = [
        {
            "label": "1. Body & Standover Check",
            "status": "ok" if eff_standover_clr >= -5 else "warn" if eff_standover_clr >= -25 else "bad",
            "feel": ms1_feel,
            "math": ms1_math,
            "detail": f"{ms1_feel} ({ms1_math})",
        },
        {
            "label": "2. Saddle Position",
            "status": "ok" if saddle_res["reachable"] else "warn" if saddle_res["height_ok"] and sad_x_err <= 8 else "bad",
            "feel": ms2_feel,
            "math": ms2_math,
            "detail": f"{ms2_feel} ({ms2_math})",
        },
        {
            "label": "3. Cockpit Reach & Bar Height",
            "status": "ok" if abs_dx <= 12 and abs(dy) <= 12 else "info" if grade in ("aero", "upright") else "warn" if abs_dx <= 20 else "bad",
            "feel": ms3_feel,
            "math": ms3_math,
            "detail": f"{ms3_feel} ({ms3_math})",
        },
        {
            "label": "4. Riding Posture & Comfort",
            "status": "ok" if abs(dy) <= 12 and abs_dx <= 12 else "info" if grade in ("aero", "upright") else "warn",
            "feel_prefix": "What you'll feel:",
            "feel": ms4_feel,
            "math": ms4_math,
            "detail": f"{ms4_feel} ({ms4_math})",
        },
    ]

    # 7. Warnings & Parts to change
    warnings: List[Dict[str, str]] = []
    if not cockpit.get("verified", True):
        warnings.append({"severity": "info", "code": "cockpit_unverified", "text": "Cockpit limits not verified — assumed standard stem range. Confirm with a shop."})
    if standover_clearance_mm < -10.0:
        so_val_str = f"{standover_mm:.0f} mm" if standover_is_published else f"~{standover_mm:.0f} mm"
        warnings.append({
            "severity": "info" if standover_ok_vs_current else ("high" if standover_clearance_mm < -30.0 else "medium"),
            "code": "standover",
            "text": (
                f"Standover height ({so_val_str}) is {abs(standover_clearance_mm):.0f} mm taller than your inseam + shoes (~{inseam_with_shoes_mm:.0f} mm)"
                + (f", though it matches or beats your current bike ({cur_standover_mm:.0f} mm)." if standover_ok_vs_current else ".")
            ),
        })
    if best["dy_mm"] < -12.0 and best["spacers_mm"] == max(spacers_list):
        warnings.append({
            "severity": "info" if grade == "aero" else "medium",
            "code": "spacer_limit",
            "text": (
                f"Even at max spacers ({max(spacers_list)} mm on {cockpit['name']}), bars sit {abs(best['dy_mm']):.0f} mm lower than your current bike "
                f"({new_drop_mm:.0f} mm total drop below saddle — more aero)."
            ),
        })
    if best["dx_mm"] > 12.0 and best["stem_length_mm"] == min(stem_lengths):
        need = max(50, int(round((best["stem_length_mm"] - best["dx_mm"]) / 10.0) * 10))
        warnings.append({
            "severity": "high" if grade == "too_big" else "medium",
            "code": "min_stem_limit",
            "text": f"Would need ~{need} mm stem to match your exact reach, but {model['brand']}'s cockpit starts at {min(stem_lengths)} mm.",
        })
    if not saddle_res["height_ok"]:
        warnings.append({
            "severity": "high",
            "code": "saddle_height",
            "text": f"Saddle height ({saddle_res['effective_saddle_height_mm']:.0f} mm) falls outside seatpost range ({saddle_res['min_saddle_height_mm']:.0f}–{saddle_res['max_saddle_height_mm']:.0f} mm).",
        })
    if sad_x_err > 0.5:
        warnings.append({
            "severity": "medium" if sad_x_err <= 8 else "high",
            "code": "saddle_setback",
            "text": f"Saddle setback is off by {sad_x_err:.0f} mm even with the {saddle_res['seatpost_offset_mm']} mm offset seatpost.",
        })

    toe = estimate_toe_overlap(float(frame_size["front_center_mm"]), crank_mm, shoe_us, tire_mm)
    if toe["risk"] == "high":
        warnings.append({"severity": "medium", "code": "toe_overlap", "text": toe["note"]})

    handling = compare_handling(frame_size, current_size)

    parts_to_change: List[str] = []
    stock_stem = frame_size.get("stock_stem_mm")
    if stock_stem and best["stem_length_mm"] != stock_stem:
        parts_to_change.append(f"Swap stock {stock_stem} mm stem → {best['stem_length_mm']} mm ({best['stem_angle_deg']:+}°)")
    elif best["stem_angle_deg"] > 0:
        parts_to_change.append(f"Flip stem upward to {best['stem_angle_deg']:+}°")
    stock_crank = frame_size.get("stock_crank_mm")
    if stock_crank and abs(stock_crank - crank_mm) >= 2.5:
        parts_to_change.append(f"Crank length differs: stock {stock_crank:g} mm vs your {crank_mm:g} mm")
    if saddle_res["seatpost_offset_mm"] != seatpost["offsets_mm"][0]:
        parts_to_change.append(f"Use {saddle_res['seatpost_offset_mm']} mm offset seatpost")

    delta_parts = []
    if abs(best["dy_mm"]) >= 2.0:
        delta_parts.append(f"{abs(best['dy_mm']):.0f} mm {'higher' if best['dy_mm'] > 0 else 'lower'}")
    if abs(best["dx_mm"]) >= 2.0:
        delta_parts.append(f"{abs(best['dx_mm']):.0f} mm {'farther' if best['dx_mm'] > 0 else 'closer'}")
    bar_delta_text = "Bars " + " and ".join(delta_parts) if delta_parts else "Bars match your exact position (within 2 mm)"

    grade_rank = {"exact": 0, "aero": 1, "upright": 1, "close": 2, "too_small": 3, "too_big": 3, "no": 4}[grade]
    verified_rank = 0 if cockpit.get("verified", True) else 1
    sort_key = (
        grade_rank,
        verified_rank,
        round(abs_dx * 1.5 + abs(dy) * 0.6 + max(0.0, -standover_clearance_mm) * 2.0, 2),
    )

    return {
        "model_id": model["model_id"],
        "brand": model["brand"],
        "model": model["model"],
        "years": model["years"],
        "latest_year": model["latest_year"],
        "size": frame_size["size"],
        "category": model["category"],
        "brand_category_label": model["brand_category_label"],
        "brake_type": model["brake_type"],
        "max_tire_mm": model["max_tire_mm"],
        "source_url": model["source_url"],
        "cockpit_verified": cockpit.get("verified", True),
        "cockpit_type": cockpit["type"],
        "cockpit_name": cockpit["name"],
        "cockpit_notes": cockpit.get("notes", ""),
        "grade": grade,
        "grade_label": grade_label,
        "verdict_summary": verdict_summary,
        "bar_delta_text": bar_delta_text,
        "posture": {
            "current_drop_mm": current_drop_mm,
            "new_drop_mm": new_drop_mm,
            "current_torso_deg": cur_torso_deg,
            "new_torso_deg": new_torso_deg,
            "standover_mm": standover_mm,
            "standover_is_published": standover_is_published,
            "inseam_with_shoes_mm": inseam_with_shoes_mm,
            "standover_clearance_mm": standover_clearance_mm,
        },
        "math_steps": math_steps,
        "setup": {
            "stem_length_mm": best["stem_length_mm"],
            "stem_angle_deg": best["stem_angle_deg"],
            "spacers_mm": best["spacers_mm"],
            "max_spacers_mm": max(spacers_list),
            "seatpost_offset_mm": saddle_res["seatpost_offset_mm"],
            "rail_shift_mm": saddle_res["rail_shift_mm"],
            "rail_description": saddle_res["rail_description"],
            "parts_to_change": parts_to_change,
        },
        "coordinates": {
            "target_saddle_x": target_sx,
            "target_saddle_y": target_sy,
            "target_bar_x": target_bx,
            "target_bar_y": target_by,
            "achieved_saddle_x": saddle_res["achieved_saddle_x"],
            "achieved_saddle_y": saddle_res["achieved_saddle_y"],
            "achieved_bar_x": best["bar_x"],
            "achieved_bar_y": best["bar_y"],
            "hood_x": round(best["bar_x"] + bar_reach_mm, 1),
            "hood_y": round(best["bar_y"] + 12.0, 1),
            "bar_reach_mm": bar_reach_mm,
            "bar_drop_mm": bar_drop_mm,
            "steerer_clamp_x": best["steerer_clamp_x"],
            "steerer_clamp_y": best["steerer_clamp_y"],
            "bar_dx_mm": best["dx_mm"],
            "bar_dy_mm": best["dy_mm"],
            "bar_error_mm": best["err_mm"],
            "saddle_dx_mm": saddle_res["saddle_error_x_mm"],
            "saddle_dy_mm": saddle_res["saddle_error_y_mm"],
        },
        "geometry": frame_size,
        "saddle_check": saddle_res,
        "toe_overlap": toe,
        "handling": handling,
        "warnings": warnings,
        "_sort_key": sort_key,
    }


def evaluate_bike_all_sizes(
    model: Dict[str, Any],
    fit_profile: Dict[str, Any],
    current_size: Optional[Dict[str, Any]] = None,
    selected_size: Optional[str] = None,
) -> Dict[str, Any]:
    """Evaluate every size of a chosen target bike and identify the recommended size."""
    per_size = [solve_frame_fit(model, sz, fit_profile, current_size) for sz in model["sizes"]]
    ranked = sorted(per_size, key=lambda r: r["_sort_key"])
    recommended = ranked[0]

    for r in per_size:
        r["is_recommended"] = r["size"] == recommended["size"]
        r.pop("_sort_key", None)

    active = None
    if selected_size:
        active = next((r for r in per_size if str(r["size"]).lower() == str(selected_size).lower()), None)
    if not active:
        active = next((r for r in per_size if r["is_recommended"]), per_size[0])

    return {
        "model_id": model["model_id"],
        "brand": model["brand"],
        "model": model["model"],
        "recommended_size": recommended["size"],
        "selected_size": active["size"],
        "active_result": active,
        "all_sizes": per_size,
    }


def rank_all_models_for_fit(
    models: List[Dict[str, Any]],
    fit_profile: Dict[str, Any],
    current_size: Optional[Dict[str, Any]] = None,
    category: Optional[str] = None,
) -> List[Dict[str, Any]]:
    """Rank every model in the catalog purely by fit quality (no used/new or price filtering)."""
    out = []
    for m in models:
        if category and m["category"].lower() != category.lower():
            continue
        per_size = [solve_frame_fit(m, sz, fit_profile, current_size) for sz in m["sizes"]]
        per_size.sort(key=lambda r: r["_sort_key"])
        out.append(per_size[0])
    out.sort(key=lambda r: r["_sort_key"])
    for r in out:
        r.pop("_sort_key", None)
    return out
