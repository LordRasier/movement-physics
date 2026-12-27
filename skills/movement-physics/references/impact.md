# Landing and recovery

Measure the normal velocity at contact, delay before control returns and lateral travel after touchdown. For a purely visual landing pulse, see `speed-in-motion` 01B Impact Absorption (formerly 34). Replaying with the visual disabled must leave the outcomes below unchanged.

## 35 Bounce & Restitution

**A** No rebound · **B** Restitution 0.68 · **Measure** foot height

**Apply** At impact decompose relative velocity. Reverse and scale only the approaching normal component by restitution. Keep tangential friction independent. Suppress tiny rebounds.

**Risk** Applying both a manual impulse and solver restitution doubles the bounce. Resting contacts must not retrigger it.

**Verify** From 3.2 H with e = 0.68 the first rebound reaches about 1.48 H. Verify successive heights decay and e = 0 settles.

## 36 Landing Recovery

**A** Immediate run · **B** 0.48 s recovery · **Measure** horizontal velocity

**Apply** Use relative impact speed to select a bounded recovery duration. Specify the affected inputs, cancellation rules and buffering policy. Start once on landing.

**Risk** Repeatedly assigning recovery on grounded ticks can permanently lock steering. Animation length alone should not govern gameplay.

**Verify** Hold right throughout touchdown. Compare immediate control with 0.48 s recovery and measure first movement. Repeat after a small drop and a buffered jump.

## 37 Landing Brake

**A** Normal traction · **B** Grip on reversal · **Measure** horizontal velocity

**Apply** Raise the braking rate for a short window when a new landing coincides with reverse intent. Preserve the incoming tangent until the brake rule acts.

**Risk** Unconditional landing friction erases intended run-throughs. Do not stack two brakes on the same tick.

**Verify** At 4 H/s compare 6 and 24 H/s² counter-braking. Expect 1.33 H and 0.33 H overshoot. Repeat with no reversal.
