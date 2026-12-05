"""
Test suite for Fit-First Bike Finder — Fit Studio.
Validates:
  - Catalog geometry self-consistency across all 26 models
  - Stem forward kinematics (-17° level on 73° HTA)
  - Hai's Appendix A-E triangulation
  - Cervélo S5 size 48 vs 51 vs 54 for Hai (48 = Fits — More Aero & Recommended; 54 = Too Big due to standover!)
  - Standover formula accuracy vs Cervélo S5 published standover heights
  - Pure fit comparison API endpoints
"""

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from data.bikes import BIKE_MODELS, find_frame
from solver import (
    compute_bar_position,
    estimate_standover_mm,
    estimate_toe_overlap,
    evaluate_bike_all_sizes,
    rank_all_models_for_fit,
    solve_frame_fit,
    solve_point_to_point_ae,
    validate_frame_geometry,
)
import app as flask_app


def test_all_catalog_geometries_are_valid():
    assert len(BIKE_MODELS) >= 20
    for m in BIKE_MODELS:
        assert m["source_url"].startswith("https://")
        for sz in m["sizes"]:
            v = validate_frame_geometry(sz)
            assert v["valid"], f"{m['brand']} {m['model']} {sz['size']}: {v['issues']}"


def test_stem_kinematics_minus_17_on_73_hta_is_level():
    res = compute_bar_position(540, 385, 73.0, 10, 20, 40, 100, -17.0)
    assert abs(res["stem_global_deg"]) < 0.01
    assert abs(res["bar_y"] - res["steerer_clamp_y"]) < 0.05
    assert abs((res["bar_x"] - res["steerer_clamp_x"]) - 100.0) < 0.05


def test_standover_matches_cervelo_s5_published_numbers():
    """Standover estimator should stay within ~5 mm of Cervélo S5 published standovers (712..811 mm)."""
    s5 = [m for m in BIKE_MODELS if m["model_id"] == "cervelo-s5"][0]
    published = {"48": 712, "51": 735, "54": 762, "56": 786, "58": 811}
    for sz in s5["sizes"]:
        est = estimate_standover_mm(sz, 28.0)
        assert abs(est - published[sz["size"]]) <= 5.0, f"Size {sz['size']}: est {est} vs pub {published[sz['size']]}"


def test_hai_on_cervelo_s5_48_is_more_aero_and_54_is_too_big():
    """Critical user-reported scenario: for Hai (63\" / 27\" inseam), S5 48 should be recommended & Fits — More Aero, while 54 is Too Big!"""
    hai_fp = flask_app.HAI_PRESET["fit_profile"]
    _, rs7 = find_frame("xds-xlab-rs7", "XS")
    s5 = [m for m in BIKE_MODELS if m["model_id"] == "cervelo-s5"][0]
    ev = evaluate_bike_all_sizes(s5, hai_fp, rs7)

    assert ev["recommended_size"] == "48"
    by_sz = {r["size"]: r for r in ev["all_sizes"]}
    assert by_sz["48"]["grade"] == "aero"
    assert by_sz["48"]["grade_label"] == "Fits — More Aero"
    assert abs(by_sz["48"]["coordinates"]["bar_dx_mm"]) <= 10.0
    assert by_sz["48"]["coordinates"]["bar_dy_mm"] < -20.0  # lower / more aero
    assert by_sz["54"]["grade"] == "too_big"
    assert by_sz["54"]["posture"]["standover_clearance_mm"] < -30.0
    assert by_sz["58"]["grade"] == "too_big"
    assert by_sz["58"]["saddle_check"]["height_ok"] is False
    assert by_sz["58"]["coordinates"]["achieved_saddle_y"] > hai_fp["saddle_y"] + 40.0
    assert len(by_sz["48"]["math_steps"]) == 4


def test_hai_appendix_ae_triangulation():
    res = solve_point_to_point_ae(610, 584, 584, 584, 876, 70)
    assert -140 <= res["saddle_x"] <= -100
    assert 585 <= res["saddle_y"] <= 615
    assert 445 <= res["bar_x"] <= 485
    assert 620 <= res["bar_y"] <= 660
    assert len(res["warnings"]) >= 1


