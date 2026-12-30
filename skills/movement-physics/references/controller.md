# Controller and replay protocol

## Establish ownership

Inspect axes, gravity, timestep, sampling, collider, controller, moving supports and final velocity writer. Reproduce in place. Trace the ticks bracketing the fault. Ask only for consequential missing evidence.

- Kinematic: sweep or slide once. Check actual displacement and normals. Avoid a second transform write.
- Dynamic: use forces or impulse mΔv for a point mass. Account for solver gravity, friction, constraints and restitution. Preserve collision results.
- Root motion: choose authoritative components. Resolve geometry before foot offsets or squash. Compare intended and actual movement.
- 2D: separate horizontal and vertical in profile, forward and lateral in plan.
- 3D: project camera forward perpendicular to up. Normalize, derive right with project handedness, reuse last valid basis when vertical. Limit combined input to unit length. Test strafing, diagonals, cross slopes, ceiling corners and rotating supports.

## Simulation order

Adapt callbacks to the engine. Document one-tick delays.

1. Queue timestamped edges. Sample axes and new edges through each fixed tick. Expire requests and stale supports.
2. Transport feet by the support transform delta. Test ground, grace, wall or air jumps. On acceptance consume, detach, inherit once and suppress snap.
3. Apply ground drive, air steering or neutral drag. Integrate rise, release cut, apex and fall with limits.
4. Sweep, resolve floor, walls and ceiling, then apply bounded corrections after clearance checks.
5. At landing arbitrate a pending jump before bounce or recovery. Update support, timers, telemetry and pose.

Jump wins over snap. Choose buffered jump versus rebound explicitly. Launch at most once. Count grace from last eligible support and buffer from press. Define inclusive or exclusive deadlines in seconds or simulation ticks. Clear support records on warp, respawn or destruction.

For a moving contact use origin velocity + angular velocity × world offset. On impact subtract pad point velocity, resolve the approaching normal, then restore pad velocity. On departure convert relative velocity to world once, accounting for engine inheritance.

## Verification matrix

- Record tick, edge ID, axes, normal, support ID, foot positions, pre/post velocity, corrections, timers and launch reason. Save stop, cruise and reverse cases.
- Replay timestamps at fixed physics rate across display rates and variable delays. Count lost and duplicate edges.
- Test tap, hold, both sides of late and early windows, neutral, reversal, ceiling, steep incline, seam and blocked landing. Reject shortcuts through solids.
- Predeclare thresholds. Recheck gap extremes, landing space, platform timing and clearance in the level.
- Remove one rule per replay. Keep old parameters and report actual results and pending engine checks.
