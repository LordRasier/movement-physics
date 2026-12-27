# Slopes and ramps

## 19 Slope Acceleration

**A** Constant pace · **B** Gravity on slope · **Measure** path speed

**Apply** Derive a downhill tangent by projecting gravity onto the plane. Add its signed component to speed along the route. Cap speed and provide player drive if an uphill section should remain traversable.

**Risk** Constant horizontal speed is different from constant surface speed. Watch the transition between opposing normals.

**Verify** Compare speed entering the dip, at its bottom and at equal elevation on exit. A frictionless symmetric grade should recover the entry speed.

## 20 Ground Snapping

**A** Free at the lip · **B** Follow the slope · **Measure** support gap

**Apply** After losing a recent walkable contact, probe a bounded distance opposite up. Snap only when the new normal is safe and no jump or intentional launch is active. Remove separating speed relative to support.

**Risk** Long probes bridge gaps or eat jumps. Keep separation time, snap distance and grade independently bounded.

**Verify** Cross a descending lip. Measure maximum foot gap with and without snap. Replay with jump held and across a gap larger than the probe.

## 21 Ramp Launch

**A** Follow crest · **B** Keep tangent · **Measure** foot height

**Apply** At a convex crest choose whether to keep the incoming tangent or adhere to the next plane. For a launch carry its upward speed and suppress snap until separating motion ends.

**Risk** Snapping immediately after launch cancels it. A normal change alone should not give extra energy.

**Verify** At 4 H/s horizontally on a 0.55 grade, tangent departure supplies 2.2 H/s up. Compare peak over the deck and recontact distance.

## 22 Slope Limit

**A** 30 degree limit · **B** 55 degree limit · **Measure** foot height

**Apply** Classify support using dot(n,up) ≥ cos(maxAngle). Block upward traversal on steeper surfaces but preserve valid lateral or downhill movement.

**Risk** Small normal fluctuations can flicker between wall and floor. Add a small hysteresis and classify contacts consistently.

**Verify** Approach a 45° incline under 30° and 55° limits. Check a slope just below and above each threshold in both directions.

## 23 Slope Sliding

**A** Static grip · **B** Slide at rest · **Measure** horizontal velocity

**Apply** When input is neutral, compare downhill acceleration with available static grip. If exceeded, integrate the residual tangent acceleration and limit speed.

**Risk** Treating every grounded tick as an unconditional stop prevents sliding. Jitter near zero needs a rest tolerance.

**Verify** Stop supplying input on a grade. Record time to first slide, travel and settling at the flat. Verify idle on level ground.

## 24 Surface-Normal Jump

**A** World up · **B** Surface normal · **Measure** horizontal velocity

**Apply** Choose a launch direction interpolated between world up and the contact normal, then normalize it. Keep impulse magnitude fixed and account for preexisting velocity once.

**Risk** Normal launch redirects travel sideways and may send the player toward a wall. The same launch magnitude need not yield the same vertical height.

**Verify** On a 0.28 grade, compare horizontal velocity and landing position at equal impulse. On flat ground both directions should coincide.

## 25 Step Handling

**A** 0.18 H limit · **B** 0.45 H limit · **Measure** foot height

**Apply** For a grounded obstruction, sweep up within the step allowance, forward by the requested distance, then down to a walkable top. Reject blocked headroom and unsupported destinations.

**Risk** Teleporting over the blocker can cross walls. Smooth only the visual offset if the collision step must be immediate.

**Verify** Try 0.36 H, 0.41 H and 0.76 H risers. A 0.45 H limit accepts the first two. A 0.18 H limit accepts none. Repeat under a low ceiling.
