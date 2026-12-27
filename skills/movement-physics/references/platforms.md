# Moving supports

## 38 Platform Carry

**A** No transport · **B** Ride the deck · **Measure** horizontal travel

**Apply** Store the support ID and previous local contact point. Transform it with the new platform pose each tick and apply displacement once before player movement. Sweep against obstacles.

**Risk** Parenting and applying a world delta together doubles carry. Rotation requires point motion, not just center translation.

**Verify** On a neutral ride compare world travel with support-relative drift. A 2.7 H deck movement should give 2.7 H world travel and zero drift. Test reversal and a low roof.

## 39 Velocity Inheritance

**A** Release at rest · **B** Inherit platform speed · **Measure** horizontal velocity

**Apply** At detachment choose how much support point velocity to inherit. Convert relative speed to world speed exactly once. Keep upward and lateral inheritance independently adjustable.

**Risk** An engine may already add platform velocity. Inspect pre- and post-detach values before applying another contribution.

**Verify** Jump from a deck moving at 2.1 H/s for a 1.25 s flight. Full horizontal inheritance adds 2.625 H versus no carry. Repeat from rest.

## 40 Lift Momentum Storage

**A** Immediate expiry · **B** 120 ms memory · **Measure** horizontal velocity

**Apply** Cache the last valid support velocity with support ID and timestamp. After an abrupt stop, allow one qualifying jump to consume it during a short window. Clear on support change.

**Risk** A stale cached velocity can fire on an unrelated platform. Current and remembered velocity are alternatives, never additive.

**Verify** Jump 75 ms after stopping against 0 and 120 ms windows. Repeat after expiry, after changing supports and after reversing the platform.