def test_hai_rs7_reproduced_on_multiple_exact_candidates():
    hai_fp = flask_app.HAI_PRESET["fit_profile"]
    _, rs7 = find_frame("xds-xlab-rs7", "XS")
    ranked = rank_all_models_for_fit(BIKE_MODELS, hai_fp, rs7)
    exact_others = [r for r in ranked if r["grade"] == "exact" and r["model_id"] != "xds-xlab-rs7"]
    assert len(exact_others) >= 5


def test_toe_overlap_estimate():
    small = estimate_toe_overlap(574, 170, 10, 28)
    large = estimate_toe_overlap(620, 170, 8, 28)
    assert small["clearance_mm"] < large["clearance_mm"]
    assert large["risk"] == "none"


def test_flask_fit_api_endpoints():
    client = flask_app.app.test_client()
    r = client.get("/api/catalog")
    assert r.status_code == 200
    cat = r.get_json()
    assert cat["total_models"] >= 140
    assert len(cat["brands"]) == 24

    r2 = client.post("/api/compare-bike", json={
        "fit_profile": flask_app.HAI_PRESET["fit_profile"],
        "current_model_id": "xds-xlab-rs7",
        "current_size": "XS",
        "target_model_id": "cervelo-s5",
        "selected_size": "48",
    })
    assert r2.status_code == 200
    d = r2.get_json()
    assert d["recommended_size"] == "48"
    assert d["active_result"]["grade"] == "aero"


def test_catalog_has_all_24_brands_and_expanded_models():
    """Verify catalog expansion covers all 24 brands (>= 3 models each) with zero duplicate IDs or sizes."""
    from collections import Counter

    assert len(BIKE_MODELS) >= 140
    model_ids = [m["model_id"] for m in BIKE_MODELS]
    assert len(model_ids) == len(set(model_ids)), "Duplicate model_ids found"

    brand_counts = Counter(m["brand"] for m in BIKE_MODELS)
    assert len(brand_counts) == 24
    for brand, cnt in brand_counts.items():
        assert cnt >= 3, f"Brand {brand} only has {cnt} models"

    xds_ids = {m["model_id"] for m in BIKE_MODELS if m["brand"] == "XDS"}
    for required in ("xds-xlab-rs7", "xds-xlab-ad9", "xds-xlab-ad8", "xds-xlab-rt9", "xds-xlab-rs5", "xds-xlab-rs9"):
        assert required in xds_ids, f"Missing XDS model {required}"

    for m in BIKE_MODELS:
        szs = [s["size"] for s in m["sizes"]]
        assert len(szs) == len(set(szs)), f"Duplicate sizes in {m['model_id']}"


