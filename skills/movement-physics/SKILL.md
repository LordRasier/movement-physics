---
name: movement-physics
description: "Trigger: 2D or 3D character movement, jumps, falls, braking, slopes, air control, grace, landings and platforms. Measure, implement and tune locomotion."
license: MIT
metadata:
  author: LordRasier
  version: "1.0.0"
---

# Movement Physics

## Activation Contract

Design or diagnose character motion. Keep the project's units, input, controller and conventions.

## Hard Rules

- Preserve collision, timing and reachable routes unless deliberately retuning them. Explain costs.
- One writer per velocity component. Consume each press and support transfer once. Use a fixed step where supported.
- Separate measurements from assumptions. Stills cannot determine gravity. Convert units and timestep.
- Keep cosmetics out of physics. Delegate skid marks and landing compression (former 34) to `speed-in-motion` 08 and 01B. Keep authored phases in `dash-mechanics`, traversal state in `traversal-mechanics`, framing in `camera-techniques` and warnings in `enemy-telegraphs`.

## Decision Gates

Open the relevant family. Add other guides only for the named need.

- [01–05 acceleration, braking, drift, momentum](references/ground.md)
- [06–11 jump, charge, wall kick](references/jump.md)
- [12–18 fall, steering, 41 neutral drag](references/air.md)
- [19–25 ramps, limits, steps](references/slopes.md)
- [26–33 grace, buffer, corners, ledges](references/precision.md)
- [35–37 bounce, recovery, grip](references/impact.md)
- [38–40 carry, inheritance, stopped lifts](references/platforms.md)
- [42–45 combined routes](references/circuits.md)

## Execution Steps

1. Set a measurable target. Keep an untreated replay. For [footage or diagnosis](references/diagnose.md), trace the first divergent tick.
2. Choose one variable and predict its effect. For [profiles or equations](references/design.md) start in an empty room.
3. For controller integration use [tick order and contacts](references/controller.md). Test both sides of each assist window. Replay identical input across display rates, then in the level.

## Output Contract

Report intent, IDs, units, before/after values, tradeoff, replay, checks, gaps and rollback.

## References

[Study tour and optional numerical sandbox](references/study.md) · [Sources](references/sources.md)
