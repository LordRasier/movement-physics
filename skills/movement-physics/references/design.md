# Measure first

## Identify the missing response

Write one falsifiable goal. For example, “The pilot should clear a 3 H gap after a 1 H run-up, stop within 0.5 H on landing, and miss after an early release.” Choose a room with a ruler, a flat patch, a lip, a slope and one moving support. Establish the flat case first. Recheck in an actual encounter after each change.

For footage, anchor the horizon or a fixed tile. Estimate the standing height **H** in the same plane as the feet. Subtract camera translation. Divide displacement by H to measure travel. For N intervals at F fps, elapsed seconds = N/F. Foreshortening, variable frame rates, cuts, hidden input and changing scale reduce confidence. Give a range and explain missing evidence. Do not infer a grace window from one successful jump.

Record grounded flag, support ID, normal, input edges, feet position and velocity each simulation tick. Use the first contact loss, vertical zero crossing and first confirmed support to delimit a jump. Split prolonged apex time from slow travel everywhere. Report both total airtime and time within a defined band, such as 0.1 H below the top.

## Solve the targets

Use positive up, seconds and H. Convert to project units once. E.g. if 1 H = 48 pixels then 6 H/s = 288 px/s. In a down-positive engine negate the vertical terms at the boundary.

- From rest to speed v in time T, constant acceleration a = v/T. Distance is vT/2. Coasting from v with constant braking a needs time |v|/a and distance v²/(2a). Exponential decay has a different stop criterion. Define the cutoff.
- With target height h, rise time U and descent time D to the same elevation, launch speed is 2h/U. Upward-phase gravity magnitude is 2h/U². Downward-phase gravity is 2h/D². Integrate y(t) = y₀ + v₀t − gt²/2. Split a step at the apex when switching gravity.
- For a landing Δ above takeoff, descent time from the top is sqrt(2(h − Δ)/gDown) if Δ ≤ h. At constant horizontal speed u, predicted travel is u(U + D). Otherwise integrate the horizontal speed history. Include the actual capsule edge and a landing safety margin.
- At a walkable surface with unit normal n and up vector u, grade is acos(clamp(dot(n,u),−1,1)). Project velocity into the support plane as v − n·dot(v,n). Project gravity the same way if sliding. Separate speed along a ramp from horizontal speed.
- A bounce with normal restitution e has outgoing normal speed −e times incoming relative normal speed. Under equal gravity the next height is e² times the drop. Stop tiny rebounds. Impact speed and a deliberate recovery delay are independent.

**Worked example.** For 2.4 H in 0.43 s and fall gravity 38 H/s², launch at 11.16 H/s. Rise gravity is 25.96 H/s² and the return takes 0.355 s after the apex. At a constant 6 H/s this clears about 4.71 H to equal height. Running from rest at 42 H/s² costs 0.43 H of run-up to reach full speed. Stopping at 56 H/s² adds 0.32 H. Check both takeoff space and the landing pad.

## Six starting profiles

These are original sandbox settings for comparison. They are hypotheses for a new project. Speeds use H/s, accelerations H/s², heights H and windows seconds. Air steer acts with directional input. Air drag acts with neutral input. Restitution is dimensionless.

| Profile | Speed | Accel | Ground brake | Height | Rise | Fall gravity | Air steer | Air drag | Grace | Buffer | Restitution |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Precise | 6 | 42 | 56 | 2.4 | 0.43 | 38 | 34 | 19 | 0.1 | 0.12 | 0 |
| Momentum | 9 | 12 | 7 | 2.4 | 0.55 | 23 | 9 | 1 | 0.08 | 0.1 | 0 |
| Heavy | 4.5 | 14 | 25 | 1.6 | 0.45 | 46 | 8 | 4 | 0.06 | 0.09 | 0 |
| Floaty | 5 | 22 | 17 | 3.2 | 0.8 | 10 | 15 | 6 | 0.12 | 0.15 | 0 |
| Agile | 7 | 64 | 72 | 2 | 0.35 | 44 | 52 | 22 | 0.11 | 0.11 | 0 |
| Bouncy | 6 | 25 | 22 | 2.6 | 0.53 | 28 | 18 | 6 | 0.1 | 0.12 | 0.57 |

Choose Precise for small pads, Momentum for flowing routes, Heavy for commitment, Floaty for navigation time, Agile for quick reversals or Bouncy for repeated contacts. Freeze all other settings for a causal test. A profile comparison changes several quantities at once.

## Diagnose before tuning

| Observed failure | First replay | Change if confirmed |
| --- | --- | --- |
| Runs feel slow | Compare time to top speed and crossing time | 01 for onset. If both match, inspect presentation |
| Stops too late | Neutral, then opposite input | 02 for coast, 03 for active braking |
| Air feels slippery | Release at a marked point, then retry with a turn | 41 for drift, 17 for turning |
| Jump feels floaty | Measure rise, apex band and descent | 06, 15 or 12 respectively |
| Stray launch on ramps | Compare contact loss, grade and takeoff intent | 20 or 21 |
| Seemingly dropped jump | Log press relative to edge and touchdown | 26 late, 27 early |
| Extra speed on a lift | Inspect relative velocity before and after detach | 38, 39, 40 in order |

Record the result as input timestamp, parameter changed, baseline, candidate, consequence for level spacing and next adjustment. Keep the previous value available.
