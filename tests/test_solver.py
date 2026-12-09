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
    """Standover estimator (without published override) stays close to Cervélo S5 Gen 5 published standovers (712..822 mm)."""
    s5 = [m for m in BIKE_MODELS if m["model_id"] == "cervelo-s5"][0]
    published = {"48": 712, "51": 734, "54": 758, "56": 781, "58": 804, "61": 822}
    for sz in s5["sizes"]:
        assert sz["standover_mm"] == published[sz["size"]]
        est = estimate_standover_mm(sz, 28.0)
        assert abs(est - published[sz["size"]]) <= 8.0, f"Size {sz['size']}: est {est} vs pub {published[sz['size']]}"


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
    assert by_sz["58"]["coordinates"]["achieved_saddle_y"] > hai_fp["saddle_y"] + 25.0
    assert by_sz["61"]["grade"] == "too_big"
    assert by_sz["61"]["coordinates"]["achieved_saddle_y"] > hai_fp["saddle_y"] + 40.0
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


def test_all_stock_stems_within_cockpit_range():
    """Every size of all 140 models must have stock_stem_mm inside its cockpit stem_lengths_mm."""
    mismatches = []
    for m in BIKE_MODELS:
        allowed = set(m["cockpit"]["stem_lengths_mm"])
        for sz in m["sizes"]:
            if sz["stock_stem_mm"] not in allowed:
                mismatches.append((m["model_id"], sz["size"], sz["stock_stem_mm"], sorted(allowed)))
    assert not mismatches, f"Stock stem outside cockpit range: {mismatches}"


def test_diverse_rider_configs_and_custom_frame_api():
    """Exploratory QA regression coverage across petite, average, tall 2XL, upright endurance (+6°), slammed aero, and custom frame POST."""
    from solver import compute_saddle_from_setup

    def make_fp(model_id, size_lbl, h, ins, sh, sb, sl, sa, sp, crank, shoe):
        m, sz = find_frame(model_id, size_lbl)
        sad = compute_saddle_from_setup(sh, sb, sz["sta_deg"])
        bar = compute_bar_position(
            sz["stack_mm"], sz["reach_mm"], sz["hta_deg"],
            m["cockpit"]["headset_cover_mm"], sp, m["cockpit"]["stem_clamp_height_mm"], sl, sa,
        )
        return sz, {
            "saddle_x": sad["saddle_x"], "saddle_y": sad["saddle_y"],
            "bar_x": bar["bar_x"], "bar_y": bar["bar_y"],
            "height_mm": h, "inseam_mm": ins, "arm_span_mm": h,
            "crank_length_mm": crank, "shoe_size_us": shoe, "tire_width_mm": 28.0,
        }

    # 1. Petite rider (155 cm) on Liv Langma Advanced XXS -> self-fit must be Exact Fit
    cur_sz, fp = make_fp("liv-langma-advanced", "XXS", 1550, 710, 625, 30, 80, -6, 20, 165, 6.5)
    m_liv, _ = find_frame("liv-langma-advanced", "XXS")
    ev = evaluate_bike_all_sizes(m_liv, fp, cur_sz)
    assert ev["recommended_size"] == "XXS"
    assert ev["active_result"]["grade"] == "exact"

    # 2. Average rider (175 cm) on Tarmac SL8 54 -> Cervélo S5 54 fits cleanly (exact or aero)
    cur_sz, fp = make_fp("specialized-tarmac-sl8", "54", 1750, 820, 725, 55, 100, -6, 15, 170, 9.5)
    m_s5, _ = find_frame("cervelo-s5", "54")
    ev = evaluate_bike_all_sizes(m_s5, fp, cur_sz)
    assert ev["recommended_size"] == "54"
    assert ev["active_result"]["grade"] in ("exact", "aero")

    # 3. Tall rider (195 cm / 930 mm inseam) on Canyon Endurace AllRoad 2XL -> self-fit Exact Fit, S5 48 Too Small
    cur_sz, fp = make_fp("canyon-endurace-allroad", "2XL", 1950, 930, 820, 75, 110, -6, 25, 175, 12.0)
    m_can, _ = find_frame("canyon-endurace-allroad", "2XL")
    ev_tall = evaluate_bike_all_sizes(m_can, fp, cur_sz)
    assert ev_tall["recommended_size"] == "2XL"
    assert ev_tall["active_result"]["grade"] == "exact"
    ev_s5_small = evaluate_bike_all_sizes(m_s5, fp, cur_sz, selected_size="48")
    assert ev_s5_small["active_result"]["grade"] == "too_small"

    # 4. Upright endurance rider (+6° stem, 40 mm spacers) on Trek Domane SL 56 -> self-fit Exact Fit
    cur_sz, fp = make_fp("trek-domane-sl", "56", 1800, 840, 740, 50, 90, 6, 40, 172.5, 10.0)
    m_dom, _ = find_frame("trek-domane-sl", "56")
    ev_dom = evaluate_bike_all_sizes(m_dom, fp, cur_sz)
    assert ev_dom["recommended_size"] == "56"
    assert ev_dom["active_result"]["grade"] == "exact"

    # 5. Slammed pro aero rider (0 mm spacers, 130 mm -10° stem) on Ridley Falcn RS 2.0 M
    cur_sz, fp = make_fp("ridley-falcn-rs-2", "M", 1810, 860, 760, 60, 130, -10, 0, 170, 10.0)
    m_rid, _ = find_frame("ridley-falcn-rs-2", "M")
    ev_rid = evaluate_bike_all_sizes(m_rid, fp, cur_sz)
    assert ev_rid["recommended_size"] == "M"
    assert ev_rid["active_result"]["grade"] == "exact"

    # 6. Flask POST /api/custom-frame works end-to-end (clean up SQLite row afterwards)
    import db as app_db
    client = flask_app.app.test_client()
    test_id = "custom-qa-test-brand-prototype-01-52"
    try:
        resp = client.post("/api/custom-frame", json={
            "brand": "QA Test Brand",
            "model": "Prototype 01",
            "size": "52",
            "category": "aero",
            "stack_mm": 528,
            "reach_mm": 382,
            "hta_deg": 72.5,
            "sta_deg": 74.0,
            "seat_tube_mm": 470,
            "front_center_mm": 580,
        })
        assert resp.status_code == 201
        body = resp.get_json()
        assert body["model"]["model_id"] == test_id
        assert body["validation"]["valid"] is True
    finally:
        with app_db._conn() as c:
            c.execute("DELETE FROM custom_models WHERE model_id = ?", (test_id,))
            c.commit()


