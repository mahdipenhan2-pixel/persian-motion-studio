# BLENDER TEST 001

A single 5-second test shot (540x960, 30 fps) to see whether free 3D (Blender + Cycles on CPU) can reach the
look of the stick-figure reference: a warm apartment at night, a table covered in cash, she jumps for joy,
he straightens up from the table and stares at her. The speech bubble ("Babe... we're RICH!") is added afterwards.

- `scene.py` builds everything from code (no downloaded assets): room, brick wall, window, table, cash, lamp,
  lights, two stick figures (black with an orange fresnel rim), camera push-in with depth of field.
  The animation is keyframed per frame (springs for follow-through, 2-bone IK for arms and legs).
- `.github/workflows/blender-test-001.yml` renders on GitHub-hosted runners (free for this public repo),
  split into 5 parallel chunks, then encodes the MP4 and pushes it to the branch `blender-test-001-delivery`.
- Only this branch triggers it. `main`, the NFP core and all existing engines are untouched.

Offline pose check without Blender: run `scene.py` with a mocked `bpy` and `POSE_DUMP=pose.json`; the script
then writes the joint positions instead of rendering.
