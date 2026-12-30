# Study tour

For a guided tour start with 06 Parabolic Jump, 12 Asymmetric Gravity, 21 Ramp Launch and 35 Bounce & Restitution. The 40 techniques and four circuits keep their IDs. Read each comparison left to right as control versus treatment and measure the final quantity. Technique 34 moved to speed-in-motion 01B.

## Numerical reference

The optional ES module at `scripts/physics.mjs` has no dependencies. From the installed skill directory, use a modern Node runtime to sample a comparison.

```sh
node --input-type=module -e "import {study} from './scripts/physics.mjs'; for (const lane of study(41)) console.log(lane.at(-1).x)"
```

- `study(id, fps)` returns two four-second arrays for a numbered experiment, with a 0.4 s opening hold. Use 24, 30, 60 or 120 fps. Use `playlist` for the gallery order and `byId.get(id)` for metadata. ID 34 moved to `speed-in-motion` 01B. The scripted studies isolate a mechanism. They use analytic or staged paths and a forward difference over 1/120 s. A correction can produce a discontinuity. The arrow compresses magnitude for visibility.
- `createPlayer()` initializes the playable sandbox. `tick(state, {axis, press, hold, down}, params, course)` advances one 1/120 s tick in place. Press is an edge, hold is a level. Start from a copy of one of the six presets. Courses are Flat, Pass, Gaps and Park.
- The sandbox is a side-view height-field controller with a foot support probe. It implements free movement, timed jumps, release cuts, air steering and drag, falling, basic slope following, edge grace, buffering and restitution. It is not a full collision solver. Walls, lifts, arbitrary steps and corner rescues are separate studies and recipes. It contains no 3D engine adapter.
- In the sandbox, use a flat full jump from rest to verify height. For distance, reach top speed first. On a slope the plotted foot height is world elevation. Compare displacement relative to takeoff when interpreting a peak. Values in the sandbox and scripted clips can differ.