def test_relatable_option2_math_steps():
    """Option 2: All 4 math steps expose plain-English feel + exact math without confusing negative drop numbers."""
    hai_fp = flask_app.HAI_PRESET["fit_profile"]
    _, rs7_xs = find_frame("xds-xlab-rs7", "XS")
    m_s5, _ = find_frame("cervelo-s5", "48")
    m_dom, _ = find_frame("trek-domane-sl", "47")

    # 1. Aero shift (S5 48: -40 mm lower bars)
    ev_s5 = evaluate_bike_all_sizes(m_s5, hai_fp, rs7_xs, selected_size="48")
    steps_s5 = ev_s5["active_result"]["math_steps"]
    assert len(steps_s5) == 4
    for s in steps_s5:
        assert s.get("feel") and s.get("math") and s.get("detail")
    assert steps_s5[3].get("feel_prefix") == "What you'll feel:"
    assert "above saddle" in steps_s5[3]["math"] or "below saddle" in steps_s5[3]["math"]
    assert "lower" in steps_s5[3]["feel"].lower()

    # 2. Identical fit (RS7 XS -> RS7 XS)
    m_rs7, _ = find_frame("xds-xlab-rs7", "XS")
    ev_same = evaluate_bike_all_sizes(m_rs7, hai_fp, rs7_xs, selected_size="XS")
    s4_same = ev_same["active_result"]["math_steps"][3]
    assert "Virtually identical" in s4_same["feel"]
    assert "above saddle" in s4_same["math"]

    # 3. Mild lower shift still upright (Hai's RS7 XS -> X-Lab AD9 XS: -14 mm Y, bars 6 mm above saddle)
    m_ad9, _ = find_frame("xds-xlab-ad9", "XS")
    ev_mild = evaluate_bike_all_sizes(m_ad9, hai_fp, rs7_xs, selected_size="XS")
    s4_mild = ev_mild["active_result"]["math_steps"][3]
    assert "comfortably upright overall" in s4_mild["feel"]
    assert "above saddle" in s4_mild["math"]
    # Also verify Step 1 standover wording doesn't say "Same or lower" for a +1 mm taller standover
    assert "Same or lower" not in ev_mild["active_result"]["math_steps"][0]["feel"]

    # 4. More upright shift (Domane 47 with higher stack vs lower current bars)
    low_fp = dict(hai_fp, bar_y=hai_fp["bar_y"] - 55.0)
    ev_up = evaluate_bike_all_sizes(m_dom, low_fp, rs7_xs, selected_size="47")
    s4_up = ev_up["active_result"]["math_steps"][3]
    assert "upright" in s4_up["feel"].lower()


