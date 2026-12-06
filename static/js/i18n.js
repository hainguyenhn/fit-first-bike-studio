/**
 * Bilingual UI Strings (EN / VI - FR-15) & Plain-Language Bike Fit Glossary (FR-18).
 */

export const TRANSLATIONS = {
  en: {
    appTitle: "Fit-First Bike Studio",
    navFit: "1. My Current Bike",
    navCheck: "2. Check a Target Bike",
    navAll: "Compare All {n} Frames",
    mnavFit: "My Fit",
    mnavCheck: "Check Bike",
    mnavAll: "All {n} Bikes",
    heroTitle: "Enter your current bike & measurements.",
    heroSub: "Start from your current setup, fitter X/Y coordinates, or Colnago A–E tape measurements — then test how you fit on any target bike and size.",
    modeGuide: "1. Guided Measuring Flow",
    modeCoords: "2. Fitter X / Y Coordinates",
    modeAE: "3. Point-to-Point Tape (A–E)",
    modeCustom: "+ Add Custom Frame",
    stepCounter: "Step {i} of {n}",
    btnBack: "← Back",
    btnNext: "Next Step →",
    btnCheckTarget: "Check a Target Bike →",
    xyTitle: "Direct Fitter X / Y Coordinates",
    xyIntro: "Use numbers from a pro bike fit sheet (Retül / GURU / IDMatch), or measure against a flat wall from the crank center <strong>(0, 0)</strong>.",
    xyLi1: "<strong>BB Origin (0, 0):</strong> Center of the crank bolt where the chainring mounts.",
    xyLi2: "<strong style=\"color:#137A48;\">Saddle X / Y:</strong> Center of the <strong>saddle rail clamp</strong> under the seat (X is negative behind BB; Y is vertical height above BB).",
    xyLi3: "<strong style=\"color:#D94826;\">Bar X / Y:</strong> Center of the <strong>handlebar clamp</strong> inside the stem faceplate (X forward of BB, Y above BB).",
    lblSadX: "Saddle Rail X", lblSadY: "Saddle Rail Y", lblBarX: "Bar Clamp X", lblBarY: "Bar Clamp Y",
    lblHeight: "Standing Height", lblInseam: "Barefoot Inseam", lblArmSpan: "Arm Span",
    lblCrank: "Crank Length (mm)", lblShoe: "Shoe Size (US — toe overlap)", lblShoeShort: "Shoe Size (US)",
    hintTorso: "torso", hintInseam: "standover & legs", hintArm: "arm reach & back angle", hintToe: "toe overlap",
    lblBrand: "Brand", lblModel: "Model", lblFrameSize: "Frame Size", lblSaddleH: "Saddle Height ({u})",
    lblSetback: "Saddle Nose Setback ({u})", lblStemMm: "Stem (mm)", lblAngle: "Angle (°)", lblSpacers: "Spacers ({u})", lblTireW: "Tire Width (mm)",
    reachDropNote: "Coordinates update live on the right. Continue to cranks & tires.",
    btnUpdateFit: "Update Fit & Preview",
    aeTitle: "Point-to-Point Tape Method (A–E)",
    aeIntro: "Don't know your current bike's geometry? Measure these 5 straight-line tape distances and we'll triangulate your exact X/Y coordinates.",
    aeLi1: "<strong>Measure in millimeters (mm)</strong>, not whole inches — 1 inch of rounding introduces ~25 mm of error.",
    aeLi2: "<strong>Center-to-center points:</strong> measure to the <strong>saddle rail clamp center</strong> (not saddle top), crank bolt center, bar clamp center, and front wheel axle center.",
    aeLi3: "<strong>Keep the front wheel straight</strong> and ask a friend to hold the zero end of the tape steady.",
    aeLblA: "BB → Saddle Rail", aeLblB: "Saddle Rail → Bar", aeLblC: "Bar → Front Axle", aeLblD: "BB → Front Axle", aeLblE: "Front Axle → Saddle",
    aeLblDrop: "BB Drop", aeDropHint: "usually 68–75",
    btnSolveAE: "Solve A–E Coordinates",
    aeSolved: "Solved: Saddle ({sx}, {sy}) · Bar ({bx}, {by}).",
    previewTitle: "Your Current Position Preview",
    previewSub: "Confirm your rider looks like you on your current bike",
    learnLbl: "Learn:",
    pickBrandLbl: "Pick a Brand ({b} brands · {n} models)",
    modelWord1: "model", modelWordN: "models",
    sizeStripIntro: "Every size of this model compared to your body & current bike (tap any size):",
    sizeWord: "Size", bestBadge: "Best",
    mBarChange: "Bar Change vs Yours", mRecStem: "Recommended Stem", mSpacers: "Spacers", mPosture: "Posture Shift",
    maxWord: "max", backWord: "Back", dropWord: "Drop",
    barsPosLabel: "Bars {pos}", dropAbovePos: "{d} above saddle", dropBelowPos: "{d} below saddle", dropLevelPos: "level with saddle",
    mathTitle: "How This Fit Feels & Step-by-Step Math",
    handlingTitle: "Handling & Toe Overlap", steeringLbl: "Steering:", toeLbl: "Toe Overlap:", seatpostLbl: "Seatpost:",
    geoTitle: "Geometry (Size {sz})", mfgChart: "Manufacturer Chart ↗",
    geoStack: "Stack", geoReach: "Reach", geoHtaSta: "HTA / STA", geoStandover: "Standover", geoTrail: "Trail", geoWB: "Wheelbase",
    allHeading: "All {n} Road Frames Ranked Purely by Fit",
    allSub: "Best fitting size for your body & current position across {b} brands. Tap any bike for full 3D comparison & math.",
    searchPh: "Search brand or model (e.g. AD8, RS7)...",
    allBrandsOpt: "All {b} brands",
    catAll: "All road types", catAero: "Aero Race", catAllRound: "All-Round Race", catClimbing: "Climbing", catEndurance: "Endurance",
    pillStem: "Stem", pillSpacers: "Spacers", pillBack: "Back", standoverClrLbl: "Standover clr:", inspect3d: "Inspect 3D Fit →",
    emptySearch: 'No frames match "{q}". Try clearing filters.',
    customTitle: "Add Custom Frame Geometry", customSubmit: "Validate & Add Frame", customAdded: "Added custom frame {name}!",
    toastCoords: "Fit coordinates updated!",
    step_body_title: "Your body proportions", step_body_plain: "Height, leg length (inseam), arm span, and shoe size", step_body_tip: "Standing barefoot against a wall takes 2 minutes and sizes the 3D rider to your body, checks standover clearance, and tests toe overlap.",
    step_bike_title: "Your current bike & size", step_bike_plain: "Pick your current frame (or enter custom geometry)", step_bike_tip: "Look on the seat tube just above the pedals for a small size badge (like XS, 49, or 52). Don't see your frame? Add its stack & reach via '+ Add Custom Frame'.",
    step_saddle_height_title: "How high your saddle is", step_saddle_height_plain: "Center of crank bolt to the top of the saddle (saddle height)", step_saddle_height_tip: "Measure straight along the seat tube from the exact center of the crank bolt to the TOP middle of your saddle — not to the rails.",
    step_saddle_setback_title: "How far back your saddle sits", step_saddle_setback_plain: "Level gap from saddle nose back to crank center (saddle setback)", step_saddle_setback_tip: "Tape a shoelace with a key tied to the end from the saddle nose tip, or hold your phone vertically as a level, then measure the horizontal gap to the crank bolt.",
    step_stem_spacers_title: "The stem & height rings under it", step_stem_spacers_plain: "Stem length, stem angle, and spacer stack under the stem", step_stem_spacers_tip: "Most stems have the length & angle printed right on the side (like '90 mm ±6°'). Measure the spacer rings stacked between the headset cover and bottom of the stem.",
    step_reach_drop_check_title: "Verify your reach & drop", step_reach_drop_check_plain: "Confirm coordinates update live on your bike preview", step_reach_drop_check_tip: "Check the live 3D rider on the right, then continue to crank length & tire width.",
    step_crank_bar_title: "Pedal arm length & tires", step_crank_bar_plain: "Crank length & tire width", step_crank_bar_tip: "Read the number stamped on the inside of your crank arm (e.g. 165, 170, or 172.5 mm) and your tire width sidewall label.",
    gradeLabels: {
      "Doesn't Fit": "Doesn't Fit", "Too Big": "Too Big", "Too Small": "Too Small", "Too Long": "Too Long", "Too Short": "Too Short",
      "Exact Fit": "Exact Fit", "Fits — More Aero": "Fits — More Aero", "Fits — More Upright": "Fits — More Upright",
      "Close (Big Height Shift)": "Close (Big Height Shift)", "Close (Tall Standover)": "Close (Tall Standover)", "Close": "Close",
    },
  },
  vi: {
    appTitle: "Fit-First Đo Dáng Xe",
    navFit: "1. Xe Hiện Tại",
    navCheck: "2. Kiểm Tra Xe Mới",
    navAll: "So Sánh {n} Khung",
    mnavFit: "Dáng Xe",
    mnavCheck: "Kiểm Tra Xe",
    mnavAll: "Tất Cả {n} Xe",
    heroTitle: "Nhập thông số xe hiện tại của bạn.",
    heroSub: "Bắt đầu từ thiết lập xe hiện tại, tọa độ X/Y từ bike fitter hoặc đo dây thẳng A–E — sau đó kiểm tra bạn vừa cỡ nào trên bất kỳ mẫu xe mới nào.",
    modeGuide: "1. Hướng Dẫn Đo Từng Bước",
    modeCoords: "2. Tọa Độ X / Y Từ Fitter",
    modeAE: "3. Đo Dây Thẳng (A–E)",
    modeCustom: "+ Thêm Khung Tùy Chỉnh",
    stepCounter: "Bước {i} / {n}",
    btnBack: "← Quay Lại",
    btnNext: "Bước Tiếp →",
    btnCheckTarget: "Kiểm Tra Xe Mới →",
    xyTitle: "Nhập Trực Tiếp Tọa Độ X / Y Từ Fitter",
    xyIntro: "Dùng số liệu từ phiếu đo dáng chuyên nghiệp (Retül / GURU / IDMatch), hoặc tự đo áp tường phẳng tính từ tâm trục giữa <strong>(0, 0)</strong>.",
    xyLi1: "<strong>Gốc BB (0, 0):</strong> Tâm ốc trục giữa nơi gắn giò dĩa.",
    xyLi2: "<strong style=\"color:#137A48;\">Yên X / Y:</strong> Tâm <strong>ngàm kẹp ray yên</strong> dưới yên (X âm nằm sau BB; Y là chiều cao trên BB).",
    xyLi3: "<strong style=\"color:#D94826;\">Ghi-đông X / Y:</strong> Tâm <strong>ngàm kẹp ghi-đông</strong> trong nắp pô-tăng (X phía trước BB, Y trên BB).",
    lblSadX: "Tọa độ X ray yên", lblSadY: "Tọa độ Y ray yên", lblBarX: "Tọa độ X ghi-đông", lblBarY: "Tọa độ Y ghi-đông",
    lblHeight: "Chiều cao đứng", lblInseam: "Chiều dài đáy quần", lblArmSpan: "Sải tay",
    lblCrank: "Chiều dài giò dĩa (mm)", lblShoe: "Cỡ giày (US — cạ mũi giày)", lblShoeShort: "Cỡ giày (US)",
    hintTorso: "độ dài thân", hintInseam: "độ cao gióng & chân", hintArm: "tầm với & góc lưng", hintToe: "cạ mũi giày",
    lblBrand: "Hãng xe", lblModel: "Dòng xe", lblFrameSize: "Cỡ khung", lblSaddleH: "Độ cao yên ({u})",
    lblSetback: "Độ lùi mũi yên ({u})", lblStemMm: "Pô-tăng (mm)", lblAngle: "Góc nghiêng (°)", lblSpacers: "Vòng đệm ({u})", lblTireW: "Bề rộng lốp (mm)",
    reachDropNote: "Tọa độ cập nhật trực tiếp bên phải. Tiếp tục sang giò dĩa & lốp xe.",
    btnUpdateFit: "Cập Nhật & Xem Trước",
    aeTitle: "Phương Pháp Đo Dây Thẳng (A–E)",
    aeIntro: "Không biết thông số hình học khung xe hiện tại? Đo 5 khoảng cách thẳng bằng thước dây để tính tam giác ra tọa độ X/Y chính xác.",
    aeLi1: "<strong>Đo bằng milimét (mm)</strong>, không làm tròn theo inch — làm tròn 1 inch gây sai số ~25 mm.",
    aeLi2: "<strong>Đo từ tâm đến tâm:</strong> lấy điểm giữa <strong>ngàm ray yên</strong> (không lấy mặt yên), tâm trục giữa, tâm ghi-đông và tâm trục bánh trước.",
    aeLi3: "<strong>Giữ bánh trước thẳng</strong> và nhờ một người giữ cố định đầu vạch 0 của thước dây.",
    aeLblA: "BB → Ngàm ray yên", aeLblB: "Ngàm ray yên → Ghi-đông", aeLblC: "Ghi-đông → Trục trước", aeLblD: "BB → Trục trước", aeLblE: "Trục trước → Ray yên",
    aeLblDrop: "Độ hạ BB", aeDropHint: "thường 68–75",
    btnSolveAE: "Tính Tọa Độ A–E",
    aeSolved: "Đã tính xong: Yên ({sx}, {sy}) · Ghi-đông ({bx}, {by}).",
    previewTitle: "Xem Trước Tư Thế Hiện Tại",
    previewSub: "Xác nhận dáng người lái giống tư thế trên xe hiện tại của bạn",
    learnLbl: "Tìm hiểu:",
    pickBrandLbl: "Chọn Hãng Xe ({b} hãng · {n} mẫu)",
    modelWord1: "mẫu", modelWordN: "mẫu",
    sizeStripIntro: "So sánh tất cả các cỡ khung của mẫu xe này với cơ thể & xe hiện tại của bạn (chạm vào từng cỡ):",
    sizeWord: "Cỡ", bestBadge: "Tốt nhất",
    mBarChange: "Đổi Ghi-đông So Với Xe Cũ", mRecStem: "Pô-tăng Đề Xuất", mSpacers: "Vòng Đệm", mPosture: "Thay Đổi Tư Thế",
    maxWord: "tối đa", backWord: "Lưng", dropWord: "Độ chênh",
    barsPosLabel: "Ghi-đông {pos}", dropAbovePos: "cao hơn yên {d}", dropBelowPos: "thấp hơn yên {d}", dropLevelPos: "ngang bằng yên",
    mathTitle: "Cảm Giác Lái Thực Tế & Cách Tính Chi Tiết",
    handlingTitle: "Cảm Giác Lái & Cạ Mũi Giày", steeringLbl: "Lái:", toeLbl: "Cạ mũi giày:", seatpostLbl: "Cọc yên:",
    geoTitle: "Thông Số Hình Học (Cỡ {sz})", mfgChart: "Bảng Thông Số Hãng ↗",
    geoStack: "Stack", geoReach: "Reach", geoHtaSta: "Góc cổ / yên", geoStandover: "Cao gióng", geoTrail: "Độ kéo lái", geoWB: "Cơ sở bánh",
    allHeading: "Xếp Hạng {n} Khung Xe Đua Thuần Theo Độ Vừa",
    allSub: "Cỡ khung vừa nhất cho cơ thể & tư thế của bạn trên {b} hãng. Chạm xe bất kỳ để xem 3D & công thức tính.",
    searchPh: "Tìm hãng hoặc dòng xe (vd: AD8, RS7)...",
    allBrandsOpt: "Tất cả {b} hãng",
    catAll: "Mọi dòng xe đua", catAero: "Đua Khí Động (Aero)", catAllRound: "Đua Toàn Diện", catClimbing: "Leo Dốc", catEndurance: "Đường Dài",
    pillStem: "Pô-tăng", pillSpacers: "Đệm", pillBack: "Lưng", standoverClrLbl: "Thoáng gióng:", inspect3d: "Xem 3D Chi Tiết →",
    emptySearch: 'Không tìm thấy khung nào khớp "{q}". Hãy xóa bộ lọc.',
    customTitle: "Thêm Thông Số Khung Tùy Chỉnh", customSubmit: "Kiểm Tra & Thêm Khung", customAdded: "Đã thêm khung tùy chỉnh {name}!",
    toastCoords: "Đã cập nhật tọa độ dáng xe!",
    step_body_title: "Tỉ lệ cơ thể của bạn", step_body_plain: "Chiều cao, đáy quần, sải tay và cỡ giày", step_body_tip: "Đứng chân trần áp tường mất 2 phút để dựng người lái 3D đúng tỉ lệ, kiểm tra độ cao gióng và cạ mũi giày.",
    step_bike_title: "Xe hiện tại & cỡ khung", step_bike_plain: "Chọn mẫu xe hiện tại (hoặc nhập khung tùy chỉnh)", step_bike_tip: "Xem tem cỡ khung trên ống yên ngay trên bàn đạp (vd: XS, 49, 52). Không thấy xe? Thêm qua '+ Thêm Khung Tùy Chỉnh'.",
    step_saddle_height_title: "Độ cao yên xe", step_saddle_height_plain: "Từ tâm trục giữa lên mặt trên yên", step_saddle_height_tip: "Đo thẳng dọc ống yên từ tâm ốc trục giữa lên MẶT TRÊN ở giữa yên — không đo tới ray yên.",
    step_saddle_setback_title: "Độ lùi của yên xe", step_saddle_setback_plain: "Khoảng ngang từ mũi yên tới tâm trục giữa", step_saddle_setback_tip: "Đặt xe trên nền phẳng, thả dây dọi từ mũi yên xuống rồi đo khoảng cách ngang tới tâm trục giữa.",
    step_stem_spacers_title: "Pô-tăng & vòng đệm dưới cổ lái", step_stem_spacers_plain: "Chiều dài, góc pô-tăng và tổng chiều cao vòng đệm", step_stem_spacers_tip: "Đa số pô-tăng in sẵn chiều dài và góc (vd '90 mm ±6°'). Đo tổng chiều cao các vòng đệm nằm dưới pô-tăng.",
    step_reach_drop_check_title: "Kiểm tra tầm với & độ chênh", step_reach_drop_check_plain: "Tọa độ cập nhật trực tiếp trên mô hình xe", step_reach_drop_check_tip: "Xem người lái 3D bên phải, rồi tiếp tục tới chiều dài giò dĩa và lốp xe.",
    step_crank_bar_title: "Chiều dài giò dĩa & lốp xe", step_crank_bar_plain: "Giò dĩa & bề rộng lốp", step_crank_bar_tip: "Đọc số dập mặt trong giò dĩa (vd 165, 170 hoặc 172.5 mm) và cỡ lốp in trên hông lốp.",
    gradeLabels: {
      "Doesn't Fit": "Không Vừa", "Too Big": "Quá Lớn", "Too Small": "Quá Nhỏ", "Too Long": "Quá Dài", "Too Short": "Quá Ngắn",
      "Exact Fit": "Vừa Khít", "Fits — More Aero": "Vừa — Dáng Aero Hơn", "Fits — More Upright": "Vừa — Dáng Thoải Mái Hơn",
      "Close (Big Height Shift)": "Gần Vừa (Chênh Độ Cao Lớn)", "Close (Tall Standover)": "Gần Vừa (Gióng Ngang Cao)", "Close": "Gần Vừa",
    },
  },
};

