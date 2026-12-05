/**
 * Beginner-Friendly Step-by-Step Measuring Guide (FR-16, FR-18).
 *
 * Each step renders a clean, technical-illustration SVG diagram (realistic
 * anatomical proportions, full detailed road bicycle, zoomed cockpit/drivetrain
 * callouts) with CAD dimension arrows and zero overlapping text.
 */

const ROAD_BIKE_BASE = `
  <line x1="58" y1="216" x2="466" y2="216" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round"/>
  <g stroke-linecap="round" stroke-linejoin="round" opacity="0.72">
    <!-- Rear Wheel -->
    <circle cx="150" cy="154" r="60" fill="none" stroke="#334155" stroke-width="5"/>
    <circle cx="150" cy="154" r="55" fill="none" stroke="#94A3B8" stroke-width="4"/>
    <g stroke="#CBD5E1" stroke-width="0.85">
      <line x1="150" y1="103" x2="150" y2="205"/><line x1="99" y1="154" x2="201" y2="154"/>
      <line x1="114" y1="118" x2="186" y2="190"/><line x1="186" y1="118" x2="114" y2="190"/>
      <line x1="130" y1="107" x2="170" y2="201"/><line x1="170" y1="107" x2="130" y2="201"/>
    </g>
    <circle cx="150" cy="154" r="12" fill="none" stroke="#94A3B8" stroke-width="1.3" stroke-dasharray="3 2"/>
    <circle cx="150" cy="154" r="7" fill="#E2E8F0" stroke="#64748B" stroke-width="1.3"/>
    <!-- Front Wheel -->
    <circle cx="358" cy="154" r="60" fill="none" stroke="#334155" stroke-width="5"/>
    <circle cx="358" cy="154" r="55" fill="none" stroke="#94A3B8" stroke-width="4"/>
    <g stroke="#CBD5E1" stroke-width="0.85">
      <line x1="358" y1="103" x2="358" y2="205"/><line x1="307" y1="154" x2="409" y2="154"/>
      <line x1="322" y1="118" x2="394" y2="190"/><line x1="394" y1="118" x2="322" y2="190"/>
      <line x1="338" y1="107" x2="378" y2="201"/><line x1="378" y1="107" x2="338" y2="201"/>
    </g>
    <circle cx="358" cy="154" r="12" fill="none" stroke="#94A3B8" stroke-width="1.3" stroke-dasharray="3 2"/>
    <circle cx="358" cy="154" r="4.5" fill="#475569"/>
    <!-- Chain & Carbon Road Frame -->
    <line x1="150" y1="147" x2="236" y2="154" stroke="#94A3B8" stroke-width="1.3" stroke-dasharray="2.5 1.5"/>
    <line x1="150" y1="161" x2="236" y2="182" stroke="#94A3B8" stroke-width="1.3" stroke-dasharray="2.5 1.5"/>
    <line x1="150" y1="154" x2="236" y2="168" stroke="#64748B" stroke-width="3.6"/>
    <line x1="150" y1="154" x2="213" y2="90" stroke="#64748B" stroke-width="2.5"/>
    <line x1="236" y1="168" x2="208" y2="75" stroke="#475569" stroke-width="5"/>
    <line x1="208" y1="75" x2="315" y2="59" stroke="#475569" stroke-width="4.8"/>
    <line x1="236" y1="168" x2="321" y2="81" stroke="#475569" stroke-width="6.2"/>
    <line x1="315" y1="59" x2="322" y2="83" stroke="#334155" stroke-width="6.8"/>
    <path d="M 322 82 Q 335 118 358 154" fill="none" stroke="#475569" stroke-width="4.8"/>
    <!-- Crankset & Pedal -->
    <circle cx="236" cy="168" r="14.5" fill="#F1F5F9" stroke="#475569" stroke-width="2.2"/>
    <circle cx="236" cy="168" r="9.5" fill="none" stroke="#94A3B8" stroke-width="1.3"/>
    <line x1="236" y1="168" x2="256" y2="194" stroke="#334155" stroke-width="3.6"/>
    <line x1="250" y1="195" x2="263" y2="195" stroke="#1E293B" stroke-width="3"/>
    <!-- Seatpost, Rails & Saddle (Saddle top at y=36, nose at x=228) -->
    <line x1="208" y1="75" x2="199" y2="46" stroke="#64748B" stroke-width="3.8"/>
    <path d="M 181 46 L 216 46 L 220 41 M 181 46 L 177 41" fill="none" stroke="#475569" stroke-width="1.8"/>
    <path d="M 169 36 Q 186 40 203 38 L 228 39 Q 232 40 228 42 L 201 42 Q 181 43 168 39 Z" fill="#1E293B"/>
    <!-- Spacers, Stem, Drop Handlebar & Brake Hood (Bar clamp at 335,44) -->
    <line x1="315" y1="59" x2="311" y2="47" stroke="#64748B" stroke-width="4.5"/>
    <line x1="311" y1="47" x2="335" y2="44" stroke="#334155" stroke-width="4.5"/>
    <path d="M 335 44 L 356 44 C 369 44 370 67 354 72 L 338 72" fill="none" stroke="#1E293B" stroke-width="3.8"/>
    <path d="M 351 44 L 358 31 L 365 33 L 362 46 Z" fill="#1E293B"/>
    <path d="M 362 45 Q 366 54 363 63" fill="none" stroke="#475569" stroke-width="2"/>
  </g>
`;

