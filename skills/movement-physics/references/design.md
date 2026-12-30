# Targets and starting profiles

Use seconds and standing height H. Convert once. At 48 px/H, 6 H/s means 288 px/s. Negate positive-up vertical terms at a down-positive boundary.

## Solve the targets

- From rest to v in T, a = v/T and distance = vT/2. Constant braking a stops in |v|/a over v²/(2a). Set a cutoff for exponential decay. Split dt at each speed limit or reversal. Integrate each linear piece with its mean speed.
- Height h in rise U and same-height fall D requires launch 2h/U, rise gravity 2h/U² and fall gravity 2h/D². For each segment y = y₀ + v₀t − gt²/2. Split at the apex.
- Landing Δ above takeoff needs Δ ≤ h. Descent time = sqrt(2(h−Δ)/gDown). At constant speed u travel = u(U+D). Otherwise integrate speed. Allow for capsule edge and landing margin.
- Unit normal n and up u give grade angle acos(clamp(dot(n,u),−1,1)). Project v or gravity onto the plane with v − n·dot(v,n). Distinguish horizontal and path speeds.
- For restitution e, reverse incoming relative normal speed and scale by e. Equal gravity gives e² times drop height. Suppress tiny bounces. Set recovery delay independently.

**Worked example.** For 2.4 H in 0.43 s and fall gravity 38 H/s², launch at 11.16 H/s. Rise gravity is 25.96 H/s² and the return takes 0.355 s after the apex. At a constant 6 H/s this clears about 4.71 H to equal height. Running from rest at 42 H/s² costs 0.43 H of run-up to reach full speed. Stopping at 56 H/s² adds 0.32 H. Check both takeoff space and the landing pad.

## Six starting profiles

Compare in a sandbox. Units are H/s, H/s², H and seconds. Air steer uses input, air drag uses neutral. Restitution has no units.

| Profile | Speed | Accel | Ground brake | Height | Rise | Fall gravity | Air steer | Air drag | Grace | Buffer | Restitution |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Precise | 6 | 42 | 56 | 2.4 | 0.43 | 38 | 34 | 19 | 0.1 | 0.12 | 0 |
| Momentum | 9 | 12 | 7 | 2.4 | 0.55 | 23 | 9 | 1 | 0.08 | 0.1 | 0 |
| Heavy | 4.5 | 14 | 25 | 1.6 | 0.45 | 46 | 8 | 4 | 0.06 | 0.09 | 0 |
| Floaty | 5 | 22 | 17 | 3.2 | 0.8 | 10 | 15 | 6 | 0.12 | 0.15 | 0 |
| Agile | 7 | 64 | 72 | 2 | 0.35 | 44 | 52 | 22 | 0.11 | 0.11 | 0 |
| Bouncy | 6 | 25 | 22 | 2.6 | 0.53 | 28 | 18 | 6 | 0.1 | 0.12 | 0.57 |

Use Precise for small pads, Momentum for flow, Heavy for commitment, Floaty for navigation time, Agile for reversals and Bouncy for repeated contacts. Each changes multiple settings. Isolate one value before attributing a result.
