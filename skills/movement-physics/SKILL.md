---
name: movement-physics
description: "Design, implement, measure or tune 2D and 3D game character movement. Use for jump arcs, falls, braking, ramps, air control, jump forgiveness, landing or moving platforms."
license: MIT
metadata:
  author: LordRasier
  version: "0.2"
---

# Movement Physics

Design how movement feels. Connect a player's intention to a measurable response.

## Activation Contract

Use for character locomotion, controller feel, mechanical diagnosis and comparisons of movement footage. Keep the project's controller, input layer, engine conventions and units. Route purely visual speed cues to `speed-in-motion`. Route authored dash phases, enemy warnings and camera framing to their own systems.

## Hard Rules

- Preserve existing traversal, collision and input guarantees unless the requested change requires revising them. State the tradeoff.
- Separate observed behavior, measured values and hypotheses. A still cannot establish gravity. Never transfer constants between games without checking units and timestep.
- Maintain one owner per velocity component. Consume a button press once. Keep cosmetic squash and camera motion outside the collision solution.
- Use the smallest useful change. Keep an untreated replay. Test the boundary on either side of every assist.

## Decision Gates

Start with [measurement, profiles and equations](references/design.md). For a tour, start with 06 Parabolic Jump, 12 Asymmetric Gravity, 21 Ramp Launch and 35 Bounce & Restitution. Otherwise read only the relevant family.

The 40 techniques keep their original IDs. Former 34 is now `speed-in-motion` 01B Impact Absorption. Use 35 when a landing changes velocity. Use 04 Lateral Drift for an actual change in the path and `speed-in-motion` 08 for the skid marks and visual lean. Use 41 for air friction.

| Symptom or goal | Recipes |
| --- | --- |
| Slow starts, skating, hard reversals, lost momentum | [01–05 Ground](references/ground.md) |
| Arc, charge, run-up, second jump, wall kick | [06–11 Jumps](references/jump.md) |
| Float, dive, terminal speed, hang, glide, steering, neutral drag | [12–18 and 41 Air](references/air.md) |
| Grade, detachment, sliding, steps | [19–25 Slopes](references/slopes.md) |
| Missed intent near edges, corners, walls or contact | [26–33 Precision](references/precision.md) |
| Hard landing, bounce, lockout, grip | [35–37 Landing](references/impact.md) |
| Transport, departure velocity or a stopped lift | [38–40 Platforms](references/platforms.md) |
| Interacting rules and full routes | [42–45 Circuits](references/circuits.md) |

## Execution Steps

1. Identify the input, intended sensation, success condition and geometry that must remain reachable. Measure a baseline in an empty room.
2. Diagnose the first diverging tick. Pick a profile and one testable variable. Predict the direction and size of the change.
3. For analysis, explain the evidence and uncertainty. For implementation, follow [controller and replay protocol](references/controller.md) in the target's native stack. The bundled script is an optional numerical reference.
4. Validate first in isolation and then in the actual level. Compare identical inputs unless the study explicitly changes the input. Iterate on the smallest remaining mismatch.

## Output Contract

Report intent, technique IDs, units, before/after measurements, tradeoff, replay or reproduction steps and remaining uncertainty. Distinguish observations, predictions and completed tests. Include a rollback parameter for implementation work.

## References

Use [source notes](references/sources.md) for attribution and limits of the examples.
