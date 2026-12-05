/**
 * Beginner-Friendly Step-by-Step Measuring Guide (FR-16, FR-18).
 *
 * One measurement per screen, each with a looping animated SVG guide,
 * plain-language labels first (bike term in parentheses), live range/sanity checks,
 * and text description for screen readers.
 */

export const GUIDE_STEPS = [
  {
    id: "body",
    title: "Your body proportions",
    plainLabel: "Height, leg length (inseam), arm span, and shoe size",
    srText: "Stand barefoot against a wall to measure height, pull a hardcover book snugly up between your legs for inseam, and spread your arms fingertip to fingertip for arm span.",
    tip: "Standing barefoot against a wall takes 2 minutes and sizes the 3D rider figure to your exact body + checks toe overlap.",
    svg: `
      <svg class="guide-anim-svg" viewBox="0 0 360 190" role="img" aria-label="Animation showing height, inseam with book, and arm span against a wall">
        <rect x="0" y="168" width="360" height="4" fill="#CBD5E1"/>
        <!-- Wall height & book inseam figure -->
        <line x1="52" y1="22" x2="52" y2="168" stroke="#94A3B8" stroke-width="3"/>
        <circle cx="88" cy="44" r="14" fill="#181C21"/>
        <line x1="88" y1="58" x2="88" y2="108" stroke="#181C21" stroke-width="14" stroke-linecap="round"/>
        <line x1="83" y1="108" x2="79" y2="164" stroke="#181C21" stroke-width="9" stroke-linecap="round"/>
        <line x1="93" y1="108" x2="97" y2="164" stroke="#181C21" stroke-width="9" stroke-linecap="round"/>
        <!-- Animated height line -->
        <line x1="48" y1="30" x2="112" y2="30" stroke="#D94826" stroke-width="2.5" stroke-dasharray="4 3"/>
        <line x1="36" y1="30" x2="36" y2="168" stroke="#D94826" stroke-width="2.5" class="anim-pulse-stroke"/>
        <text x="12" y="102" font-size="10" font-weight="700" fill="#D94826" transform="rotate(-90 12 102)">Height</text>
        <!-- Animated book between legs -->
        <rect x="52" y="104" width="34" height="10" rx="2" fill="#D94826" class="anim-bob"/>
        <line x1="115" y1="109" x2="115" y2="168" stroke="#137A48" stroke-width="2.5"/>
        <text x="122" y="142" font-size="10" font-weight="700" fill="#137A48">Inseam</text>

        <!-- Arm span figure -->
        <circle cx="255" cy="44" r="14" fill="#181C21"/>
        <line x1="255" y1="58" x2="255" y2="108" stroke="#181C21" stroke-width="14" stroke-linecap="round"/>
        <line x1="192" y1="70" x2="318" y2="70" stroke="#181C21" stroke-width="8" stroke-linecap="round"/>
        <line x1="250" y1="108" x2="246" y2="164" stroke="#181C21" stroke-width="9" stroke-linecap="round"/>
        <line x1="260" y1="108" x2="264" y2="164" stroke="#181C21" stroke-width="9" stroke-linecap="round"/>
        <line x1="190" y1="88" x2="320" y2="88" stroke="#D94826" stroke-width="2.5" class="anim-dash"/>
        <text x="228" y="104" font-size="10" font-weight="700" fill="#D94826">Arm Span</text>
      </svg>
    `,
  },
  {
    id: "bike",
    title: "Your current bike & size",
    plainLabel: "Pick your current frame (or enter custom geometry)",
    srText: "Look for the size sticker near the bottom of the seat tube or under the top tube, or check your purchase receipt.",
    tip: "Look on the seat tube just above the pedals for a small sticker (like XS, 49, or 52). Don't see your bike? Add its stack & reach below.",
    svg: `
      <svg class="guide-anim-svg" viewBox="0 0 360 190" role="img" aria-label="Bike frame highlighting size sticker location on seat tube">
        <circle cx="96" cy="136" r="42" fill="none" stroke="#94A3B8" stroke-width="5"/>
        <circle cx="264" cy="136" r="42" fill="none" stroke="#94A3B8" stroke-width="5"/>
        <path d="M 96 136 L 166 136 L 236 62 L 146 62 Z" fill="none" stroke="#181C21" stroke-width="6" stroke-linejoin="round"/>
        <line x1="236" y1="62" x2="264" y2="136" stroke="#181C21" stroke-width="5"/>
        <line x1="146" y1="62" x2="136" y2="34" stroke="#181C21" stroke-width="5"/>
        <rect x="118" y="29" width="38" height="7" rx="3" fill="#181C21"/>
        <!-- Highlight pulse around seat tube sticker -->
        <circle cx="155" cy="96" r="18" fill="none" stroke="#D94826" stroke-width="2.5" class="anim-ring"/>
        <rect x="148" y="88" width="16" height="16" rx="3" fill="#D94826"/>
        <text x="150" y="99" font-size="9" font-weight="800" fill="#FFF">XS</text>
        <text x="180" y="99" font-size="11" font-weight="700" fill="#D94826">Size sticker here</text>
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
      <svg class="guide-anim-svg" viewBox="0 0 360 190" role="img" aria-label="Looping tape measure from crank center up along seat tube to saddle top">
        <circle cx="176" cy="148" r="16" fill="none" stroke="#94A3B8" stroke-width="4"/>
        <circle cx="176" cy="148" r="5" fill="#181C21"/>
        <line x1="176" y1="148" x2="134" y2="34" stroke="#181C21" stroke-width="11" stroke-linecap="round"/>
        <rect x="106" y="24" width="60" height="11" rx="5" fill="#181C21"/>
        <!-- Animated tape measure parallel to seat tube -->
        <line x1="194" y1="142" x2="152" y2="28" stroke="#D94826" stroke-width="4" stroke-dasharray="130" class="anim-draw"/>
        <circle cx="194" cy="142" r="4" fill="#D94826"/>
        <circle cx="152" cy="28" r="4" fill="#D94826"/>
        <text x="195" y="92" font-size="12" font-weight="700" fill="#D94826">Crank center → Saddle top</text>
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
      <svg class="guide-anim-svg" viewBox="0 0 360 190" role="img" aria-label="Weighted plumb line hanging from saddle nose to measure horizontal gap to bottom bracket">
        <line x1="40" y1="168" x2="320" y2="168" stroke="#CBD5E1" stroke-width="3"/>
        <circle cx="212" cy="142" r="14" fill="none" stroke="#94A3B8" stroke-width="4"/>
        <circle cx="212" cy="142" r="5" fill="#181C21"/>
        <line x1="212" y1="142" x2="154" y2="42" stroke="#181C21" stroke-width="10" stroke-linecap="round"/>
        <rect x="122" y="32" width="62" height="11" rx="5" fill="#181C21"/>
        <!-- Plumb line from saddle nose -->
        <line x1="184" y1="42" x2="184" y2="158" stroke="#D94826" stroke-width="2.5" stroke-dasharray="5 4"/>
        <circle cx="184" cy="158" r="6" fill="#D94826" class="anim-bob"/>
        <!-- Horizontal setback dimension -->
        <line x1="184" y1="142" x2="212" y2="142" stroke="#137A48" stroke-width="4"/>
        <text x="228" y="138" font-size="11" font-weight="700" fill="#137A48">Horizontal gap</text>
        <text x="228" y="153" font-size="10" fill="#56606B">(usually 20–75 mm)</text>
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
      <svg class="guide-anim-svg" viewBox="0 0 360 190" role="img" aria-label="Zoomed view of steerer spacers and stem length">
        <!-- Head tube & steerer -->
        <line x1="115" y1="176" x2="146" y2="62" stroke="#181C21" stroke-width="26"/>
        <!-- Stacked spacer rings -->
        <g class="anim-bob">
          <rect x="127" y="84" width="28" height="9" rx="2" fill="#D94826" transform="rotate(15 141 88)"/>
          <rect x="130" y="73" width="28" height="9" rx="2" fill="#E86E4E" transform="rotate(15 144 77)"/>
          <rect x="133" y="62" width="28" height="9" rx="2" fill="#D94826" transform="rotate(15 147 66)"/>
        </g>
        <!-- Stem -->
        <line x1="146" y1="54" x2="254" y2="40" stroke="#181C21" stroke-width="18" stroke-linecap="round"/>
        <circle cx="254" cy="40" r="14" fill="#3B4856"/>
        <!-- Callouts -->
        <line x1="146" y1="22" x2="254" y2="22" stroke="#137A48" stroke-width="2.5"/>
        <text x="166" y="16" font-size="11" font-weight="700" fill="#137A48">Stem length (mm)</text>
        <text x="172" y="88" font-size="11" font-weight="700" fill="#D94826">← Spacer rings (mm)</text>
      </svg>
    `,
  },
  {
    id: "reach_drop_check",
    title: "Cross-check your bar reach & height",
    plainLabel: "Optional tape check: saddle nose to handlebar center & height difference",
    srText: "Run a tape measure from the saddle nose to the center of the handlebar clamp, and compare floor-to-bar height with floor-to-saddle height.",
    tip: "Optional but super helpful! If this tape measurement disagrees with your frame + stem math, we'll alert you right away before you search.",
    svg: `
      <svg class="guide-anim-svg" viewBox="0 0 360 190" role="img" aria-label="Tape measure from saddle nose to handlebar clamp center">
        <rect x="64" y="54" width="60" height="11" rx="5" fill="#181C21"/>
        <circle cx="262" cy="70" r="13" fill="#181C21"/>
        <line x1="124" y1="59" x2="258" y2="69" stroke="#D94826" stroke-width="3.5" stroke-dasharray="140" class="anim-draw"/>
        <line x1="124" y1="59" x2="285" y2="59" stroke="#94A3B8" stroke-dasharray="4 4"/>
        <line x1="280" y1="59" x2="280" y2="70" stroke="#137A48" stroke-width="4"/>
        <text x="148" y="45" font-size="11" font-weight="700" fill="#D94826">Nose → Bar center</text>
        <text x="290" y="70" font-size="10" font-weight="700" fill="#137A48">Drop</text>
      </svg>
    `,
  },
  {
    id: "cranks_bars",
    title: "Pedal arm length & handlebars",
    plainLabel: "Crank length (printed inside crank arm) & handlebar reach",
    srText: "Look on the back of your crank arm near the pedal threads for a number like 165, 170, or 172.5.",
    tip: "Flip your bike or peek behind the pedal arm for a number like 165, 170, or 172.5 mm. Standard compact road bars have ~75 mm reach and ~125 mm drop.",
    svg: `
      <svg class="guide-anim-svg" viewBox="0 0 360 190" role="img" aria-label="Crank arm with 165mm length printed on the inside">
        <circle cx="110" cy="95" r="24" fill="none" stroke="#181C21" stroke-width="6"/>
        <line x1="110" y1="95" x2="254" y2="95" stroke="#181C21" stroke-width="24" stroke-linecap="round"/>
        <circle cx="254" cy="95" r="11" fill="#D94826" class="anim-pulse-fill"/>
        <text x="155" y="100" font-size="13" font-weight="800" fill="#F6F5F1">165 mm</text>
        <text x="122" y="144" font-size="11" font-weight="700" fill="#56606B">Printed on the back of the crank arm</text>
      </svg>
    `,
  },
];
