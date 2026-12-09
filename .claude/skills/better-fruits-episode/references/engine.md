# Engine API (shared head of heist.js / ep2.js)

## Setup
- `W=1080, H=1920, DUR=30`; `?scale=` sets render scale; `?t=` renders one frame; `?play=1` plays live; `?cam=x,y,z,lx,ly,lz` overrides the camera.
- The page must expose `window.renderAt(t)`, `window.frameData()` (JPEG dataURL of the output canvas) and `window.ready = true`. `capture.js` relies on these.
- The renderer draws into a WebGL canvas; `renderAt` copies it onto a 2D canvas `out` (`octx`) and draws the HUD there (vignette, captions, stars, minimap).

## Helpers
`V(x,y,z)`, `clamp`, `seg(t,a,b)` (0..1 over a window), `ss` smoothstep, `eio` ease-in-out, `eo` ease-out, `lerp`, `lerpV`, `wob(u,f,d)` damped wobble (overshoot/settle), `noise1` (camera shake), `mat()` physical material, `fabric()` hoodie cloth, `mesh()`, `canvasTex(w,h,draw)` for any text/screen/sign, `smoothProfile` + LatheGeometry for heads/bodies, `sweep(curve,steps,radial,rFn)` for tubes (banana, leaves, palm trunks), `rbox` rounded box (cars, furniture), `neonSign(text,color)`.

## Characters
`const SB = buildStrawberry(), BN = buildBanana(), PA = buildPineapple();` each is a `Char`:
- hierarchy `root → hips → torso → neck → head`; set `root.position/rotation`, `hips.position.y`, `torso.rotation`, `head.rotation`.
- arms: `c.arms[i].target` / `.pole` in torso space (2-bone IK), `.point = true` shows the pointing finger, `.fistRoll`. Helper `arms(c, l, r, pl, pr)`.
- legs: `c.legs[i].foot` in root space, `.pitch`, `.yaw`. Helpers `standLegs`, `sitLegs`, `runLegs(c,u,amp)`.
- `c.setFace({open, slant, lx, ly, glow, brow, browY, mouth:'angry'|'grin'|'yell', mw, mo})`.
- controller: `c.controller`, `c.ctrlHeld`, `c.oneHand`, `c.ctrlHidden`.
- Order per frame: anim functions set targets → `scene.updateMatrixWorld(true)` → `c.update()` (solves IK).
- `placeIn(c, parent, x,y,z, ry)` reparents a character (e.g. into the car), `fistW(c,i)` = world hand position.
- Tug-of-war / handing objects: `setArmWorld` + `handMeet` in ep2.js.

## Sets (location offsets so all live in one scene)
HQ room at origin (`buildSet()`), STREET group at x=100 (`SX`), store INSIDE at x=-100 (`IX`), JUICE bar at x=-200. `setScene(where, focus)` toggles groups and moves the key light + its shadow box to the focus. Sky sphere and sun follow the camera in `renderAt`.

## Props already built
Fruit City street (road, neon buildings with window textures, palms, streetlights, ramp), ELECTRO MART front + keypad canvas, store interior with lasers + pedestal, console box with flaps (`makeBox`, `setFlaps`), `makeCar(body, accent, police)` with wheels/lights/shield, FRUIT PD cops with flashing lights, juice bar (checker floor, counter, stools, menu), giant blender (spinning blade, glow), recipe paper, whiteboard plan, TV, phone.

## Shots and HUD
`shot(t, ts)` returns `{pos, look, where, focus}` per time range; camera shake added in `renderAt`. `overlay(t, ts, where)` draws captions (big italic Inter Black, pop scale), `drawStar` wanted stars, minimap.

## Neon glow (bloom) — added in EP3, reuse in every episode
Copy the `neon glow (bloom)` block from the top of the EP3 tail (EffectComposer + RenderPass + UnrealBloomPass(strength 0.8, radius 0.4, threshold 2.2) + OutputPass, MSAA render target) and the "make neon HDR-bright" traversal before `window.renderAt`; call `composer.render()` instead of `renderer.render()`. Only unlit neon (`MeshBasicMaterial`, `toneMapped:false`, no map ×3.2, signs with a map ×1.25) crosses the threshold, so eyes, teeth and text stay clean. Cars are excluded (headlights glare). `?bloom=0` turns it off for fast previews. Cost: ~+20 % render time.
Per-shot `fov` can be returned from `shot()` (e.g. 48-50 for wide group shots in small rooms).
