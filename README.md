# Fit-First Bike Studio

A mobile-friendly web app and 3D/2D road bike fit comparison studio. Start from **1. My Current Bike**—via the Guided Flow, Fitter X/Y Coordinates, or Point-to-Point Tape (A–E) triangulation—then check how you will fit on **140 road bike models across 24 major brands**.

## Key Features

- **3 Ways to Enter Your Current Position**:
  1. **Guided Measuring Flow** (Body measurements, Brand → Model → Size, saddle height/setback, stem/spacers, cranks/tires)
  2. **Fitter X / Y Coordinates** with a technical road-bicycle CAD diagram
  3. **Point-to-Point Tape Method (A–E)** with circle-intersection triangulation and labeled road-bike diagram
- **140 Verified Road Bike Models across 24 Brands**:
  BMC, Bianchi, Cannondale, Canyon, Cervélo, Colnago (including Y1Rs, V5Rs, V4Rs, C68, Steelnovo), Cube, ENVE, Factor, Giant, Liv, Look, Merida, Orbea, Pinarello, Ridley, Scott, Specialized, Time, Trek, Van Rysel, Wilier Triestina, Winspace, and XDS (full X-Lab RS7, AD9, AD8, RT9, RS9, RS5 lineup).
- **Posture-Aware Fit Solver & Transparent Step-by-Step Math**:
  - Published & estimated standover clearance vs. barefoot inseam + cycling shoes
  - Saddle height & seatpost offset check
  - Exact stem length, stem angle, and headset spacer optimization respecting each frame's real cockpit limits
  - Back angle & saddle-to-bar drop comparison (`Exact Fit`, `Fits — More Aero`, `Fits — More Upright`, `Close`, `Too Big`, `Too Small`)
  - Toe overlap & steering trail comparison
- **Interactive 3D & 2D Slow-Motion Pedaling Animation**:
  - Non-stretching anatomical limb inverse kinematics (visually flags pedal-reach gaps or arm-reach shortfalls on oversized frames)
  - Quick brand/model search across all 140 frames, mm / inches, and English / Vietnamese

## Quick Start

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

Or open `standalone.html` directly in any modern browser (zero server required).

## Running Tests

```bash
pytest -q
```
