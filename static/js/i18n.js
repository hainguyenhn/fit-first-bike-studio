/**
 * Bilingual UI Strings (EN / VI - FR-15) & Plain-Language Bike Fit Glossary (FR-18).
 */

export const TRANSLATIONS = {
  en: {
    appTitle: "Fit-First Bike Finder",
    navFit: "My Fit",
    navFind: "Find Bikes",
    navListing: "Check Listing",
    navSaved: "Saved",
    loadHai: "Load Hai's RS7 (XS) Example",
    shareFit: "Share Fit",
    unitsMm: "mm",
    unitsIn: "in",
    gradePass: "Fits",
    gradeClose: "Close",
    gradeNo: "Doesn't Fit",
    heroTitle: "Start from the fit you already love.",
    heroSub: "Measure your current bike in plain language, then search 26 road models with real aero cockpit limits and a live 3D rider.",
    searchPlaceholder: 'Try: "more aero than my RS7, used, under $4,000"',
    searchBtn: "Search",
    filtersLabel: "Filters",
    allCategories: "All types",
    catAero: "Aero",
    catAllRound: "All-Round",
    catClimbing: "Climbing",
    catEndurance: "Endurance",
    condAny: "New or Used",
    condUsed: "Used",
    condNew: "New",
    brakeAny: "Any brakes",
    brakeDisc: "Disc",
    brakeRim: "Rim",
    holdHeight: "Hold my bar height",
    allowLower: "Allow 15 mm lower bars",
    replayMorph: "Replay Fit Change",
    pedalPlay: "Pedal",
    pedalPause: "Pause",
    view3d: "3D View",
    view2d: "2D Side View",
    modeNew: "New Bike",
    modeCompare: "Overlay Both",
    modeCurrent: "Current Bike",
    listingTitle: "Check a used listing before you buy",
    listingSub: "Paste a link or messy text from buycycle, Facebook Marketplace, Craigslist, or eBay.",
    listingBtn: "Check Fit",
    savedTitle: "Saved Searches & Privacy",
    deleteData: "Delete All My Fit Data",
    confirmShopNote: "Always confirm exact steerer cut, spacer stack, and cockpit availability with a bike shop or fitter before buying.",
    notModeledNote: "Note: Fit math matches your saddle rails and handlebar clamp (plus hood estimate). Saddle tilt, bar shape, lever angle, and cleat position also affect comfort.",
  },
  vi: {
    appTitle: "Fit-First Tìm Xe Đạp",
    navFit: "Dáng Xe",
    navFind: "Tìm Xe",
    navListing: "Kiểm Tra Tin",
    navSaved: "Đã Lưu",
    loadHai: "Dùng Mẫu XDS RS7 (XS) của Hải",
    shareFit: "Chia Sẻ",
    unitsMm: "mm",
    unitsIn: "in",
    gradePass: "Vừa Khít",
    gradeClose: "Gần Vừa",
    gradeNo: "Không Vừa",
    heroTitle: "Bắt đầu từ tư thế bạn đã quen chạy.",
    heroSub: "Đo chiếc xe hiện tại từng bước dễ hiểu, rồi tìm các khung xe mới hoặc cũ có thể giữ nguyên tư thế với mô phỏng 3D.",
    searchPlaceholder: 'Thử nhập: "aero used under $4,000" hoặc "like Cervelo S5"',
    searchBtn: "Tìm Kiếm",
    filtersLabel: "Bộ Lọc",
    allCategories: "Tất cả",
    catAero: "Aero (Khí động)",
    catAllRound: "Toàn Diện",
    catClimbing: "Leo Dốc",
    catEndurance: "Đường Dài",
    condAny: "Mới hoặc Cũ",
    condUsed: "Xe Cũ",
    condNew: "Xe Mới",
    brakeAny: "Mọi loại phanh",
    brakeDisc: "Phanh đĩa",
    brakeRim: "Phanh vành",
    holdHeight: "Giữ nguyên độ cao ghi-đông",
    allowLower: "Cho phép thấp hơn 15 mm",
    replayMorph: "Xem Lại Thay Đổi",
    pedalPlay: "Đạp Thử",
    pedalPause: "Dừng",
    view3d: "Xem 3D",
    view2d: "Xem 2D Ngang",
    modeNew: "Xe Mới",
    modeCompare: "Chồng 2 Xe",
    modeCurrent: "Xe Hiện Tại",
    listingTitle: "Kiểm tra tin rao bán xe cũ trước khi mua",
    listingSub: "Dán link hoặc nội dung từ buycycle, Facebook Marketplace, Craigslist, hoặc eBay.",
    listingBtn: "Kiểm Tra Dáng",
    savedTitle: "Tìm Kiếm Đã Lưu & Quyền Riêng Tư",
    deleteData: "Xóa Toàn Bộ Dữ Liệu Dáng Xe",
    confirmShopNote: "Luôn kiểm tra lại chiều dài cổ phuộc, số vòng đệm và pô-tăng thực tế tại tiệm xe trước khi mua.",
    notModeledNote: "Lưu ý: Công cụ khớp đúng vị trí yên và tâm ghi-đông. Độ nghiêng yên, dáng ghi-đông và vị trí can giày cũng ảnh hưởng cảm giác chạy.",
  },
};