def test_catalog_integrity_and_cervelo_generations():
    """Verify full catalog geometry integrity (142+ models) and both newer (2026+) & older (2023-2025) Cervélo generations."""
    import math

    assert len(BIKE_MODELS) >= 142
    by_id = {m["model_id"]: m for m in BIKE_MODELS}

    # 1. Cervélo S5 Gen 5 (2026+) vs S5 MK4 (2023-2025)
    s5_new = by_id["cervelo-s5"]
    s5_old = by_id["cervelo-s5-mk4"]
    assert "2026" in s5_new["model"] and "HB19" in s5_new["cockpit"]["name"]
    assert [s["size"] for s in s5_new["sizes"]] == ["48", "51", "54", "56", "58", "61"]
    assert s5_new["cockpit"]["stem_lengths_mm"] == [80, 90, 100, 110, 120, 130, 140, 150]
    s5_new_48 = s5_new["sizes"][0]
    assert (s5_new_48["stack_mm"], s5_new_48["reach_mm"], s5_new_48["bb_drop_mm"], s5_new_48["fork_offset_mm"], s5_new_48["standover_mm"], s5_new_48["stock_crank_mm"]) == (496, 367, 74.5, 58.5, 712, 160)

    assert "MK4" in s5_old["model"] and "ST35" in s5_old["cockpit"]["name"]
    assert [s["size"] for s in s5_old["sizes"]] == ["48", "51", "54", "56", "58"]
    s5_old_48 = s5_old["sizes"][0]
    assert (s5_old_48["stack_mm"], s5_old_48["reach_mm"], s5_old_48["bb_drop_mm"], s5_old_48["fork_offset_mm"], s5_old_48["standover_mm"], s5_old_48["stock_crank_mm"]) == (496, 367, 72.5, 58.0, 715, 165)

    # 2. Cervélo R5 Gen 5 (2026+) must have true road climbing geometry (not gravel), and Soloist has both Gen 2 & MK1
    r5_new = by_id["cervelo-r5-2027"]
    assert r5_new["sizes"][2]["hta_deg"] == 73.0 and r5_new["sizes"][2]["chainstay_mm"] == 410.0 and r5_new["sizes"][2]["trail_mm"] == 57.3
    assert "cervelo-soloist" in by_id and "cervelo-soloist-mk1" in by_id
    assert by_id["cervelo-soloist"]["cockpit"]["type"] == "integrated"
    assert by_id["cervelo-soloist-mk1"]["cockpit"]["type"] == "standard"

    # 3. Verified fixes across Trek, Specialized, Cannondale
    dom_al = by_id["trek-domane-al-gen4"]
    assert [s["fork_offset_mm"] for s in dom_al["sizes"]] == [53, 53, 53, 53, 48, 48, 48]
    sl8 = by_id["specialized-tarmac-sl8"]
    assert sl8["sizes"][0]["stack_mm"] == 501 and sl8["sizes"][-1]["size"] == "61"
    evo4 = by_id["cannondale-supersix-evo4"]
    evo4_54 = [s for s in evo4["sizes"] if s["size"] == "54"][0]
    assert evo4_54["fork_offset_mm"] == 55 and evo4_54["reach_mm"] == 384

    # 4. Global forensic invariants across ALL models & sizes
    for m in BIKE_MODELS:
        mid = m["model_id"]
        stacks = [s["stack_mm"] for s in m["sizes"]]
        assert all(stacks[i] <= stacks[i + 1] for i in range(len(stacks) - 1)), f"Non-monotonic stack: {mid}"
        sos = [s["standover_mm"] for s in m["sizes"] if s.get("standover_mm") is not None]
        assert all(sos[i] <= sos[i + 1] for i in range(len(sos) - 1)), f"Non-monotonic standover: {mid}"
        fos = [s["fork_offset_mm"] for s in m["sizes"]]
        assert all(fos[i + 1] - fos[i] <= 3.0 for i in range(len(fos) - 1)), f"Fork offset jumped up: {mid} {fos}"
        min_st = min(s["seat_tube_mm"] for s in m["sizes"])
        assert m["seatpost"]["min_saddle_height_mm"] >= int(round(min_st + 125)) - 1, f"Impossible min_sh: {mid}"
        for s in m["sizes"]:
            calc_wb = math.sqrt(max(1.0, s["front_center_mm"] ** 2 - s["bb_drop_mm"] ** 2)) + math.sqrt(max(1.0, s["chainstay_mm"] ** 2 - s["bb_drop_mm"] ** 2))
            assert abs(s["wheelbase_mm"] - calc_wb) <= 5.0, f"WB trig mismatch: {mid} {s['size']}"
            if m["category"] in ("climbing", "aero"):
                assert not (s["bb_drop_mm"] >= 78 and s["chainstay_mm"] >= 420), f"Gravel geometry on {m['category']}: {mid}"


def test_oversized_current_bike_cannot_bypass_standover():
    """Picking an unrideably tall current bike (Canyon Ultimate AL SLX 2XL for a 160 cm / 686 mm inseam rider)
    must NOT grant standover grace to oversized target frames like Cervélo S5 Size 54."""
    fp = dict(flask_app.HAI_PRESET["fit_profile"])
    _, canyon_2xl = find_frame("canyon-ultimate-al-slx", "2XL")
    s5_m, s5_54 = find_frame("cervelo-s5", "54")
    res = solve_frame_fit(s5_m, s5_54, fp, current_size=canyon_2xl)
    assert res["grade"] == "too_big", f"Expected Too Big for S5 54 even with Canyon 2XL current, got {res['grade']}"
    assert res["posture"]["standover_clearance_mm"] < -30

    # Meanwhile, Canyon Ultimate AL SLX 2XL as a target for Hai on RS7 XS must also be Too Big
    canyon_m, _ = find_frame("canyon-ultimate-al-slx", "2XL")
    _, rs7_xs = find_frame("xds-xlab-rs7", "XS")
    res2 = solve_frame_fit(canyon_m, canyon_2xl, fp, current_size=rs7_xs)
    assert res2["grade"] == "too_big"

