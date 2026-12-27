# Sources and scope

The catalog, numeric settings, diagrams and test scenes are original design work. The links below document underlying ideas. They do not establish a universal technique count, preferred controller or transferable constants.

## Design and measurement

- [Game Maker’s Toolkit, Why Does Celeste Feel So Good to Play?](https://www.youtube.com/watch?v=yorTG9at90g&t=192s) — compare acceleration, top speed and stopping at 1:36–3:09. At 3:12–4:25 separate height, rise, peak and descent. Around 4:34 distinguish air friction from steering. Use 9:28–11:50 for intent and 13:34–15:23 for iteration between a test room and the level. This informs 01–03, 06, 12, 15, 17, 26–33 and 41.
- [Platformer Toolkit](https://gmtk.itch.io/platformer-toolkit) — interactive comparison of controller parameters. Inspiration for the empty-room workflow and the independent lab controls.
- [David Strachan, platformer design](https://www.davetech.co.uk/gamedevplatformer) — visual demonstrations of small movement and collision adjustments. Compare variable height, apex, landing and edge cases in 07, 09, 14–15, 18, 26–32 and 37.
- [Kyle Pittman, Building a Better Jump](https://media.gdcvault.com/gdc2016/Presentations/Pittman_Kyle_BuildingBetterJump.pdf) — derive a launch from height and timing targets. See 06–09 and 12.
- [Maddy Thorson, Celeste & Forgiveness](https://www.maddymakesgames.com/articles/celeste_and_forgiveness/index.html) — developer account of input grace, buffering, peak gravity, corner correction, wall-jump tolerance and lift momentum. See 15, 26–28, 33 and 39–40.

## Controller details

- [Catlike Coding, Surface Contact](https://catlikecoding.com/unity/tutorials/movement/surface-contact/) — ground probes, surface normals, snap conditions and slope transitions, especially 19–25.
- [Godot CharacterBody2D](https://docs.godotengine.org/en/stable/classes/class_characterbody2d.html) — inspect the project version for floor angle, snap distance, slope behavior and platform leave policy. Relevant to 20–23 and 38–40.
- [Unity Character Controller](https://docs.unity3d.com/Manual/class-CharacterController.html) — controller shape, slope limit and step offset. Compare 22 and 25 before introducing extra logic.
- [Box2D simulation](https://box2d.org/documentation/md_simulation.html) — contact response, friction, restitution and low-speed behavior for 35.
- [Slow Rush, Adding Platforming](https://www.slowrush.dev/news/adding-platforming/) — a worked account of unit conversion, jumps and timer-based assists.
- [Jump King](https://store.steampowered.com/app/1061090/Jump_King/) and [Corgi Engine character abilities](https://corgi-engine-docs.moremountains.com/character-abilities.html) — examples of the charged-jump and gliding design spaces. The formulas in 08 and 16 are illustrative.

Check the target engine release and actual controller before relying on defaults. The four circuits are authored tests for interactions, not reconstructions of any particular game.
