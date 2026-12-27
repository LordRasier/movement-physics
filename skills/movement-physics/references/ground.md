# Ground movement

Use 01–03 for changes to the speed curve or stopping distance. If the trajectory already works, feed measured acceleration and contact into `speed-in-motion` 01 Stretch and 08 Momentum & skidding. The movement controller owns velocity and collision.

## 01 Ground Acceleration

**A** Instant speed · **B** 0.75 s ramp · **Measure** horizontal velocity

**Apply** Use when reaching cruise feels abrupt or sluggish. Approach the signed target speed by at most a·dt per tick. With analog input, scale the target by stick magnitude.

**Risk** Repeated unclamped interpolation changes the arrival time across frame rates. Normalize diagonal input in 3D.

**Verify** For 4.4 H/s over 0.75 s, expect 5.87 H/s² and 1.65 H of run-up. Compare with immediate cruise from the same start.

## 02 Ground Friction

**A** Long coast · **B** High friction · **Measure** horizontal velocity

**Apply** When the stick enters the dead zone, approach zero by friction·dt. Separate the resting threshold from moving traction.

**Risk** Applying neutral friction while steering compounds acceleration and hides the true top speed.

**Verify** Release at 5 H/s. At 3 and 14 H/s² expect 4.17 H and 0.89 H to stop. Replay both directions.

## 03 Active Braking

**A** Coast · **B** Counterinput · **Measure** horizontal velocity

**Apply** Detect dot(desired, velocity) below zero. Decelerate toward rest using the counterinput rate. Only apply reverse acceleration for the unused fraction of the tick.

**Risk** Assigning the new target instantly erases stopping distance. A short tap should be able to brake without reversing.

**Verify** Measure position at the first zero crossing. Braking at 23 H/s² from 5 H/s takes about 0.217 s. Retry neutral to distinguish 02.

## 04 Lateral Drift

**Related** For a visible skid at the measured contact, pair with `speed-in-motion` 08. Confirm that switching off those effects leaves the lateral offset unchanged.

**A** High grip · **B** Low grip · **Measure** lateral offset

**Apply** Split planar velocity into forward and lateral components on the support plane. Approach target lateral velocity with gain 1 − exp(−dt/τ). Larger τ preserves more side slip.

**Risk** Damping the whole vector punishes forward speed. Ignore an unstable heading at rest.

**Verify** In plan view switch lanes twice with the same input. Compare time to centerline and peak lateral offset at 0.10 and 0.42 s response times.

## 05 Momentum Preservation

**A** Reset on takeoff · **B** Keep horizontal speed · **Measure** horizontal velocity

**Apply** At takeoff carry the permitted horizontal velocity into the air, relative to the previous support. Leave vertical launch to the jump rule.

**Risk** Copying total support speed twice creates an unintended boost. Never refresh the launch velocity every air tick.

**Verify** Start at 4 H/s. A 1.48 s flight with no steering or drag carries 5.92 H. Compare with reset and test a stationary jump.