export const GLOSSARY = {
  stack: {
    plain: "How tall the front of the frame is",
    term: "Stack",
    desc: "Vertical height from the center of the crank (bottom bracket) straight up to the top of the head tube. Taller stack = more upright, comfortable bars with fewer spacer rings.",
    svg: `<svg viewBox="0 0 180 110" width="180" height="110"><line x1="35" y1="88" x2="135" y2="88" stroke="#CBD5E1" stroke-dasharray="4"/><circle cx="55" cy="88" r="6" fill="#14171A"/><line x1="55" y1="88" x2="128" y2="28" stroke="#94A3B8" stroke-width="3"/><line x1="128" y1="28" x2="135" y2="48" stroke="#14171A" stroke-width="4"/><line x1="55" y1="88" x2="55" y2="28" stroke="#D94826" stroke-width="3"/><line x1="55" y1="28" x2="128" y2="28" stroke="#94A3B8" stroke-dasharray="3"/><text x="12" y="60" font-size="11" font-weight="700" fill="#D94826">Stack</text></svg>`,
  },
  reach: {
    plain: "How far forward the front of the frame is",
    term: "Reach",
    desc: "Horizontal distance from the crank center forward to the top of the head tube. Longer reach stretches you out more unless paired with a shorter stem.",
    svg: `<svg viewBox="0 0 180 110" width="180" height="110"><circle cx="55" cy="88" r="6" fill="#14171A"/><line x1="55" y1="88" x2="128" y2="28" stroke="#94A3B8" stroke-width="3"/><line x1="55" y1="88" x2="55" y2="28" stroke="#94A3B8" stroke-dasharray="3"/><line x1="55" y1="28" x2="128" y2="28" stroke="#D94826" stroke-width="3"/><text x="76" y="21" font-size="11" font-weight="700" fill="#D94826">Reach</text></svg>`,
  },
  setback: {
    plain: "How far back the saddle sits behind the cranks",
    term: "Saddle Setback",
    desc: "Horizontal distance behind the crank center to your saddle. Moving the saddle forward or back changes how your knees track over the pedals and how much weight sits on your hands.",
    svg: `<svg viewBox="0 0 180 110" width="180" height="110"><circle cx="110" cy="88" r="6" fill="#14171A"/><line x1="110" y1="88" x2="72" y2="28" stroke="#14171A" stroke-width="3"/><rect x="46" y="22" width="44" height="7" rx="3" fill="#14171A"/><line x1="90" y1="29" x2="90" y2="88" stroke="#D94826" stroke-dasharray="3" stroke-width="2"/><line x1="90" y1="74" x2="110" y2="74" stroke="#D94826" stroke-width="3"/><text x="58" y="66" font-size="11" font-weight="700" fill="#D94826">Setback</text></svg>`,
  },
  spacers: {
    plain: "Height rings stacked under the stem",
    term: "Spacers",
    desc: "Rings placed under the stem to raise your handlebars. Many aero bikes limit spacers to 15–35 mm for structural safety — so a frame that is too low cannot always be raised enough.",
    svg: `<svg viewBox="0 0 180 110" width="180" height="110"><line x1="72" y1="98" x2="90" y2="30" stroke="#14171A" stroke-width="10"/><rect x="78" y="42" width="16" height="18" fill="#D94826" transform="rotate(15 86 51)"/><line x1="88" y1="34" x2="140" y2="26" stroke="#14171A" stroke-width="8" stroke-linecap="round"/><text x="104" y="64" font-size="11" font-weight="700" fill="#D94826">Spacers</text></svg>`,
  },
  trail: {
    plain: "How quick or calm the steering feels",
    term: "Trail",
    desc: "The small gap between where the steering axis hits the ground and where the front tire touches. Lower trail (~55 mm) turns quicker; higher trail (~63 mm) feels calmer on fast descents.",
    svg: `<svg viewBox="0 0 180 110" width="180" height="110"><line x1="20" y1="92" x2="160" y2="92" stroke="#94A3B8" stroke-width="2"/><circle cx="105" cy="56" r="35" fill="none" stroke="#14171A" stroke-width="3"/><line x1="88" y1="15" x2="120" y2="92" stroke="#94A3B8" stroke-dasharray="3" stroke-width="2"/><line x1="105" y1="56" x2="105" y2="92" stroke="#94A3B8" stroke-dasharray="3"/><line x1="105" y1="92" x2="120" y2="92" stroke="#D94826" stroke-width="4"/><text x="102" y="106" font-size="11" font-weight="700" fill="#D94826">Trail</text></svg>`,
  },
  toe_overlap: {
    plain: "Whether your shoe tip can brush the front tire",
    term: "Toe Overlap",
    desc: "Common on small road frames (44–51 cm) during slow sharp U-turns when the crank is horizontal forward. Never an issue at riding speed; just keep the outside pedal down in tight turns.",
    svg: `<svg viewBox="0 0 180 110" width="180" height="110"><circle cx="122" cy="58" r="36" fill="none" stroke="#14171A" stroke-width="3"/><circle cx="52" cy="68" r="6" fill="#14171A"/><line x1="52" y1="68" x2="88" y2="68" stroke="#14171A" stroke-width="3"/><rect x="74" y="61" width="24" height="10" rx="4" fill="#D94826"/><text x="20" y="25" font-size="11" font-weight="700" fill="#D94826">Shoe near front tire</text></svg>`,
  },
  stem: {
    plain: "The arm connecting the fork to your handlebars",
    term: "Stem Length & Angle",
    desc: "Longer stems push the bars forward; flipping a stem upward (+6° or +7°) raises the bars ~15–20 mm. Integrated aero cockpits often lock you into one angle and limited lengths.",
    svg: `<svg viewBox="0 0 180 110" width="180" height="110"><line x1="58" y1="92" x2="74" y2="38" stroke="#94A3B8" stroke-width="8"/><line x1="72" y1="44" x2="132" y2="38" stroke="#D94826" stroke-width="7" stroke-linecap="round"/><circle cx="132" cy="38" r="7" fill="#14171A"/><text x="86" y="25" font-size="11" font-weight="700" fill="#D94826">Stem</text></svg>`,
  },
};

export function formatLength(mm, unit = "mm", decimals = 0) {
  if (mm === null || mm === undefined || Number.isNaN(Number(mm))) return "—";
  const v = Number(mm);
  if (unit === "in") {
    return `${(v / 25.4).toFixed(1)} in`;
  }
  return `${v.toFixed(decimals)} mm`;
}

export function formatSignedLength(mm, unit = "mm") {
  if (mm === null || mm === undefined || Number.isNaN(Number(mm))) return "—";
  const v = Number(mm);
  const sign = v > 0 ? "+" : v < 0 ? "−" : "";
  if (unit === "in") {
    return `${sign}${(Math.abs(v) / 25.4).toFixed(2)} in`;
  }
  return `${sign}${Math.abs(v).toFixed(0)} mm`;
}

export function formatUSD(val) {
  if (!val) return "—";
  return "$" + Number(val).toLocaleString("en-US");
}
