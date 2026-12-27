# Controller and replay protocol

## Establish ownership

Identify the project axis, gravity convention, fixed timestep, input sampling, collision shape, controller, moving support and last writer of velocity. Reproduce the issue in an unchanged level. Trace one tick on either side of the failure before choosing a recipe. Ask for missing evidence only if it blocks a consequential choice.

- **Kinematic.** Resolve requested displacement through the engine's sweep or slide API. Inspect the returned contact normal and actual traveled displacement. Avoid a second transform write.
- **Dynamic.** Use the supported force or impulse APIs. For a desired velocity change Δv, an ideal point mass m needs impulse mΔv. Account for gravity, friction, constraints and built-in restitution. Avoid overwriting the solver after collision.
- **Animation-driven.** Decide which root motion components can drive physics. Resolve them against geometry before applying foot offsets or visual deformation. Log planned and realized displacement separately.
- **2D.** In a side view separate signed horizontal motion and vertical motion. In a top view take the plane as the floor and expose forward and sideways speed independently.
- **3D.** Derive input in a stable plane orthogonal to up. Project camera forward into the plane, normalize, then build the right vector using the engine's handedness. When looking straight down, reuse a last valid basis. Clamp the length of combined input to one. Test strafing, diagonal turns, slopes in two axes, ceiling corners and rotating supports.

## Simulation order

For each fixed tick, process the following once. This is engine-neutral pseudocode. Adapt the order to the engine's contact callbacks and document any one-tick lag.

```text
queue timestamped input edges from render and input callbacks
for each physics tick
    read axes and consume new edges through this tick
    expire outdated requests and invalid support records
    transport supported feet by the support transform delta
    resolve fresh jump against ground, grace, wall or air budget
    if accepted, consume press, detach, inherit once, suppress snap
    integrate ground drive OR air steer OR neutral drag
    integrate rise, release cut, apex and fall with current limits
    sweep displacement and resolve floor, wall and ceiling contacts
    apply only eligible, bounded corrections and validate clearance
    if landing, resolve a queued jump before optional bounce or recovery
    update support, timers, telemetry and the visual pose
```

Define ties deliberately. A new jump should win over a passive snap. A buffered landing jump may override restitution if the design calls for it. Never start two launches from one contact. Count grace from last eligible support. Start buffering at the input edge. Select inclusive or exclusive deadlines explicitly. Keep timers in seconds or simulation ticks, never in rendered frames.

For platforms use the velocity of the actual contact point. A rotating support contributes angular velocity crossed with the point's offset from its origin. If relative velocity is already expressed in world space, verify what the engine has applied before adding anything. Reset support records on teleport, respawn and object destruction.

## Numerical reference

The optional ES module at `scripts/physics.mjs` has no dependencies. From the installed skill directory, use a modern Node runtime to sample a comparison.

```sh
node --input-type=module -e "import {study} from './scripts/physics.mjs'; for (const lane of study(41)) console.log(lane.at(-1).x)"
```

- `study(id, fps)` returns two four-second arrays for a numbered experiment, with a 0.4 s opening hold. Use 24, 30, 60 or 120 fps. Use `playlist` for the gallery order and `byId.get(id)` for metadata. ID 34 moved to `speed-in-motion` 01B. The scripted studies isolate a mechanism. They use analytic or staged paths and a forward difference over 1/120 s. A correction can produce a discontinuity. The arrow compresses magnitude for visibility.
- `createPlayer()` initializes the playable sandbox. `tick(state, {axis, press, hold, down}, params, course)` advances one 1/120 s tick in place. Press is an edge, hold is a level. Start from a copy of one of the six presets. Courses are Flat, Pass, Gaps and Park.
- The sandbox is a side-view height-field controller with a foot support probe. It implements free movement, timed jumps, release cuts, air steering and drag, falling, basic slope following, edge grace, buffering and restitution. It is not a full collision solver. Walls, lifts, arbitrary steps and corner rescues are separate studies and recipes. It contains no 3D engine adapter.
- In the sandbox, use a flat full jump from rest to verify height. For distance, reach top speed first. On a slope the plotted foot height is world elevation. Compare displacement relative to takeoff when interpreting a peak. Values in the sandbox and scripted clips can differ.

## Verification matrix

1. Log tick, edge ID, axes, contact normal and support ID, foot position, pre/post velocity, corrections, grace, buffer and launch reason. Retain a stopped, cruising and reversing replay.
2. Run the same timestamped input at different display rates while holding physics rate constant. Repeat under the project's actual variable frame delays. Count missed and duplicated inputs.
3. Test tap versus hold, late and early press just inside/outside each window, no input, opposite input, a ceiling, a steep incline, a seam and an obstructed landing. Check assists for shortcuts through solids.
4. Measure the real-level cost of a change. Recheck shortest and longest intended gaps, landing space, moving platform timing and obstacle clearance. Record the acceptance thresholds before tuning.
5. For combinations, remove one rule at a time. Preserve the prior parameter set and make remaining differences visible. Report what ran, measurements and any engine-specific checks still pending.
