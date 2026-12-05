"""
Free-text Intent Parser (FR-8) and Paste-a-Listing Extractor (FR-7).

Deterministic rule-based NLP + fuzzy model matching with confidence scoring,
handling messy Bay Area / buycycle / eBay / Facebook Marketplace listing text & URLs
(e.g. "2021 S5 51cm Ultegra Di2 $3,800 San Jose" or
"https://buycycle.com/en-us/bike/cervelo-s5-ultegra-di2-2022-51").
"""

from __future__ import annotations

import re
import unicodedata
from typing import Any, Dict, List, Optional


def _norm(text: str) -> str:
    """Lowercase and strip accents (e.g. Cervélo -> cervelo, Émonda -> emonda)."""
    nfkd = unicodedata.normalize("NFKD", text or "")
    ascii_str = "".join(c for c in nfkd if not unicodedata.combining(c))
    return ascii_str.lower()


# =============================================================================
# Free-Text Intent Parser (FR-8)
# =============================================================================

def parse_free_text_intent(query: str, models: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Convert natural language shopping intent into structured catalog filters,
    plus human-readable chips showing what was understood.
    Example: "more aero than my RS7, used, under $4,000, 32mm tires"
    """
    raw = (query or "").strip()
    q = _norm(raw)
    filters: Dict[str, Any] = {}
    chips: List[str] = []

    if not q:
        return {"filters": filters, "chips": chips, "query": raw}

    # 1. Categories
    cats: List[str] = []
    if re.search(r"\baero\b|\bfast\b|\bflat\b|\bwind\b|\bcrits?\b", q):
        cats.append("aero")
    if re.search(r"\bclimb|\blightweight\b|\blight\b|\bmountain\b|\bhill", q):
        cats.append("climbing")
    if re.search(r"\bendurance\b|\bcomfort|\bupright\b|\blong ride|\bcentury\b|\bcobbled?\b", q):
        cats.append("endurance")
    if re.search(r"\ball[- ]?round|\bversatile\b|\bdo[- ]?it[- ]?all\b", q):
        cats.append("all-round")
    if cats:
        filters["categories"] = list(dict.fromkeys(cats))
        chips.append("Category: " + ", ".join(c.title() for c in filters["categories"]))

    # 2. Condition (new / used)
    if re.search(r"\bused\b|\bsecond[- ]?hand\b|\bpre[- ]?owned\b|\bbuycycle\b|\bcraigslist\b|\bfb\b|\bmarketplace\b", q):
        filters["condition"] = "used"
        chips.append("Used market")
    elif re.search(r"\bbrand new\b|\bnew only\b|\bnew bike\b", q):
        filters["condition"] = "new"
        chips.append("New only")

    # 3. Budget: "under $4,000", "< 3500", "max $5k", "$3k budget", "around $4000"
    budget_match = re.search(
        r"(?:under|below|max|less than|<=|<|budget|up to|around)\s*\$?\s*(\d[\d,]*(?:\.\d+)?)\s*(k)?\b"
        r"|\$\s*(\d[\d,]*(?:\.\d+)?)\s*(k)?\b",
        q,
    )
    if budget_match:
        num_str = budget_match.group(1) or budget_match.group(3)
        is_k = bool(budget_match.group(2) or budget_match.group(4))
        val = float(num_str.replace(",", ""))
        if is_k or val < 30:
            val *= 1000.0
        if val >= 500:
            filters["budget_max"] = int(round(val))
            chips.append(f"Under ${filters['budget_max']:,}")

    # 4. Brake type
    if re.search(r"\brim brake|\brim\b", q):
        filters["brake_type"] = "rim"
        chips.append("Rim brakes")
    elif re.search(r"\bdisc\b|\bhydraulic\b", q):
        filters["brake_type"] = "disc"
        chips.append("Disc brakes")

    # 5. Tire clearance: "32mm", "32c", "35 mm tires"
    tire_match = re.search(r"\b(28|30|32|34|35|36|38|40)\s*(?:mm|c)\b", q)
    if tire_match:
        filters["min_tire_mm"] = int(tire_match.group(1))
        chips.append(f"Tire clearance ≥ {filters['min_tire_mm']} mm")

    # 6. Model year: "2022+", "2023 or newer", "from 2021"
    year_match = re.search(r"\b(2019|2020|2021|2022|2023|2024|2025|2026)\s*(?:\+|or newer|and newer|newer)?\b", q)
    if year_match:
        filters["min_year"] = int(year_match.group(1))
        chips.append(f"{filters['min_year']}+")

    # 7. "Like model X" (Q6)
    like_match = re.search(r"(?:like|similar to|alternatives? to)\s+(?:an?\s+)?([a-z0-9\s\-]{2,30})", q)
    if like_match:
        phrase = like_match.group(1).strip()
        matched_model = _match_model_in_text(phrase, models)
        if matched_model:
            filters["like_model_id"] = matched_model["model_id"]
            chips.append(f"Like {matched_model['brand']} {matched_model['model']}")

    # 8. Brand mentions (include / exclude)
    known_brands = sorted({m["brand"] for m in models}, key=len, reverse=True)
    inc_brands: List[str] = []
    exc_brands: List[str] = []
    for brand in known_brands:
        bn = _norm(brand)
        if re.search(rf"\b(?:no|not|except|exclude|without)\s+{re.escape(bn)}\b", q):
            exc_brands.append(brand)
        elif re.search(rf"\b{re.escape(bn)}\b", q):
            # Don't treat "like Cervelo S5" as restricting strictly to Cervelo!
            if not (like_match and bn in like_match.group(1)):
                inc_brands.append(brand)
    if inc_brands:
        filters["include_brands"] = inc_brands
        chips.append("Brands: " + ", ".join(inc_brands))
    if exc_brands:
        filters["exclude_brands"] = exc_brands
        chips.append("Exclude: " + ", ".join(exc_brands))

    # 9. Lower bar tolerance hint: "willing to go 15mm lower" / "more aggressive"
    lower_match = re.search(r"(\d{1,2})\s*mm\s*(?:lower|drop|more aggressive)", q)
    if lower_match:
        filters["allow_lower_bar_mm"] = min(40, int(lower_match.group(1)))
        chips.append(f"Allow up to {filters['allow_lower_bar_mm']} mm lower bars")
    elif re.search(r"\bmore aggressive\b|\blower bars?\b|\bwork toward lower\b", q):
        filters["allow_lower_bar_mm"] = 15
        chips.append("Allow up to 15 mm lower bars")

    return {
        "filters": filters,
        "chips": chips,
        "query": raw,
    }


def _match_model_in_text(text: str, models: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    """Find best matching model from a snippet of normalized text."""
    t = _norm(text)
    best_model = None
    best_score = 0

    for m in models:
        score = 0
        brand_n = _norm(m["brand"])
        model_n = _norm(m["model"])

        if re.search(rf"\b{re.escape(brand_n)}\b", t):
            score += 30

        # Check full model name or distinctive tokens (e.g. "s5", "v4rs", "tarmac sl8", "rs7")
        if model_n in t:
            score += 65
        else:
            tokens = [tok for tok in re.split(r"[\s/\-]+", model_n) if len(tok) >= 2]
            matched_tokens = 0
            for tok in tokens:
                if tok in {"sl", "cf", "rc", "pro", "disc", "advanced", "gen", "slx", "cfr", "comp"}:
                    if re.search(rf"\b{re.escape(tok)}\b", t):
                        score += 10
                else:
                    if re.search(rf"\b{re.escape(tok)}\b", t):
                        matched_tokens += 1
                        score += 35 if len(tok) >= 3 else 25
            if matched_tokens == 0 and score < 40:
                score = 0

        if score > best_score:
            best_score = score
            best_model = m

    return best_model if best_score >= 25 else None


# =============================================================================
# Paste-a-Listing Parser (FR-7)
# =============================================================================

# Distinctive aliases riders use in messy Craigslist / FB / buycycle titles
MODEL_ALIASES: Dict[str, str] = {
    "s5": "cervelo-s5",
    "r5": "cervelo-r5",
    "soloist": "cervelo-soloist",
    "caledonia": "cervelo-caledonia",
    "v4rs": "colnago-v4rs",
    "v4-rs": "colnago-v4rs",
    "v3": "colnago-v3",
    "v3rs": "colnago-v3",
    "sl8": "specialized-tarmac-sl8",
    "tarmac sl8": "specialized-tarmac-sl8",
    "sl7": "specialized-tarmac-sl7",
    "tarmac sl7": "specialized-tarmac-sl7",
    "sl6": "specialized-tarmac-sl6-rim",
    "aethos": "specialized-aethos",
    "roubaix": "specialized-roubaix-sl8",
    "madone": "trek-madone-gen8",
    "domane": "trek-domane-sl",
    "aeroad": "canyon-aeroad-cf-slx",
    "endurace": "canyon-endurace-cf-slx",
    "propel": "giant-propel-advanced",
    "tcr": "giant-tcr-advanced",
    "langma": "liv-langma-advanced",
    "dogma": "pinarello-dogma-f",
    "supersix": "cannondale-supersix-evo4",
    "sse": "cannondale-supersix-evo4",
    "teammachine": "bmc-teammachine-slr01",
    "slr01": "bmc-teammachine-slr01",
    "ostro": "factor-ostro-vam",
    "foil": "scott-foil-rc",
    "orca aero": "orbea-orca-aero",
    "oltre": "bianchi-oltre-comp",
    "rs7": "xds-xlab-rs7",
    "x-lab": "xds-xlab-rs7",
}


def parse_listing(raw_text: str, models: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Parse a pasted marketplace URL or messy listing title/description into:
      - matched model_id, brand, model
      - matched size (mapped to that model's exact sizing convention!)
      - year, price_usd, groupset, marketplace, location
      - confidence score (0..100) and whether user confirmation is recommended
    """
    text = (raw_text or "").strip()
    # Replace URL slashes & dashes with spaces for token matching while preserving original
    clean = re.sub(r"https?://[^\s/]+/", " ", text)
    clean = re.sub(r"[/_\-?&=.]+", " ", clean)
    norm_text = _norm(clean)
    norm_raw = _norm(text)

    # Detect marketplace source
    marketplace = "Pasted listing"
    if "buycycle.com" in norm_raw:
        marketplace = "buycycle"
    elif "ebay.com" in norm_raw:
        marketplace = "eBay"
    elif "facebook.com" in norm_raw or "fb marketplace" in norm_raw:
        marketplace = "Facebook Marketplace"
    elif "craigslist.org" in norm_raw:
        marketplace = "Craigslist"
    elif "pinkbike.com" in norm_raw:
        marketplace = "Pinkbike"
    elif "theproscloset.com" in norm_raw:
        marketplace = "The Pro's Closet"

    # 1. Identify model (alias check first for crisp matches like "2021 S5 51cm Ultegra Di2")
    model_by_id = {m["model_id"]: m for m in models}
    matched_model = None
    model_conf = 0

    # Check multi-word aliases before single-word
    for alias in sorted(MODEL_ALIASES.keys(), key=len, reverse=True):
        if re.search(rf"\b{re.escape(alias)}\b", norm_text):
            mid = MODEL_ALIASES[alias]
            if mid in model_by_id:
                matched_model = model_by_id[mid]
                brand_present = bool(re.search(rf"\b{re.escape(_norm(matched_model['brand']))}\b", norm_text))
                model_conf = 95 if brand_present else 82
                break

    if not matched_model:
        matched_model = _match_model_in_text(norm_text, models)
        if matched_model:
            model_conf = 78

    # Special disambiguation: "roubaix sl8" vs "tarmac sl8"
    if matched_model and matched_model["model_id"] == "specialized-tarmac-sl8" and "roubaix" in norm_text:
        matched_model = model_by_id.get("specialized-roubaix-sl8", matched_model)

    # 2. Extract Year
    year_match = re.search(r"\b(201[89]|202[0-6])\b", norm_text)
    year = int(year_match.group(1)) if year_match else (matched_model["latest_year"] if matched_model else None)
    year_explicit = bool(year_match)

    # 3. Extract Price (avoid confusing with year or size!)
    price_usd = None
    price_match = re.search(r"\$\s*(\d{1,2},?\d{3})(?:\.\d{2})?\b|\b(\d{4,5})\s*(?:usd|dollars)\b", norm_raw)
    if price_match:
        p_str = (price_match.group(1) or price_match.group(2)).replace(",", "")
        val = int(p_str)
        if 400 <= val <= 25000:
            price_usd = val

    # 4. Extract Groupset
    groupset = None
    gs_patterns = [
        ("Shimano Dura-Ace Di2", r"dura[- ]?ace\s*di2"),
        ("Shimano Dura-Ace", r"dura[- ]?ace"),
        ("Shimano Ultegra Di2", r"ultegra\s*di2"),
        ("Shimano Ultegra", r"ultegra"),
        ("Shimano 105 Di2", r"105\s*di2"),
        ("Shimano 105", r"\b105\b"),
        ("SRAM Red AXS", r"sram\s*red|\bred\s*e?tap|\bred\s*axs"),
        ("SRAM Force AXS", r"force\s*(?:e?tap|axs)?"),
        ("SRAM Rival AXS", r"rival\s*(?:e?tap|axs)?"),
        ("Campagnolo Super Record", r"super\s*record"),
    ]
    for label, pat in gs_patterns:
        if re.search(pat, norm_text):
            groupset = label
            break

    # 5. Extract Bay Area / Location hint
    location = None
    loc_patterns = [
        "San Jose", "San Francisco", "Palo Alto", "Mountain View", "Sunnyvale",
        "Cupertino", "Los Gatos", "Santa Cruz", "Oakland", "Berkeley", "Marin",
        "Bay Area", "Los Angeles", "San Diego", "Seattle", "Shipped / Nationwide",
    ]
    for loc in loc_patterns:
        if loc.lower() in norm_text:
            location = loc
            break

    # 6. Extract Size — tailored to matched model's actual size labels!
    matched_size = None
    size_conf = 0
    if matched_model:
        available_sizes = [sz["size"] for sz in matched_model["sizes"]]
        # Direct match against model's exact size tokens (e.g. "455s", "51cm", "XS", "2XS", "54")
        for sz_label in available_sizes:
            base = _norm(sz_label)
            # Extract core number or letter token (e.g. "XXS (47)" -> ["xxs", "47"])
            parts = [p for p in re.split(r"[\s()]+", base) if p]
            for part in parts:
                if part.isdigit():
                    # Match "51cm", "51 cm", "size 51", or standalone "51" (not preceded by $ or part of price/year)
                    if re.search(rf"(?:\bsize\s*{part}\b|\b{part}\s*cm\b|\b{part}s\b)", norm_text):
                        matched_size = sz_label
                        size_conf = 95
                        break
                else:
                    # Letter sizes or Colnago "455s"
                    if re.search(rf"(?:\bsize\s*{re.escape(part)}\b|\b{re.escape(part)}\b)", norm_text):
                        # Avoid matching standalone single-letter "s" or "m" unless near "size" or uppercased in raw text!
                        if len(part) == 1:
                            if re.search(rf"(?:size\s+{re.escape(part)}\b|\b{part.upper()}\b)", text):
                                matched_size = sz_label
                                size_conf = 85
                                break
                        else:
                            matched_size = sz_label
                            size_conf = 92
                            break
            if matched_size:
                break

        # Second pass: bare two-digit or three-digit road size number (e.g., "2021 S5 51 Ultegra")
        if not matched_size:
            for sz_label in available_sizes:
                num_m = re.search(r"\d{2,3}", sz_label)
                if num_m:
                    num = num_m.group(0)
                    if re.search(rf"(?<!\$)\b{num}\b(?!\s*(?:mm|usd|k|mi|miles|km|spd|speed))", norm_text):
                        matched_size = sz_label
                        size_conf = 80
                        break

        # Third pass: map generic numeric cm (e.g. "50cm") to nearest letter size if model uses XS/S/M
        if not matched_size:
            cm_m = re.search(r"\b(44|46|47|48|49|50|51|52|53|54|55|56|57|58|60)\s*cm\b", norm_text)
            if cm_m:
                cm_val = int(cm_m.group(1))
                # Approximate mapping
                if cm_val <= 46:
                    guess = "2xs"
                elif cm_val <= 49:
                    guess = "xs"
                elif cm_val <= 52:
                    guess = "s"
                elif cm_val <= 55:
                    guess = "m"
                else:
                    guess = "l"
                for sz_label in available_sizes:
                    if guess in _norm(sz_label):
                        matched_size = sz_label
                        size_conf = 62
                        break

    # Compute overall confidence
    if not matched_model:
        confidence = 15
    elif matched_size:
        confidence = int(round(0.55 * model_conf + 0.40 * size_conf + (5 if year_explicit else 0)))
    else:
        confidence = int(round(0.50 * model_conf))

    needs_confirmation = confidence < 85 or not matched_size or not matched_model

    return {
        "raw_input": raw_text,
        "marketplace": marketplace,
        "matched": matched_model is not None,
        "model_id": matched_model["model_id"] if matched_model else None,
        "brand": matched_model["brand"] if matched_model else None,
        "model": matched_model["model"] if matched_model else None,
        "available_sizes": [sz["size"] for sz in matched_model["sizes"]] if matched_model else [],
        "size": matched_size,
        "year": year,
        "year_explicit": year_explicit,
        "price_usd": price_usd,
        "groupset": groupset,
        "location": location,
        "confidence": min(99, max(5, confidence)),
        "needs_confirmation": needs_confirmation,
    }