export const GUIDE_STEPS = [
  {
    id: "body",
    title: "Your body proportions",
    plainLabel: "Height, leg length (inseam), arm span, and shoe size",
    srText: "Stand barefoot against a wall to measure height, pull a hardcover book snugly up between your legs for inseam, and spread your arms fingertip to fingertip for arm span.",
    tip: "Standing barefoot against a wall takes 2 minutes and sizes the 3D rider to your body, checks standover clearance, and tests toe overlap.",
    svg: `
      <svg class="guide-anim-svg" viewBox="0 0 540 236" style="width:100%; max-width:540px; height:auto;" role="img" aria-label="Technical diagram showing barefoot wall height, hardcover book inseam measurement, and fingertip-to-fingertip arm span">
        <defs>
          <marker id="g1-r" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#D94826"/></marker>
          <marker id="g1-g" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#137A48"/></marker>
          <marker id="g1-b" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#2563EB"/></marker>
        </defs>
        <!-- Floor line & subtle divider -->
        <line x1="18" y1="210" x2="522" y2="210" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/>
        <line x1="252" y1="22" x2="252" y2="210" stroke="#E2E8F0" stroke-width="1.5" stroke-dasharray="4 4"/>

        <!-- === LEFT PANEL: WALL HEIGHT + BOOK INSEAM === -->
        <!-- Hatched Wall -->
        <rect x="74" y="24" width="12" height="186" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.2"/>
        <g stroke="#CBD5E1" stroke-width="1">
          <line x1="74" y1="36" x2="86" y2="26"/><line x1="74" y1="54" x2="86" y2="44"/><line x1="74" y1="72" x2="86" y2="62"/>
          <line x1="74" y1="90" x2="86" y2="80"/><line x1="74" y1="108" x2="86" y2="98"/><line x1="74" y1="126" x2="86" y2="116"/>
          <line x1="74" y1="144" x2="86" y2="134"/><line x1="74" y1="162" x2="86" y2="152"/><line x1="74" y1="180" x2="86" y2="170"/><line x1="74" y1="198" x2="86" y2="188"/>
        </g>
        <text x="80" y="18" text-anchor="middle" font-size="9.5" font-weight="700" fill="#64748B">WALL</text>

        <!-- Anatomical Side-Profile Person Standing Barefoot Against Wall -->
        <g fill="#334155">
          <!-- Head + Neck -->
          <ellipse cx="109" cy="48" rx="11.5" ry="13.5"/>
          <rect x="103" y="59" width="9" height="8" rx="3"/>
          <!-- Contoured Torso & Hips -->
          <path d="M 94 69 Q 108 65 119 72 L 122 108 Q 122 122 114 128 L 96 128 Q 91 118 92 98 Z"/>
          <!-- Upper & Lower Leg -->
          <path d="M 96 125 L 116 125 L 113 166 L 100 166 Z"/>
          <path d="M 100 164 L 112 164 L 109 204 L 98 204 Z"/>
          <!-- Barefoot -->
          <path d="M 95 202 L 119 204 Q 123 206 121 209 L 95 209 Z"/>
          <!-- Relaxed Arm at Side -->
          <path d="M 102 74 Q 110 74 111 86 L 112 119 Q 112 125 106 125 Q 101 125 101 118 L 100 84 Z" fill="#475569"/>
        </g>

        <!-- Flat Ruler on Head + Height Dimension -->
        <line x1="60" y1="34" x2="128" y2="34" stroke="#D94826" stroke-width="1.5" stroke-dasharray="3 3"/>
        <rect x="86" y="30" width="38" height="4.5" rx="1.5" fill="#D94826"/>
        <line x1="42" y1="37" x2="42" y2="207" stroke="#D94826" stroke-width="2.2" marker-start="url(#g1-r)" marker-end="url(#g1-r)"/>
        <rect x="8" y="108" width="60" height="20" rx="10" fill="#FFF7ED" stroke="#D94826" stroke-width="1.2"/>
        <text x="38" y="121.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#D94826">Height</text>

        <!-- Hardcover Book Snug Against Wall + Inseam Dimension -->
        <rect x="86" y="125" width="46" height="10" rx="2" fill="#137A48" stroke="#FFFFFF" stroke-width="1.2"/>
        <line x1="132" y1="125" x2="188" y2="125" stroke="#137A48" stroke-width="1.3" stroke-dasharray="3 3"/>
        <line x1="176" y1="128" x2="176" y2="207" stroke="#137A48" stroke-width="2.2" marker-start="url(#g1-g)" marker-end="url(#g1-g)"/>
        <rect x="136" y="156" width="80" height="20" rx="10" fill="#ECFDF5" stroke="#137A48" stroke-width="1.2"/>
        <text x="176" y="169.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#137A48">Inseam</text>
        <text x="137" y="120" font-size="9.5" font-weight="700" fill="#137A48">Hardcover book</text>

        <!-- === RIGHT PANEL: ARM SPAN (FRONT VIEW) === -->
        <!-- Anatomical Front-Facing Person with Outstretched Arms -->
        <g fill="#334155">
          <!-- Head & Neck -->
          <ellipse cx="390" cy="48" rx="11.5" ry="13.5"/>
          <rect x="385" y="60" width="10" height="8" rx="3"/>
          <!-- Shoulders & Outstretched Arms -->
          <path d="M 294 74 Q 290 74 290 78 Q 290 82 295 82 L 368 83 L 368 73 Z"/>
          <path d="M 486 74 Q 490 74 490 78 Q 490 82 485 82 L 412 83 L 412 73 Z"/>
          <!-- Fingertip hands -->
          <ellipse cx="288" cy="78" rx="6" ry="3.8"/>
          <ellipse cx="492" cy="78" rx="6" ry="3.8"/>
          <!-- Torso -->
          <path d="M 368 71 Q 390 67 412 71 L 407 126 L 373 126 Z"/>
          <!-- Left & Right Legs + Bare Feet -->
          <path d="M 373 124 L 388 124 L 384 204 L 374 204 Z"/>
          <path d="M 392 124 L 407 124 L 406 204 L 396 204 Z"/>
          <ellipse cx="377" cy="207" rx="8" ry="3.2"/>
          <ellipse cx="403" cy="207" rx="8" ry="3.2"/>
        </g>

        <!-- Arm Span Dimension Arrow (Fingertip to Fingertip) -->
        <line x1="282" y1="78" x2="282" y2="108" stroke="#2563EB" stroke-width="1.2" stroke-dasharray="3 3"/>
        <line x1="498" y1="78" x2="498" y2="108" stroke="#2563EB" stroke-width="1.2" stroke-dasharray="3 3"/>
        <line x1="285" y1="102" x2="495" y2="102" stroke="#2563EB" stroke-width="2.2" marker-start="url(#g1-b)" marker-end="url(#g1-b)"/>
        <rect x="314" y="109" width="152" height="20" rx="10" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.2"/>
        <text x="390" y="122.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#2563EB">Arm Span (tip to tip)</text>
      </svg>
    `,
  },
  {
    id: "bike",
    title: "Your current bike & size",
    plainLabel: "Pick your current frame (or enter custom geometry)",
    srText: "Look for the size sticker near the bottom of the seat tube or under the top tube, or check your purchase receipt.",
    tip: "Look on the seat tube just above the pedals for a small size badge (like XS, 49, or 52). Don't see your frame? Add its stack & reach via '+ Add Custom Frame'.",
    svg: `
      <svg class="guide-anim-svg" viewBox="0 0 540 236" style="width:100%; max-width:540px; height:auto;" role="img" aria-label="Technical road bicycle diagram highlighting the frame size sticker on the seat tube">
        ${ROAD_BIKE_BASE}
        <!-- Highlight Ring & Sticker on Seat Tube -->
        <circle cx="222" cy="121" r="20" fill="none" stroke="#D94826" stroke-width="2.2" stroke-dasharray="4 3" class="anim-ring"/>
        <rect x="211" y="111" width="22" height="20" rx="4" fill="#D94826" stroke="#FFFFFF" stroke-width="2"/>
        <text x="222" y="125" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF">XS</text>
        <!-- Clean Callout Leader & Pill -->
        <line x1="240" y1="115" x2="424" y2="115" stroke="#D94826" stroke-width="1.4" stroke-dasharray="3 2"/>
        <rect x="392" y="104" width="136" height="22" rx="11" fill="#FFF7ED" stroke="#D94826" stroke-width="1.3"/>
        <text x="460" y="118.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#D94826">Size sticker here</text>
        <!-- Secondary tip badge -->
        <rect x="160" y="10" width="218" height="20" rx="10" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.1"/>
        <text x="269" y="23.5" text-anchor="middle" font-size="10" font-weight="700" fill="#475569">Check seat tube, underside of top tube, or receipt</text>
      </svg>
    `,
  },
  {
    id: "saddle_height",
    title: "How high your saddle is",
    plainLabel: "Center of crank bolt to the top of the saddle (saddle height)",
    srText: "Hook the tape measure at the center of the crank bolt and run it straight up along the seat tube to the top surface of the saddle.",
    tip: "Measure straight along the seat tube from the exact center of the crank bolt to the TOP middle of your saddle — not to the rails.",
    svg: `
      <svg class="guide-anim-svg" viewBox="0 0 540 236" style="width:100%; max-width:540px; height:auto;" role="img" aria-label="Technical road bicycle diagram showing saddle height measured along the seat tube from crank bolt center to the top of the saddle">
        <defs>
          <marker id="g3-r" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#D94826"/></marker>
        </defs>
        ${ROAD_BIKE_BASE}
        <!-- Witness ticks perpendicular to seat tube -->
        <line x1="196" y1="38" x2="225" y2="29" stroke="#D94826" stroke-width="1.3" stroke-dasharray="3 2"/>
        <line x1="236" y1="168" x2="265" y2="159" stroke="#D94826" stroke-width="1.3" stroke-dasharray="3 2"/>
        <!-- Parallel Saddle Height Dimension Line -->
        <line x1="219" y1="33" x2="258" y2="160" stroke="#D94826" stroke-width="2.6" marker-start="url(#g3-r)" marker-end="url(#g3-r)"/>
        <!-- Target Pins: Crank Center & Top of Saddle -->
        <circle cx="196" cy="38" r="5.5" fill="#D94826" stroke="#FFFFFF" stroke-width="2"/>
        <circle cx="236" cy="168" r="5.5" fill="#14171A" stroke="#FFFFFF" stroke-width="2"/>
        <!-- Callout Pills -->
        <line x1="191" y1="34" x2="156" y2="20" stroke="#D94826" stroke-width="1.2"/>
        <rect x="44" y="8" width="128" height="20" rx="10" fill="#FFF7ED" stroke="#D94826" stroke-width="1.2"/>
        <text x="108" y="21.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#D94826">Top center of saddle</text>

        <rect x="246" y="86" width="136" height="22" rx="11" fill="#D94826"/>
        <text x="314" y="100.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FFFFFF">Saddle Height (mm)</text>

        <line x1="236" y1="174" x2="236" y2="213" stroke="#14171A" stroke-width="1.3"/>
        <rect x="172" y="213" width="128" height="20" rx="10" fill="#14171A"/>
        <text x="236" y="226.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FFFFFF">Crank Bolt Center</text>
      </svg>
    `,
  },
  {
    id: "saddle_setback",
    title: "How far back your saddle sits",
    plainLabel: "Level gap from saddle nose back to crank center (saddle setback)",
    srText: "Place your bike on level ground. Hang a weighted string from the tip of the saddle nose and measure horizontally back to the crank center.",
    tip: "Tape a shoelace with a key tied to the end from the saddle nose tip, or hold your phone vertically as a level, then measure the horizontal gap to the crank bolt.",
    svg: `
      <svg class="guide-anim-svg" viewBox="0 0 540 236" style="width:100%; max-width:540px; height:auto;" role="img" aria-label="Technical road bicycle diagram showing a weighted plumb line dropped from the saddle nose to measure horizontal setback to the crank center">
        <defs>
          <marker id="g4-g" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#137A48"/></marker>
        </defs>
        ${ROAD_BIKE_BASE}
        <!-- Vertical Plumb Line from Saddle Nose Tip (228, 40) -> Shift visual saddle slightly left for clear setback gap? Actually 228 vs 236 is 8px; let's drop from 220 with crisp magnified callout! -->
        <!-- Let's draw a crisp plumb line from saddle nose (222, 41) down to plumb bob at y=202 -->
        <line x1="222" y1="41" x2="222" y2="198" stroke="#D94826" stroke-width="2.2" stroke-dasharray="5 3"/>
        <!-- Teardrop Plumb Bob -->
        <path d="M 222 195 L 227 203 A 5.5 5.5 0 1 1 217 203 Z" fill="#D94826" stroke="#FFFFFF" stroke-width="1.2"/>
        <!-- Vertical BB reference line -->
        <line x1="236" y1="145" x2="236" y2="205" stroke="#14171A" stroke-width="1.4" stroke-dasharray="3 2"/>
        <!-- Horizontal Setback Arrow -->
        <line x1="222" y1="168" x2="236" y2="168" stroke="#137A48" stroke-width="3.5"/>
        <!-- Target Pins -->
        <circle cx="222" cy="40" r="5.5" fill="#D94826" stroke="#FFFFFF" stroke-width="2"/>
        <circle cx="236" cy="168" r="5.5" fill="#14171A" stroke="#FFFFFF" stroke-width="2"/>
        <!-- Callout Pills -->
        <line x1="222" y1="34" x2="222" y2="24" stroke="#D94826" stroke-width="1.3"/>
        <rect x="128" y="6" width="188" height="20" rx="10" fill="#FFF7ED" stroke="#D94826" stroke-width="1.2"/>
        <text x="222" y="19.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#D94826">Drop weighted string from nose</text>

        <line x1="242" y1="168" x2="378" y2="168" stroke="#137A48" stroke-width="1.4" stroke-dasharray="3 2"/>
        <rect x="378" y="156" width="150" height="24" rx="12" fill="#ECFDF5" stroke="#137A48" stroke-width="1.3"/>
        <text x="453" y="171.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#137A48">Setback (20–75 mm)</text>
      </svg>
    `,
  },
  {
    id: "stem_spacers",
    title: "The stem & height rings under it",
    plainLabel: "Stem length, stem angle, and spacer stack under the stem",
    srText: "Read the stem length in millimeters printed on the side of the stem, note if it angles down or up, and measure the total height of spacer rings below it.",
    tip: "Most stems have the length & angle printed right on the side (like '90 mm ±6°'). Measure the spacer rings stacked between the headset cover and bottom of the stem.",
    svg: `
      <svg class="guide-anim-svg" viewBox="0 0 540 236" style="width:100%; max-width:540px; height:auto;" role="img" aria-label="Zoomed technical cutaway of a road bike cockpit showing head tube, stacked steerer spacers, stem length, stem angle, and drop handlebar">
        <defs>
          <marker id="g5-g" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#137A48"/></marker>
          <marker id="g5-r" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#D94826"/></marker>
        </defs>
        <!-- Zoomed Front-End Carbon Frame Junction (Top Tube + Down Tube + Head Tube + Fork Crown) -->
        <g stroke-linecap="round" stroke-linejoin="round">
          <!-- Top Tube & Down Tube coming in from left -->
          <path d="M 38 148 L 176 132 L 172 154 L 38 168 Z" fill="#64748B"/>
          <path d="M 64 228 L 166 164 L 180 186 L 106 232 Z" fill="#475569"/>
          <!-- Head Tube (72.5 deg angle) -->
          <path d="M 164 128 L 198 120 L 218 202 L 184 210 Z" fill="#334155"/>
          <!-- Fork Blade extending below -->
          <path d="M 188 209 L 214 203 L 226 234 L 200 234 Z" fill="#475569"/>
          <!-- Headset Top Cover (conical) -->
          <path d="M 164 128 L 198 120 L 192 108 L 162 115 Z" fill="#1E293B"/>

          <!-- 3 Individually Highlighted Spacer Rings (total spacer stack!) -->
          <g transform="rotate(-14 176 92)">
            <rect x="160" y="96" width="31" height="9" rx="2.5" fill="#D94826" stroke="#FFFFFF" stroke-width="1.2"/>
            <rect x="160" y="85" width="31" height="9" rx="2.5" fill="#EA580C" stroke="#FFFFFF" stroke-width="1.2"/>
            <rect x="160" y="74" width="31" height="9" rx="2.5" fill="#D94826" stroke="#FFFFFF" stroke-width="1.2"/>
          </g>

          <!-- Top Cap & Stem Steerer Clamp -->
          <g transform="rotate(-14 170 60)">
            <rect x="155" y="47" width="32" height="24" rx="4" fill="#1E293B"/>
            <rect x="157" y="42" width="28" height="5" rx="2" fill="#64748B"/>
            <!-- Rear steerer pinch bolts -->
            <circle cx="161" cy="54" r="2" fill="#CBD5E1"/>
            <circle cx="161" cy="64" r="2" fill="#CBD5E1"/>
          </g>

          <!-- Sculpted Road Stem Body from Steerer (170, 58) to Bar Clamp (318, 52) -->
          <path d="M 176 47 L 314 42 L 314 64 L 178 69 Z" fill="#1E293B"/>
          <text x="246" y="59" text-anchor="middle" font-size="11" font-weight="700" fill="#94A3B8" font-family="monospace">90 mm ±6°</text>

          <!-- Handlebar Clamp Faceplate + Drop Bar Curve + Brake Hood -->
          <circle cx="318" cy="53" r="15" fill="#334155" stroke="#1E293B" stroke-width="3"/>
          <circle cx="318" cy="53" r="6" fill="#0F172A"/>
          <!-- Drop bar side sweep behind clamp -->
          <path d="M 332 53 L 372 55 C 402 57 404 114 366 122 L 330 122" fill="none" stroke="#1E293B" stroke-width="11"/>
          <!-- Ergonomic Brake Hood + Brake Lever -->
          <path d="M 364 53 L 382 22 L 398 27 L 390 60 Z" fill="#1E293B"/>
          <path d="M 390 58 Q 399 80 392 104" fill="none" stroke="#475569" stroke-width="4.5"/>
        </g>

        <!-- === CAD DIMENSION ANNOTATIONS === -->
        <!-- Stem Length (Steerer center 170 to Bar clamp 318) -->
        <line x1="170" y1="22" x2="170" y2="55" stroke="#137A48" stroke-width="1.2" stroke-dasharray="3 2"/>
        <line x1="318" y1="22" x2="318" y2="53" stroke="#137A48" stroke-width="1.2" stroke-dasharray="3 2"/>
        <line x1="173" y1="26" x2="315" y2="26" stroke="#137A48" stroke-width="2.2" marker-start="url(#g5-g)" marker-end="url(#g5-g)"/>
        <rect x="184" y="4" width="122" height="20" rx="10" fill="#ECFDF5" stroke="#137A48" stroke-width="1.2"/>
        <text x="245" y="17.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#137A48">Stem Length (mm)</text>

        <!-- Spacer Stack Bracket -->
        <line x1="194" y1="73" x2="218" y2="67" stroke="#D94826" stroke-width="1.2" stroke-dasharray="3 2"/>
        <line x1="201" y1="103" x2="225" y2="97" stroke="#D94826" stroke-width="1.2" stroke-dasharray="3 2"/>
        <line x1="215" y1="70" x2="221" y2="96" stroke="#D94826" stroke-width="2.4" marker-start="url(#g5-r)" marker-end="url(#g5-r)"/>
        <line x1="224" y1="84" x2="246" y2="84" stroke="#D94826" stroke-width="1.2"/>
        <rect x="244" y="74" width="118" height="22" rx="11" fill="#FFF7ED" stroke="#D94826" stroke-width="1.2"/>
        <text x="303" y="88.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#D94826">Spacers (e.g. 30 mm)</text>

        <!-- Helpful Note Pill -->
        <rect x="244" y="156" width="268" height="24" rx="12" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.1"/>
        <text x="378" y="171.5" text-anchor="middle" font-size="10" font-weight="700" fill="#475569">Negative (−6°) angles down · Positive (+6°) angles up</text>
      </svg>
    `,
  },
  {
    id: "reach_drop_check",
    title: "Cross-check your bar reach & height",
    plainLabel: "Optional tape check: saddle nose to handlebar center & height difference",
    srText: "Run a tape measure from the saddle nose to the center of the handlebar clamp, and compare floor-to-bar height with floor-to-saddle height.",
    tip: "Optional sanity check! Your Saddle (X, Y) and Bar (X, Y) coordinates update automatically in the 3D preview on the right.",
    svg: `
      <svg class="guide-anim-svg" viewBox="0 0 540 236" style="width:100%; max-width:540px; height:auto;" role="img" aria-label="Technical road bicycle diagram showing saddle nose to bar clamp distance and saddle-to-bar vertical drop">
        <defs>
          <marker id="g6-r" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#D94826"/></marker>
          <marker id="g6-g" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#137A48"/></marker>
        </defs>
        ${ROAD_BIKE_BASE}
        <!-- Level line from saddle top (y=37) across to right -->
        <line x1="202" y1="37" x2="432" y2="37" stroke="#137A48" stroke-width="1.3" stroke-dasharray="4 3"/>
        <line x1="335" y1="44" x2="432" y2="44" stroke="#137A48" stroke-width="1.3" stroke-dasharray="4 3"/>
        <!-- Nose (228, 39) -> Bar Clamp (335, 44) -->
        <line x1="231" y1="39" x2="332" y2="44" stroke="#D94826" stroke-width="2.8" marker-start="url(#g6-r)" marker-end="url(#g6-r)"/>
        <!-- Target Pins -->
        <circle cx="228" cy="39" r="5" fill="#D94826" stroke="#FFFFFF" stroke-width="2"/>
        <circle cx="335" cy="44" r="5" fill="#D94826" stroke="#FFFFFF" stroke-width="2"/>
        <!-- Callout Pills -->
        <rect x="204" y="6" width="154" height="20" rx="10" fill="#FFF7ED" stroke="#D94826" stroke-width="1.2"/>
        <text x="281" y="19.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#D94826">Nose → Bar Clamp</text>

        <line x1="422" y1="37" x2="422" y2="44" stroke="#137A48" stroke-width="3"/>
        <rect x="432" y="29" width="98" height="22" rx="11" fill="#ECFDF5" stroke="#137A48" stroke-width="1.2"/>
        <text x="481" y="43.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#137A48">Bar Drop</text>
      </svg>
    `,
  },
  {
    id: "cranks_bars",
    title: "Pedal arm length & tires",
    plainLabel: "Crank length (printed inside crank arm) & tire width",
    srText: "Look on the back of your crank arm near the pedal threads for a number like 165, 170, or 172.5, and check the tire sidewall for width like 28c.",
    tip: "Peek behind the crank arm near the pedal thread for a stamped number (165, 170, or 172.5 mm), and check your tire sidewall (e.g. 700×28c) for accurate toe-overlap and standover.",
    svg: `
      <svg class="guide-anim-svg" viewBox="0 0 540 236" style="width:100%; max-width:540px; height:auto;" role="img" aria-label="Technical close-up showing road bike crank arm length measurement from bottom bracket spindle to pedal axle, plus 700c tire width cross-section">
        <defs>
          <marker id="g7-r" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#D94826"/></marker>
          <marker id="g7-b" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="#2563EB"/></marker>
        </defs>
        <!-- Divider -->
        <line x1="342" y1="20" x2="342" y2="216" stroke="#E2E8F0" stroke-width="1.5" stroke-dasharray="4 4"/>

        <!-- === LEFT: HOLLOWTECH ROAD CRANKSET & CRANK ARM === -->
        <!-- Outer Chainring with teeth suggestion -->
        <circle cx="102" cy="126" r="56" fill="#F1F5F9" stroke="#334155" stroke-width="4" stroke-dasharray="6 3"/>
        <circle cx="102" cy="126" r="48" fill="none" stroke="#64748B" stroke-width="2"/>
        <!-- 4-arm spider -->
        <path d="M 102 126 L 64 90 M 102 126 L 140 90 M 102 126 L 140 162 M 102 126 L 64 162" stroke="#475569" stroke-width="9" stroke-linecap="round"/>
        <!-- Sculpted Crank Arm (BB spindle 102,126 to Pedal axle 272,126) -->
        <path d="M 102 106 L 272 112 A 14 14 0 0 1 272 140 L 102 146 A 20 20 0 0 1 102 106 Z" fill="#1E293B"/>
        <circle cx="102" cy="126" r="11" fill="#F8FAFC" stroke="#475569" stroke-width="3"/>
        <circle cx="272" cy="126" r="8" fill="#F8FAFC" stroke="#D94826" stroke-width="3"/>
        <text x="192" y="130" text-anchor="middle" font-size="12" font-weight="800" fill="#CBD5E1" font-family="monospace">165 mm</text>

        <!-- Crank Length Dimension Arrow -->
        <line x1="102" y1="44" x2="102" y2="112" stroke="#D94826" stroke-width="1.2" stroke-dasharray="3 2"/>
        <line x1="272" y1="44" x2="272" y2="112" stroke="#D94826" stroke-width="1.2" stroke-dasharray="3 2"/>
        <line x1="106" y1="50" x2="268" y2="50" stroke="#D94826" stroke-width="2.4" marker-start="url(#g7-r)" marker-end="url(#g7-r)"/>
        <rect x="116" y="18" width="142" height="22" rx="11" fill="#FFF7ED" stroke="#D94826" stroke-width="1.2"/>
        <text x="187" y="32.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#D94826">Crank Length (mm)</text>
        <text x="187" y="204" text-anchor="middle" font-size="10" font-weight="700" fill="#64748B">Stamped on inside of crank arm near pedal</text>

        <!-- === RIGHT: 700C CARBON RIM & TIRE WIDTH CROSS-SECTION === -->
        <!-- Carbon Aero Rim V-Profile -->
        <path d="M 412 136 L 424 196 Q 442 208 460 196 L 472 136 Z" fill="#475569"/>
        <path d="M 424 142 L 431 188 Q 442 195 453 188 L 460 142 Z" fill="#64748B"/>
        <!-- Inflated Road Tire Profile -->
        <path d="M 412 138 C 398 112 408 72 442 72 C 476 72 486 112 472 138" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
        <path d="M 420 132 C 412 112 418 84 442 84 C 466 84 472 112 464 132 Z" fill="#F8FAFC"/>
        <!-- Width Dimension Arrow -->
        <line x1="404" y1="44" x2="404" y2="108" stroke="#2563EB" stroke-width="1.2" stroke-dasharray="3 2"/>
        <line x1="480" y1="44" x2="480" y2="108" stroke="#2563EB" stroke-width="1.2" stroke-dasharray="3 2"/>
        <line x1="408" y1="50" x2="476" y2="50" stroke="#2563EB" stroke-width="2.4" marker-start="url(#g7-b)" marker-end="url(#g7-b)"/>
        <rect x="380" y="18" width="124" height="22" rx="11" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.2"/>
        <text x="442" y="32.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#2563EB">Tire Width (28c)</text>
        <text x="442" y="218" text-anchor="middle" font-size="10" font-weight="700" fill="#64748B">Printed on tire sidewall</text>
      </svg>
    `,
  },
];
