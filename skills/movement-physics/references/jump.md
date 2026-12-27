# Jump mechanics

## 06 Parabolic Jump

**A** 1.20 H peak · **B** 2.70 H peak · **Measure** foot height

**Apply** Pick target height and rise time. Solve v₀ = 2h/U and g = 2h/U². Set vertical speed once, integrate gravity, then resolve the sweep.

**Risk** Tuning launch speed alone changes both height and timing. A ceiling invalidates the free-flight prediction.

**Verify** At U = 0.74 s compare 1.20 H and 2.70 H peaks. Confirm equal rise times and different launch velocities.

## 07 Variable Jump Height

**A** Full arc · **B** Release early · **Measure** foot height

**Apply** On the first release while rising, multiply remaining upward speed by a cut factor between 0 and 1. Keep full ascent for a held press.

**Risk** Cutting every frame turns a tap into a hard stop. A release during descent must have no upward effect.

**Verify** Replay the same jump with a release 0.28 s after takeoff. Measure the tap and held peaks, then release just after the apex.

## 08 Charged Jump

**A** Tap · **B** Hold 0.60 s · **Measure** foot height

**Apply** Track grounded hold duration. Map a clamped charge fraction to desired height or launch energy. Fire once on release. Supply a minimum tap and a maximum charge.

**Risk** Charging across lost support can create a free air jump. Specify cancel, auto-fire and accessibility behavior.

**Verify** Compare tap with a 0.60 s hold. Check peak, time spent stationary, capped overhold, release on a lip and interrupted charge.

## 09 Running Jump

**A** Fixed takeoff · **B** Run-up boost · **Measure** foot height

**Apply** Measure pre-launch ground speed relative to support. Map a bounded speed fraction to bonus lift. Solve the new launch from the target height.

**Risk** Run-up boost plus inherited platform speed can unlock forbidden gaps. Clamp using authored speed or record eligibility in advance.

**Verify** Match the approach speed in A and B. Measure 1.69 versus 3.24 H with the boost enabled. From rest both should agree.

## 10 Double Jump

**A** Second press ignored · **B** Second impulse · **Measure** foot height

**Apply** Give airborne movement an explicit jump budget. Consume a fresh press to replace vertical speed with a second launch. Refill on confirmed landing.

**Risk** Adding a fixed impulse to a steep dive may produce no ascent. A held input must never spend both charges.

**Verify** Press after the apex, then press a third time. Verify exactly one second launch. Test head contact and landing refill.

## 11 Wall Jump

**A** Contact only · **B** Kick away · **Measure** foot height

**Apply** Select a valid wall normal. On a fresh press, set a controlled outward velocity plus upward launch. Limit immediate steering back for a short window if needed.

**Risk** Floor normals near corners can masquerade as walls. Gate by angle and prevent infinite repeated kicks unless intended.

**Verify** With identical wall contact, verify the outward component changes sign and the pilot gains height. Repeat mirrored and with no contact.
