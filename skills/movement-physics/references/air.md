# Air and fall

## 12 Asymmetric Gravity

**A** Same gravity · **B** Faster descent · **Measure** vertical velocity

**Apply** Preserve launch speed and rise gravity. Switch to a different gravity at the upward zero crossing. Split the crossing tick for accurate apex height.

**Risk** Increasing all gravity changes takeoff and can hide the original complaint. Check terminal speed separately.

**Verify** Reach 2.55 H in 0.88 s in both runs. Measure a return of 0.88 versus 0.47 s from the peak.

## 13 Fast Fall

**A** No down action · **B** Down after peak · **Measure** vertical velocity

**Apply** While falling, allow a down action to increase gravity or select a faster target fall speed. Define whether releasing down ends the effect.

**Risk** An unguarded action can cancel ascent or unintentionally drop through a one-way platform.

**Verify** Start with the same arc. Press down after the peak and compare remaining airtime. Test early down, release and the speed cap.

## 14 Terminal Velocity

**A** Uncapped · **B** 3.2 H/s limit · **Measure** vertical velocity

**Apply** Limit the gravity-axis component after applying acceleration. Integrate the fraction before hitting the cap and coast for the remainder where precision matters.

**Risk** A cap on total velocity cuts horizontal control. Decide whether externally forced launches share this limit.

**Verify** Drop from 3.6 H with g = 9 H/s². Expect a plateau at −3.2 H/s after about 0.356 s. Verify both shorter and taller drops.

## 15 Apex Hang

**A** Uniform gravity · **B** Half gravity at peak · **Measure** foot height

**Apply** Near the peak, use a small upward-speed band to lower gravity. Restore it when the descending velocity leaves the band. Use a maximum duration.

**Risk** Reducing gravity before the apex can raise it. If height is locked, solve a new launch or center the hold at zero.

**Verify** Compare time within 0.1 H of each peak, peak shift and total airtime. Check a cut jump and head bump.

## 16 Gliding

**A** Free fall · **B** Hold glide · **Measure** foot height

**Apply** On held glide while falling, approach a lower descent speed and preserve controlled planar travel. Restore normal fall on release.

**Risk** Instant unlimited glide can erase hazards. Define entry speed, energy, duration and recovery.

**Verify** Drop from the same point. Activate after 0.32 s and release at 1.9 s. Compare range at contact and descent recovery.

## 17 Air Control

**A** Weak steering · **B** Strong steering · **Measure** horizontal velocity

**Apply** Apply a bounded change toward the requested planar air velocity. Keep neutral friction separate. Tune reversal time from the desired midair correction distance.

**Risk** Overwriting the vector every frame erases launch momentum. Unbounded additions let players exceed the speed budget.

**Verify** Hold opposite input during flight. Compare the time to zero horizontal speed, change of landing position and unchanged height.

## 18 Apex Control Boost

**A** Uniform steering · **B** Extra apex steering · **Measure** horizontal velocity

**Apply** Multiply steering gain only while the absolute vertical velocity lies inside an apex band. Smooth the edges if the stick response feels discontinuous.

**Risk** Applying the same multiplier to gravity confounds hang with steering. Keep the boost out of ordinary ascent and descent.

**Verify** Test the same short reversal centered at the peak and then low in the arc. The additional change in velocity should occur only around the peak.

## 41 Air Friction

**A** No air drag · **B** Neutral drag · **Measure** horizontal velocity

**Apply** When airborne input is neutral, approach zero planar speed by a chosen drag rate. Bypass neutral drag while steering. Define dead-zone and launch exclusions.

**Risk** Using the steering gain for both cases changes midair turning when only coast was requested. Frame-based multipliers make drag refresh-rate dependent.

**Verify** Release at 4 H/s and coast for 0.99 s. With zero drag expect 3.96 H. Stopping linearly in 0.35 s gives 0.70 H. Repeat holding the opposite direction to isolate 17.
