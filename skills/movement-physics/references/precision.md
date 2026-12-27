# Precision and input forgiveness

## 26 Coyote Time

**A** No grace · **B** 100 ms grace · **Measure** foot height

**Apply** Start a short grace timer when the last valid floor is lost without jumping. Accept a fresh press in the window and consume both grace and press atomically.

**Risk** Resetting the timer during airborne contact noise creates extra jumps. Clear grace on a real launch, drop-through or forced detach where appropriate.

**Verify** Press 75 ms after the edge with 0 and 100 ms grace. At 120 Hz, check ticks just inside, on and outside the chosen deadline. Confirm one launch.

## 27 Jump Buffering

**A** Discard early press · **B** 120 ms buffer · **Measure** foot height

**Apply** Store the timestamp of an unconsumed jump press. At confirmed landing recheck its age and launch immediately if still eligible. Clear on consumption, expiry or reset.

**Risk** Polling a held button can chain unintended jumps. Document whether an already released tap produces a short hop.

**Verify** Press about 75 ms before contact, then 150 ms early against a 120 ms buffer. Expect one launch and zero respectively. Repeat with grace enabled.

## 28 Head Corner Correction

**A** Head blocked · **B** Nudge clear · **Measure** foot height

**Apply** During upward contact at one head corner, try the smallest clear lateral offset up to a defined budget. Sweep the offset and remaining rise. Leave centered ceiling hits blocked.

**Risk** Testing only the final pose permits crossing thin walls. In 3D search a small set of tangent directions and use deterministic tie-breaking.

**Verify** Graze the lip by 0.15 H and permit a 0.17 H correction. Test a larger overlap, centered hit, blocked exit and mirrored approach.

## 29 Ledge Assistance

**A** Near miss · **B** Catch the lip · **Measure** foot height

**Apply** On a descending near miss, require a reachable top, foot overlap and a clear landing capsule. Lift within a small vertical budget and settle onto that support.

**Risk** An excessive pull changes jump range and rescues unrelated misses. Reject upward catches and roofs without clearance.

**Verify** With a 1.48 H lip and about 0.17 H shortfall, compare fall versus catch. Increase the shortfall past the allowance and require a miss.

## 30 Corner Clipping

**A** Full foot block · **B** Toe clearance · **Measure** horizontal travel

**Apply** During ascent allow a small toe overlap at an otherwise clear top corner. Sweep the remaining route and resolve only the narrow lower portion. Require forward intent.

**Risk** Forgiving the whole body allows wall tunneling. Unlike 28 this concerns the foot. Unlike 29 no descending lift is granted.

**Verify** Approach a 1.55 H corner while rising. Check a toe graze, a full side impact and a descending hit. Only the graze should pass.

## 31 Semi-Solid Assistance

**A** Below surface · **B** Assist through top · **Measure** foot height

**Apply** For a one-way platform, track the previous foot height and relative vertical velocity. Optionally complete a tiny shortfall near the apex when jump is held and headroom is clear.

**Risk** Do not convert a one-way platform into a solid ceiling. Respect drop-through state and never rescue from far below.

**Verify** Compare a 2.14 H apex under a 2.25 H top with an assist above and below 0.11 H. Verify downward crossing and deliberate drop-through.

## 32 Ledge Protection

**A** Walk off · **B** Hold crouch · **Measure** horizontal travel

**Apply** While a safe-walk modifier is held, predict support under the leading foot. Trim the step to the last supported point. In 3D keep motion parallel to the ledge.

**Risk** Blocking every input at the edge can trap the player. Exempt deliberate jumps and define behavior for pushes.

**Verify** Walk to a lip normally and crouched. Confirm protection, backward escape, diagonal movement and release into a deliberate fall.

## 33 Wall Jump Forgiveness

**A** Contact required · **B** 0.15 H margin · **Measure** horizontal travel

**Apply** Accept a wall kick within a small lateral distance if the wall normal, input direction and line of sight qualify. Reuse the normal kick after eligibility passes.

**Risk** Requiring actual contact defeats the assist. Extending through an intervening obstacle grants false kicks. Keep a single budget across wall seams.

**Verify** Use a 0.11 H gap against a 0.15 H margin. Test just beyond the margin, at contact and beside a floor corner. Confirm a single outward impulse.