def test_qa_xlab_rs7_vs_ad9_and_ad8_hai_xs():
    """QA: Official X-Lab RS7 XS vs self, AD9, AD8, and RT9 for Hai (1600 mm height, 686 mm inseam)."""
    hai_fp = flask_app.HAI_PRESET["fit_profile"]
    rs7_m, rs7_xs = find_frame("xds-xlab-rs7", "XS")
    ad9_m, ad9_xs = find_frame("xds-xlab-ad9", "XS")
    ad8_m, ad8_xs = find_frame("xds-xlab-ad8", "XS")
    rt9_m, _ = find_frame("xds-xlab-rt9", "XS")

    # Verify official xds.co geometry numbers
    assert (rs7_xs["stack_mm"], rs7_xs["reach_mm"], rs7_xs["standover_mm"]) == (526, 360, 737)
    assert (ad9_xs["stack_mm"], ad9_xs["reach_mm"], ad9_xs["standover_mm"]) == (505, 371, 753)
    assert (ad8_xs["stack_mm"], ad8_xs["reach_mm"], ad8_xs["standover_mm"]) == (505, 371, 753)

    # Self-comparison: RS7 XS vs RS7 XS must be Exact Fit (not penalized for own standover)
    ev_self = evaluate_bike_all_sizes(rs7_m, hai_fp, rs7_xs)
    assert ev_self["recommended_size"] == "XS"
    assert ev_self["active_result"]["grade"] == "exact"
    assert ev_self["active_result"]["posture"]["standover_is_published"] is True
    assert abs(ev_self["active_result"]["coordinates"]["bar_dx_mm"]) <= 0.2
    assert abs(ev_self["active_result"]["coordinates"]["bar_dy_mm"]) <= 0.2

    # RS7 XS -> AD9 XS for Hai (686 mm inseam -> 714 mm w/ shoes vs 753 mm AD9 standover = -39 mm -> Too Big!)
    ev_ad9 = evaluate_bike_all_sizes(ad9_m, hai_fp, rs7_xs)
    ad9_res = ev_ad9["active_result"]
    assert ad9_res["size"] == "XS"
    assert ad9_res["grade"] == "too_big"
    assert ad9_res["posture"]["standover_mm"] == 753.0
    assert ad9_res["posture"]["standover_clearance_mm"] == -39.0
    assert 8.5 <= ad9_res["coordinates"]["bar_dx_mm"] <= 9.5
    assert -13.5 <= ad9_res["coordinates"]["bar_dy_mm"] <= -12.0
    assert ad9_res["setup"]["stem_length_mm"] == 90
    assert ad9_res["setup"]["spacers_mm"] == 40

    # AD8 shares identical geometry & fit result with AD9
    ev_ad8 = evaluate_bike_all_sizes(ad8_m, hai_fp, rs7_xs)
    assert ev_ad8["active_result"]["grade"] == ad9_res["grade"]
    assert ev_ad8["active_result"]["coordinates"]["bar_dx_mm"] == ad9_res["coordinates"]["bar_dx_mm"]
    assert ev_ad8["active_result"]["coordinates"]["bar_dy_mm"] == ad9_res["coordinates"]["bar_dy_mm"]

    # RT9 XS has 704 mm standover (+10 mm clearance) -> Exact Fit for Hai!
    ev_rt9 = evaluate_bike_all_sizes(rt9_m, hai_fp, rs7_xs)
    assert ev_rt9["recommended_size"] == "XS"
    assert ev_rt9["active_result"]["grade"] == "exact"
    assert ev_rt9["active_result"]["posture"]["standover_clearance_mm"] == 10.0


def test_qa_xlab_rs7_vs_ad9_taller_xs_and_size_m():
    """QA: RS7 -> AD9 for a taller XS rider (745 mm inseam) and a Size M rider."""
    from solver import compute_saddle_from_setup

    hai_fp = flask_app.HAI_PRESET["fit_profile"]
    _, rs7_xs = find_frame("xds-xlab-rs7", "XS")
    ad9_m, _ = find_frame("xds-xlab-ad9", "XS")

    # Taller XS rider (745 mm inseam -> 773 mm w/ shoes vs 753 mm AD9 standover = +20 mm clearance)
    taller_xs_fp = dict(hai_fp, inseam_mm=745.0, height_mm=1670.0, arm_span_mm=1670.0)
    ev_t = evaluate_bike_all_sizes(ad9_m, taller_xs_fp, rs7_xs)
    assert ev_t["recommended_size"] == "XS"
    assert ev_t["active_result"]["grade"] == "aero"
    assert ev_t["active_result"]["posture"]["standover_clearance_mm"] == 20.0

    # Size M rider on RS7 M (110 mm -6° stem, 25 mm spacers) -> AD9 M is Exact Fit
    _, rs7_m = find_frame("xds-xlab-rs7", "M")
    s_m = compute_saddle_from_setup(730, 55, rs7_m["sta_deg"])
    b_m = compute_bar_position(rs7_m["stack_mm"], rs7_m["reach_mm"], rs7_m["hta_deg"], 10, 25, 40, 110, -6)
    m_fp = dict(
        hai_fp,
        saddle_x=s_m["saddle_x"], saddle_y=s_m["saddle_y"],
        bar_x=b_m["bar_x"], bar_y=b_m["bar_y"],
        height_mm=1780.0, inseam_mm=830.0, arm_span_mm=1780.0,
        crank_length_mm=170.0, shoe_size_us=9.5,
    )
    ev_m = evaluate_bike_all_sizes(ad9_m, m_fp, rs7_m)
    assert ev_m["recommended_size"] == "M"
    assert ev_m["active_result"]["grade"] == "exact"
    assert abs(ev_m["active_result"]["coordinates"]["bar_dx_mm"]) <= 5.0
    assert abs(ev_m["active_result"]["coordinates"]["bar_dy_mm"]) <= 2.0

