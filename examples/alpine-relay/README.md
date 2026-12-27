# Alpine Relay

A playable test of the Movement Physics skill. Open [the offline game](../../demo/alpine-relay.html) in a modern browser. All artwork, level data and simulation code are local.

## How to play

Reach the checkered gate. Two flags save checkpoints, and nine optional shards reward detours. A fall costs time. You keep your shards when you respawn.

| Action | Keyboard |
| --- | --- |
| Move | Left / right arrows or A / D |
| Jump | Space, W or up arrow |
| Drop through an amber platform | Hold down or S and press jump |
| Start fresh in Original or Tuned | 1 or 2 |
| Restart / pause | R / P |

Touch controls support holding a direction while jumping. Use the same course twice, starting with A. Try stopping at the first sign and tapping jump from rest. Then try B. Hold jump for the longer crossings.

**Replay A/B** feeds one input recording into both controllers. The two simulations start at the same spawn. The four short drills share a camera. For the full course, each lane follows its own cube with the same tracking rule. Use the scrubber or change playback speed. Returning to an active run leaves it paused.

The latest run for each mode and best completion times live in memory until the page reloads. Replays keep up to the first 120 seconds per run. The timer starts with the first movement or jump. A recording that ends as one cube finishes can stop before the other reaches the gate.

## Movement Physics diagnosis

The target is precise landings and predictable corrections. The baseline is deliberately loose. Both versions use the same 120 Hz simulation, 6 H/s speed cap, 2.40 H full jump, collision geometry, input bindings, artwork and camera rules. H is the resting height of the cube. Y increases upward from its feet. Cosmetic motion leaves the collision shape unchanged.

Open **Diagnosis** for live measurements and your session results. The following values come from controlled trials in `probe()`. Distances refer to level ground unless a ledge is specified.

| Trial | Original A | Tuned B | Skill IDs |
| --- | ---: | ---: | --- |
| Reach 6 H/s | 500 ms | 150 ms | 01 |
| Coast from top speed | 2.250 H | 0.375 H | 02 |
| Reverse input until stopped | 500 ms | 117 ms | 03 |
| Full jump height | 2.40 H | 2.40 H | 06 |
| 83 ms tap | 2.40 H | 1.18 H | 07 |
| Full jump airtime | 1200 ms | 742 ms | 06, 12 |
| Full-speed jump range | 7.20 H | 4.45 H | 06, 12 |
| Forward speed after 200 ms of opposite input in air | 4.50 H/s | 0.20 H/s | 17 |
| Forward speed after 200 ms of neutral input in air | 5.88 H/s | 4.70 H/s | 41 |
| Press 75 ms after leaving a ledge | Miss | Jump | 26 |
| Press 75 ms before touchdown | Miss | Jump | 27 |

A has long stopping distances and weak midair corrections. B increases ground acceleration, braking, reversal and air steering independently. Changing only the stop rate from 8 to 48 H/s² predicts one sixth of the stopping distance at constant initial speed. The measured slide agrees with that prediction.

A spends 0.60 s in each half of its full jump. B takes 50 ticks to rise and 39 to fall. Releasing jump while rising in B keeps 45% of the remaining vertical speed once. For a late jump, B grants 12 ticks after walking off a ledge. For an early press it queues a jump for 14 ticks. Both limits are inclusive. Deliberate drops suppress ledge grace.

### Replay evidence

- **Late edge jump** puts both cubes off the ledge at tick 145. The jump arrives at tick 154, nine ticks later. This is where acceptance diverges. A falls and B reaches the next ledge.
- **Early landing press** schedules the second press nine ticks before B lands. The flat trial instead schedules each press relative to its own landing to isolate buffering from differences in flight time.
- **Release and stop** lets both controllers accelerate from rest. Their initial speeds match at release, but their positions already differ. Use the controlled slide measurement to isolate braking.
- **Short jump tap** repeats the same ten-tick hold.
- **Full course · shared route** crosses both flags and finishes in both modes with 14 jumps and zero falls. A finishes at tick 2381 and B at tick 2360.
- **Full course · A timing** preserves a successful baseline run. The same inputs fail to finish in B. Its shorter airtime demands later takeoffs on long jumps.

The tests establish physical differences and reachability. Personal preference and ease of learning still require human play. To restore the original handling, select A. The two frozen profiles in `game.mjs` are the only tuning switch.

## Build and verify

Run these commands from `examples/alpine-relay`. The build and simulation tests use Node.js built-ins. Tested with Node.js 24.

```sh
node build.mjs Alpine-Relay.html
node --test tests/*.test.mjs
```

Optional browser checks require a locally resolvable Playwright package and Chrome. Run from the source directory in a writable folder. Screenshots are saved in its parent folder.

```sh
node tests/browser.cjs Alpine-Relay.html
node tests/course.cjs Alpine-Relay.html
```

The first browser check exercises controls, real-time playback, screen sizes, respawn, diagnostics and touch input offline. The second sends keyboard events on a controlled animation clock to complete both routes and test the late press. Neither changes the game state directly.

- `game.mjs` contains the map, controller, collision rules and measurement bench.
- `experiments.mjs` supplies input recordings for replay.
- `art.js` draws the landscape and cube with Canvas 2D.
- `ui.html` and `ui.js` implement the interface and fixed-step loop.
- `build.mjs` combines the source files into one offline page.