export function tr(lang, key, vars) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  let s = (dict[key] !== undefined ? dict[key] : TRANSLATIONS.en[key]) ?? key;
  if (vars) {
    for (const k of Object.keys(vars)) s = s.replaceAll(`{${k}}`, String(vars[k]));
  }
  return s;
}

export function trGrade(lang, gradeLabel) {
  const map = TRANSLATIONS[lang]?.gradeLabels;
  return (map && map[gradeLabel]) || gradeLabel;
}

export const GLOSSARY = {
  stack: {
    plain: "How tall the front of the frame is",
    plain_vi: "Độ cao đầu khung xe",
    term: "Stack",
    desc: "Vertical height from the center of the crank (bottom bracket) straight up to the top of the head tube. Taller stack = more upright, comfortable bars with fewer spacer rings.",
    desc_vi: "Khoảng cách thẳng đứng từ tâm trục giữa lên đến đỉnh ống cổ lái. Stack cao hơn giúp tư thế ngồi thoải mái, ít cần vòng đệm hơn.",
    svg: `<svg viewBox="0 0 180 110" width="180" height="110"><line x1="35" y1="88" x2="135" y2="88" stroke="#CBD5E1" stroke-dasharray="4"/><circle cx="55" cy="88" r="6" fill="#14171A"/><line x1="55" y1="88" x2="128" y2="28" stroke="#94A3B8" stroke-width="3"/><line x1="128" y1="28" x2="135" y2="48" stroke="#14171A" stroke-width="4"/><line x1="55" y1="88" x2="55" y2="28" stroke="#D94826" stroke-width="3"/><line x1="55" y1="28" x2="128" y2="28" stroke="#94A3B8" stroke-dasharray="3"/><text x="12" y="60" font-size="11" font-weight="700" fill="#D94826">Stack</text></svg>`,
  },
  reach: {
    plain: "How far forward the front of the frame is",
    plain_vi: "Độ vươn về trước của khung",
    term: "Reach",
    desc: "Horizontal distance from the crank center forward to the top of the head tube. Longer reach stretches you out more unless paired with a shorter stem.",
    desc_vi: "Khoảng cách ngang từ tâm trục giữa tới đỉnh ống cổ lái. Reach dài hơn khiến bạn rướn tay xa hơn trừ khi lắp pô-tăng ngắn hơn.",
    svg: `<svg viewBox="0 0 180 110" width="180" height="110"><circle cx="55" cy="88" r="6" fill="#14171A"/><line x1="55" y1="88" x2="128" y2="28" stroke="#94A3B8" stroke-width="3"/><line x1="55" y1="88" x2="55" y2="28" stroke="#94A3B8" stroke-dasharray="3"/><line x1="55" y1="28" x2="128" y2="28" stroke="#D94826" stroke-width="3"/><text x="76" y="21" font-size="11" font-weight="700" fill="#D94826">Reach</text></svg>`,
  },
  setback: {
    plain: "How far back the saddle sits behind the cranks",
    plain_vi: "Độ lùi yên phía sau trục giữa",
    term: "Saddle Setback",
    desc: "Horizontal distance behind the crank center to your saddle. Moving the saddle forward or back changes how your knees track over the pedals and how much weight sits on your hands.",
    desc_vi: "Khoảng cách ngang từ tâm trục giữa lùi về yên xe. Dịch yên trước/sau thay đổi vị trí đầu gối trên bàn đạp và trọng lực dồn lên tay.",
    svg: `<svg viewBox="0 0 180 110" width="180" height="110"><circle cx="110" cy="88" r="6" fill="#14171A"/><line x1="110" y1="88" x2="72" y2="28" stroke="#14171A" stroke-width="3"/><rect x="46" y="22" width="44" height="7" rx="3" fill="#14171A"/><line x1="90" y1="29" x2="90" y2="88" stroke="#D94826" stroke-dasharray="3" stroke-width="2"/><line x1="90" y1="74" x2="110" y2="74" stroke="#D94826" stroke-width="3"/><text x="58" y="66" font-size="11" font-weight="700" fill="#D94826">Setback</text></svg>`,
  },
  spacers: {
    plain: "Height rings stacked under the stem",
    plain_vi: "Vòng đệm nâng cổ lái dưới pô-tăng",
    term: "Spacers",
    desc: "Rings placed under the stem to raise your handlebars. Many aero bikes limit spacers to 15–35 mm for structural safety — so a frame that is too low cannot always be raised enough.",
    desc_vi: "Các vòng chêm dưới pô-tăng để nâng ghi-đông. Nhiều xe aero giới hạn tổng vòng đệm ở 15–35 mm để đảm bảo độ cứng an toàn.",
    svg: `<svg viewBox="0 0 180 110" width="180" height="110"><line x1="72" y1="98" x2="90" y2="30" stroke="#14171A" stroke-width="10"/><rect x="78" y="42" width="16" height="18" fill="#D94826" transform="rotate(15 86 51)"/><line x1="88" y1="34" x2="140" y2="26" stroke="#14171A" stroke-width="8" stroke-linecap="round"/><text x="104" y="64" font-size="11" font-weight="700" fill="#D94826">Spacers</text></svg>`,
  },
  trail: {
    plain: "How quick or calm the steering feels",
    plain_vi: "Độ nhạy hay đầm của tay lái",
    term: "Trail",
    desc: "The small gap between where the steering axis hits the ground and where the front tire touches. Lower trail (~55 mm) turns quicker; higher trail (~63 mm) feels calmer on fast descents.",
    desc_vi: "Khoảng cách giữa trục lái cắt mặt đất và điểm chạm lốp trước. Trail nhỏ (~55 mm) lái lanh hơn; trail lớn (~63 mm) đầm hơn khi đổ đèo.",
    svg: `<svg viewBox="0 0 180 110" width="180" height="110"><line x1="20" y1="92" x2="160" y2="92" stroke="#94A3B8" stroke-width="2"/><circle cx="105" cy="56" r="35" fill="none" stroke="#14171A" stroke-width="3"/><line x1="88" y1="15" x2="120" y2="92" stroke="#94A3B8" stroke-dasharray="3" stroke-width="2"/><line x1="105" y1="56" x2="105" y2="92" stroke="#94A3B8" stroke-dasharray="3"/><line x1="105" y1="92" x2="120" y2="92" stroke="#D94826" stroke-width="4"/><text x="102" y="106" font-size="11" font-weight="700" fill="#D94826">Trail</text></svg>`,
  },
  toe_overlap: {
    plain: "Whether your shoe tip can brush the front tire",
    plain_vi: "Khả năng mũi giày chạm lốp trước",
    term: "Toe Overlap",
    desc: "Common on small road frames (44–51 cm) during slow sharp U-turns when the crank is horizontal forward. Never an issue at riding speed; just keep the outside pedal down in tight turns.",
    desc_vi: "Thường gặp trên khung đua cỡ nhỏ (44–51 cm) khi quay đầu gấp tốc độ chậm. Không ảnh hưởng lúc đạp nhanh; chỉ cần hạ bàn đạp ngoài khi cua hẹp.",
    svg: `<svg viewBox="0 0 180 110" width="180" height="110"><circle cx="122" cy="58" r="36" fill="none" stroke="#14171A" stroke-width="3"/><circle cx="52" cy="68" r="6" fill="#14171A"/><line x1="52" y1="68" x2="88" y2="68" stroke="#14171A" stroke-width="3"/><rect x="74" y="61" width="24" height="10" rx="4" fill="#D94826"/><text x="20" y="25" font-size="11" font-weight="700" fill="#D94826">Shoe near front tire</text></svg>`,
  },
  stem: {
    plain: "The arm connecting the fork to your handlebars",
    plain_vi: "Pô-tăng nối cổ phuộc với ghi-đông",
    term: "Stem Length & Angle",
    desc: "Longer stems push the bars forward; flipping a stem upward (+6° or +7°) raises the bars ~15–20 mm. Integrated aero cockpits often lock you into one angle and limited lengths.",
    desc_vi: "Pô-tăng dài hơn đẩy ghi-đông về trước; lật ngửa pô-tăng (+6° hoặc +7°) nâng ghi-đông cao thêm ~15–20 mm.",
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
