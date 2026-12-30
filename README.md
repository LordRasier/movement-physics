# ![Movement Physics by LordRasier. The cube hero follows a dotted jump arc between alpine ramps.](media/banner.png)

**Movement Physics** is a Codex skill for measuring and tuning character movement in 2D and 3D games. Give players predictable stops and landings while preserving the jump, run-up and momentum that define your game.

**[Install](#installation)** · [Prompts](#usage) · [Gallery](#motion-studies) · [Offline studio](demo/index.html) · [v1.0.0](CHANGELOG.md)

## Showcase

### Same speed, different landing

[![Two cube pilots leave the same ramp with a level exit and a tangent exit. Watch the four movement comparisons.](media/ramp-launch.gif)](media/Movement-Isolation.mp4)

Both pilots reach the crest at **9.4 body heights per second**. The pilot on the left leaves horizontally. The pilot on the right keeps the ramp angle and rises almost one body height above the crest. Watch the velocity arrow as each pilot leaves the ramp. Match the run-up in your own controller and compare where each exit lands.

[Watch all four comparisons · 16 seconds · 60 fps](media/Movement-Isolation.mp4)

### Alpine Relay

[Download the playable platformer](demo/alpine-relay.html) · [Controls and measured results](examples/alpine-relay/README.md) · [Source files](examples/alpine-relay)

Open the downloaded HTML file in a browser. Start with **1** for the original controller, then **2** for the tuned one. Move with the arrow keys and jump with Space. Try to stop at the first sign. Both controllers reach the same top speed, but the stopping distance drops from **2.25 to 0.375 body heights**.

**Replay A/B** runs your inputs on both controllers. Try **Late edge jump** to see a press arrive 75 ms after support loss. Then try **Full course · A timing** to see the tradeoff. The tuned controller comes down sooner, so a successful takeoff in A can fall short in B.

[![The same late press leaves the original pilot below the ledge while the tuned pilot clears it.](media/alpine-relay.png)](demo/alpine-relay.html)

## Features

| Developer question | What the skill helps you measure and tune |
| --- | --- |
| Why do I overshoot a stop? | Compare coasting and counterinput, then measure the stopping distance with a [ground movement replay](skills/movement-physics/references/ground.md). |
| Can I shorten the fall without changing the jump peak? | Set [jump height and rise time](skills/movement-physics/references/jump.md), then adjust [descent gravity and air control](skills/movement-physics/references/air.md). |
| Why does the player leave this slope? | Check support at the crest and compare [ground snapping, the angle limit and ramp exits](skills/movement-physics/references/slopes.md). |
| Which near misses should the controller accept? | Test both edges of the [late-jump and input-buffer windows](skills/movement-physics/references/precision.md), then check whether corner assistance keeps the body clear. |
| How much speed carries into the next move? | Measure [velocity inherited from platforms](skills/movement-physics/references/platforms.md) and test whether [landing grip or a rebound](skills/movement-physics/references/impact.md) changes the route. |

## Installation

<a name="install"></a>

1. Copy the [movement-physics folder](skills/movement-physics) into `~/.codex/skills/`.
2. Check that `~/.codex/skills/movement-physics/SKILL.md` exists. Keep the `references` and `scripts` folders beside it. The optional numerical examples use Node.
3. Start a new Codex session in your game project and try a prompt below.

## Usage

Give the skill a reproducible input sequence, a measurement target and a behavior you want to preserve.

### Diagnose an overshot landing

```text
$movement-physics In my 2D platformer I overshoot a ledge when I release
Right in the air, but turn too slowly when I press Left. Keep jump height
and rise time fixed. Replay each input separately and measure the landing
position and how long it takes to reverse.
```

**Expected result** · The release and reversal replays show separate measurements for neutral drag and air steering. Both replays preserve the original jump height and rise time.

### Preserve intentional ramp launches

```text
$movement-physics My 3D controller briefly loses contact at the start
of a downhill slope. Preserve intentional launches at ramp crests.
Replay the same approach just below and above the walkable angle limit
and log grounded state and exit velocity on each physics tick.
```

**Expected result** · A trace shows where the character follows a walkable slope and where it detaches. The launch replay confirms that the ramp still produces upward exit velocity.

## Documentation

The [skill entry](skills/movement-physics/SKILL.md) covers **40 techniques across seven families** plus four integration circuits. Use the [diagnosis guide](skills/movement-physics/references/diagnose.md) to find the first divergent tick, the [design guide](skills/movement-physics/references/design.md) for profiles and equations, and the [controller protocol](skills/movement-physics/references/controller.md) for tick order and test cases.

[Study tour](skills/movement-physics/references/study.md) · [Recorded Unity replay](demo/unity-replay.html) · [Overview video](media/Movement-Physics.mp4) · [Blender scenes](examples/Movement-Physics.blend) · [Sources](skills/movement-physics/references/sources.md) · [Release notes](CHANGELOG.md)

### Motion studies

Browse the 44 comparisons below or use the [offline studio](demo/index.html) to seek, filter by family and play at quarter speed.

<details>
<summary><strong>Read the motion overlays and start with four basic comparisons</strong></summary>

One H is the standing height of the pilot. A is amber and B is lime. The dots sample travel, the arrow indicates velocity with compressed length, and the plot follows a common four-second clock. Some pairs change the input, some change the controller, and the final four combine rules. In a side view the upper edge of the light strip is the support surface. A moving deck has an amber lip. Study 04 shows lateral drift from above and keeps its lane markings. The interactive player supports seeking and quarter-speed playback.

#### Start here

| 06 · Parabolic Jump | 12 · Asymmetric Gravity |
| --- | --- |
| ![1.20 H peak vs 2.70 H peak](media/gallery/06-Parabolic-Jump.gif) | ![Same gravity vs Faster descent](media/gallery/12-Asymmetric-Gravity.gif) |
| Hold rise time fixed and compare peak height. | Keep the ascent and shorten the fall. |
| **21 · Ramp Launch** | **35 · Bounce & Restitution** |
| ![Follow crest vs Keep tangent](media/gallery/21-Ramp-Launch.gif) | ![No rebound vs Restitution 0.68](media/gallery/35-Bounce-Restitution.gif) |
| Follow the upward velocity at the crest. | Compare rebound heights after the same drop. |

The next sections continue the same viewing order. Filtering the studio by family includes all members, even the opening examples.

</details>

<details>
<summary><strong>Jump mechanics</strong></summary>

#### 07 · Variable Jump Height

Release jump during ascent. Only the second controller cuts the remaining upward speed.

![Full arc vs Release early](media/gallery/07-Variable-Jump-Height.gif)

#### 08 · Charged Jump

Build launch strength before leaving the ground. Compare the two release times.

![Tap vs Hold 0.60 s](media/gallery/08-Charged-Jump.gif)

#### 09 · Running Jump

The same approach speed adds vertical lift only in the second lane.

![Fixed takeoff vs Run-up boost](media/gallery/09-Running-Jump.gif)

#### 10 · Double Jump

Press again just after the apex. The extra jump restores upward speed once.

![Second press ignored vs Second impulse](media/gallery/10-Double-Jump.gif)

#### 11 · Wall Jump

Jump into the wall. Watch the change in vertical speed and direction at contact.

![Contact only vs Kick away](media/gallery/11-Wall-Jump.gif)

</details>

<details>
<summary><strong>Air and fall</strong></summary>

#### 13 · Fast Fall

Press down after the top of the arc to accelerate the remaining descent.

![No down action vs Down after peak](media/gallery/13-Fast-Fall.gif)

#### 14 · Terminal Velocity

Drop from the same height. Look for the flat section of the falling speed curve.

![Uncapped vs 3.2 H/s limit](media/gallery/14-Terminal-Velocity.gif)

#### 15 · Apex Hang

Reduce gravity only near the top. Compare time spent near peak height.

![Uniform gravity vs Half gravity at peak](media/gallery/15-Apex-Hang.gif)

#### 16 · Gliding

Hold glide to trade descent speed for horizontal range. Release to resume falling.

![Free fall vs Hold glide](media/gallery/16-Gliding.gif)

#### 17 · Air Control

Hold left during flight. Notice when horizontal speed crosses zero.

![Weak steering vs Strong steering](media/gallery/17-Air-Control.gif)

#### 18 · Apex Control Boost

Apply the same short turn near the peak. Only steering gain changes.

![Uniform steering vs Extra apex steering](media/gallery/18-Apex-Control-Boost.gif)

#### 41 · Air Friction

Release right in midair without reversing. Compare horizontal coast and landing position.

![No air drag vs Neutral drag](media/gallery/41-Air-Friction.gif)

</details>

<details>
<summary><strong>Slopes and ramps</strong></summary>

#### 19 · Slope Acceleration

Travel down then uphill. Watch ground speed increase and decrease with the grade.

![Constant pace vs Gravity on slope](media/gallery/19-Slope-Acceleration.gif)

#### 20 · Ground Snapping

Cross the start of a descent. Follow the gap beneath the pilot, then check contact.

![Free at the lip vs Follow the slope](media/gallery/20-Ground-Snapping.gif)

#### 22 · Slope Limit

Approach a 45 degree incline. Compare stopping at its foot with walking up it.

![30 degree limit vs 55 degree limit](media/gallery/22-Slope-Limit.gif)

#### 23 · Slope Sliding

Release the controls on a slope. Check whether gravity overcomes the available grip.

![Static grip vs Slide at rest](media/gallery/23-Slope-Sliding.gif)

#### 24 · Surface-Normal Jump

Apply an equal impulse along two different directions on an inclined surface.

![World up vs Surface normal](media/gallery/24-Surface-Normal-Jump.gif)

#### 25 · Step Handling

Walk into a short step without jumping. A taller step tests the upper limit.

![0.18 H limit vs 0.45 H limit](media/gallery/25-Step-Handling.gif)

</details>

<details>
<summary><strong>Landings</strong></summary>

#### 36 · Landing Recovery

Hold right on touchdown. Watch how long steering stays locked after impact.

![Immediate run vs 0.48 s recovery](media/gallery/36-Landing-Recovery.gif)

#### 37 · Landing Brake

Reverse at touchdown. Compare the distance traveled past the landing point.

![Normal traction vs Grip on reversal](media/gallery/37-Landing-Brake.gif)

</details>

<details>
<summary><strong>Precision</strong></summary>

#### 26 · Coyote Time

Press jump 75 ms after walking off. The second lane accepts one late press.

![No grace vs 100 ms grace](media/gallery/26-Coyote-Time.gif)

#### 27 · Jump Buffering

Press jump about 75 ms before landing. Only the second lane queues the command.

![Discard early press vs 120 ms buffer](media/gallery/27-Jump-Buffering.gif)

#### 28 · Head Corner Correction

Graze the underside of a block. A small sideways correction keeps the ascent clear.

![Head blocked vs Nudge clear](media/gallery/28-Head-Corner-Correction.gif)

#### 29 · Ledge Assistance

Fall just short of the ledge. A bounded upward correction rescues the landing.

![Near miss vs Catch the lip](media/gallery/29-Ledge-Assistance.gif)

#### 30 · Corner Clipping

Brush the platform corner on ascent. Forgive only the rising foot, then land on top.

![Full foot block vs Toe clearance](media/gallery/30-Corner-Clipping.gif)

#### 31 · Semi-Solid Assistance

Hold jump just shy of clearing a one-way platform. Compare final support height.

![Below surface vs Assist through top](media/gallery/31-Semi-Solid-Assistance.gif)

#### 32 · Ledge Protection

Approach a drop while crouched. Limit motion before the feet lose support.

![Walk off vs Hold crouch](media/gallery/32-Ledge-Protection.gif)

#### 33 · Wall Jump Forgiveness

Jump away just before reaching a wall. The second lane accepts a narrow gap.

![Contact required vs 0.15 H margin](media/gallery/33-Wall-Jump-Forgiveness.gif)

</details>

<details>
<summary><strong>Moving platforms</strong></summary>

#### 38 · Platform Carry

Leave the controls neutral on a moving deck. Compare world motion with relative motion.

![No transport vs Ride the deck](media/gallery/38-Platform-Carry.gif)

#### 39 · Velocity Inheritance

Jump while the deck is moving. Watch how much horizontal speed survives detachment.

![Release at rest vs Inherit platform speed](media/gallery/39-Velocity-Inheritance.gif)

#### 40 · Lift Momentum Storage

Jump 75 ms after the platform stops. Retain the last support speed for a brief window.

![Immediate expiry vs 120 ms memory](media/gallery/40-Lift-Momentum-Storage.gif)

</details>

<details>
<summary><strong>Ground movement</strong></summary>

#### 01 · Ground Acceleration

Compare the distance covered before the pilot reaches cruising speed.

![Instant speed vs 0.75 s ramp](media/gallery/01-Ground-Acceleration.gif)

#### 02 · Ground Friction

Release right at the flag. Watch how far the pilot coasts without input.

![Long coast vs High friction](media/gallery/02-Ground-Friction.gif)

#### 03 · Active Braking

Tap left while moving right. Compare the stopping distance before reversing.

![Coast vs Counterinput](media/gallery/03-Active-Braking.gif)

#### 04 · Lateral Drift

Plan view. Follow the offset from the centerline through a change of direction.

![High grip vs Low grip](media/gallery/04-Lateral-Drift.gif)

#### 05 · Momentum Preservation

Leave the ground with the same run-up. Measure horizontal drift during the jump.

![Reset on takeoff vs Keep horizontal speed](media/gallery/05-Momentum-Preservation.gif)

</details>

<details>
<summary><strong>Integration circuits</strong></summary>

#### 42 · Precision Platformer

Chain a late jump from the edge into an early press on the next landing.

![Strict timing vs Grace and buffer](media/gallery/42-Precision-Platformer.gif)

#### 43 · Momentum Runner

Carry downhill speed through the climb and let the ramp set the takeoff velocity.

![Constant pace vs Build and launch](media/gallery/43-Momentum-Runner.gif)

#### 44 · Heavy vs Light

Compare two profiles with the same approach. Watch airtime, peak height and impact.

![Heavy vs Light](media/gallery/44-Heavy-vs-Light.gif)

#### 45 · Dynamic Playground

Ride the moving deck, jump with its speed, then use the landing pad to bounce.

![Static takeoff vs Carry and bounce](media/gallery/45-Dynamic-Playground.gif)

</details>

<details>
<summary><strong>Start with a test in the offline studio</strong></summary>

### Start with a test

Open the downloaded [offline studio](demo/index.html) in a browser that supports H.264. The complete HTML file contains the [44 individual clips](media/clips) and the playable lab. No server or network connection is required.

1. Play **06 · Parabolic Jump**, **12 · Asymmetric Gravity**, **21 · Ramp Launch** and **35 · Bounce & Restitution** in order. Use Next to move through the four comparisons.
2. Switch to **Playable lab**, choose **Precise** on **Flat**, and hold Space to jump. Set a different jump height while keeping rise time fixed. Observe the peak and predicted launch speed.
3. Switch to **Gaps**. Try a late jump with and without the coyote window. Compare early and late presses separately.
4. Watch **41 · Air Friction**. Release the direction in the lab, then try turning against your motion. Tune neutral drag and air steering independently.

Move with the arrow keys or A/D. Hold Space for a full jump, tap for a short arc and hold down for a faster descent. Press R to restart. On touchscreens, hold the on-screen buttons. Click the track after editing a slider to return keyboard focus. Preset buttons restore all eleven settings. The X reading beside the height plot gives your horizontal position in standing heights (H).

</details>

<details>
<summary><strong>Inspect the recorded Unity controller comparison</strong></summary>

### Unity controller test

[Open the recorded comparison](demo/unity-replay.html) after downloading the HTML file. Select column **12** to compare the same 200 ms run-up in an existing Unity 2D prototype. The original capsule clips the underside of the first platform. The tuned controller checks for clearance, slides past the corner and lands on top.

| Controller | Successful takeoff timings |
| --- | ---: |
| Original | 11 / 17 |
| Tuned with corner correction disabled | 12 / 17 |
| Tuned with the original jump height calculation | 14 / 17 |
| Tuned | 14 / 17 |

The sweep delays takeoff from 0 to 16 physics steps at 60 Hz. Both versions finish the three-platform climb with the same inputs. These results describe a single room. The replay contains recorded movement data and a schematic view of the geometry. It runs offline without the Unity project.

For a closer look, compare [06 Parabolic Jump](skills/movement-physics/references/jump.md), [26 Coyote Time and 28 Head Corner Correction](skills/movement-physics/references/precision.md). Run `node tests/unity-replay.cjs` with Playwright and Chrome to check the viewer.

</details>

<details>
<summary><strong>Find the film timecodes and measured comparisons</strong></summary>

| Start | Experiment | What to watch |
| --- | --- | --- |
| 0:00 | [Braking](skills/movement-physics/references/ground.md) | Reverse input stops forward motion in 1.76 body heights. Coasting takes 5.79. |
| 0:04 | [Jump timing](skills/movement-physics/references/precision.md) | A press arrives 75 ms after leaving the edge. A second press arrives just before landing. |
| 0:08 | [Ramp launch](skills/movement-physics/references/slopes.md) | The direction of the exit velocity changes the landing point. |
| 0:12 | [Moving supports](skills/movement-physics/references/platforms.md) | Both pilots inherit motion from a rotating deck. One settles on a rising pad and the other rebounds. |

</details>

<details>
<summary><strong>Check the scope of the lab and the presentation handoff</strong></summary>

### Scope

The clips are scripted comparisons. The **playable 2D lab** uses a live 120 Hz height-field controller with six handling profiles and four tracks. It exercises a subset of the rules. Wall, lift and corner cases have dedicated studies. The 3D material covers controller design and testing. There is no engine-specific runtime integration.

#### Movement and presentation

Use Movement Physics for actual acceleration, friction, stopping distance and lateral drift (01–04). Use **Speed in Motion** 08 for skid marks and other cues on that recorded path. The former **34 · Impact Absorption** moved to Speed in Motion **01B**, a visual variation of Stretch. The remaining study IDs are stable. A physical rebound stays here as 35.

</details>

<details>
<summary><strong>Rebuild and verify the Blender studies</strong></summary>

### Reproduce the studies

Use Node 24, Blender 5.2, Python 3 and FFmpeg with H.264 and GIF support. Run from the repository root with the executables on PATH. Choose new output paths for the Blender build and cover. Windows system fonts match the included images. Blender's built-in face is the fallback.

```sh
node --test tests/physics.test.mjs tests/contract.test.mjs
node tools/export.mjs traces.json
blender -b --factory-startup -noaudio --python-exit-code 1 -P tools/build.py -- traces.json studies.blend
blender -b --factory-startup -noaudio --python-exit-code 1 studies.blend -P tests/check_blend.py -- traces.json
blender -b --factory-startup -noaudio --python-exit-code 1 studies.blend -P tools/render.py -- frames
python tools/encode.py frames encoded traces.json
node tools/pack.mjs encoded/Clips studio.html
blender -b --factory-startup -noaudio --python-exit-code 1 -P tools/cover.py -- cover.png
```

To use the included clips directly, run `node tools/pack.mjs media/clips studio.html`. To check the existing Blender project, substitute `examples/Movement-Physics.blend` for `studies.blend` in the validation command.

For a shorter preview, append space-separated study IDs to the build command. Append frame numbers after the output directory in the render command for stills. The full build contains 44 editable scenes at 896 × 840, 30 fps, with native keyframes, color materials and lettering converted to meshes. For optional browser verification, make Playwright available to Node with Chrome installed, then run `node tests/browser.cjs studio.html`.

</details>

<details>
<summary><strong>Read the design references and credits</strong></summary>

### Design references

The movement breakdown draws on [Game Maker’s Toolkit](https://www.youtube.com/watch?v=yorTG9at90g&t=192s), [David Strachan](https://www.davetech.co.uk/gamedevplatformer), [Maddy Thorson](https://www.maddymakesgames.com/articles/celeste_and_forgiveness/index.html) and [Kyle Pittman](https://media.gdcvault.com/gdc2016/Presentations/Pittman_Kyle_BuildingBetterJump.pdf). The [source guide](skills/movement-physics/references/sources.md) connects each idea to the studies. The profiles and animated comparisons use original values and the LordRasier alpine pilot.

</details>

## License

© 2026 **LordRasier** · [MIT License](LICENSE)
