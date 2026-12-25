/* LF6 stage */
const GFX = makeGFX({ floors: [], feet: [SB, BN, PA], blobs: [{ o: POP, r: 1.5 }] });
Object.assign(LOOKS, { beach: { ...LOOKS.warm, key: 1.75, keyC: "#fff0cc", fillC: "#8ad4ff", hemi: 0.55, rimA: 45, rimAC: "#ffe8b0", rimB: 45, rimBC: "#9ae0ff", bS: 0.2, expo: 0.86 }, shade: { ...LOOKS.night, key: 0.5, keyC: "#a8c0ff", fillC: "#5a7ad0", hemi: 0.36, rimA: 60, rimAC: "#8ab0ff", rimB: 60, rimBC: "#8ab0ff", bS: 0.2, expo: 0.9 }, dusk: { ...LOOKS.warm, key: 1.3, keyC: "#ffb070", fillC: "#b08aff", hemi: 0.42, rimA: 100, rimAC: "#ff9a5a", rimB: 80, rimBC: "#ff8ab0", bS: 0.3, expo: 0.92 } });
const SKYC = [new THREE.Color("#ffffff"), new THREE.Color("#4a5c94"), new THREE.Color("#ffb890")];
function light(a, b, k, rev, focus = [0, 0]) { setScene("hq", K(0, 0, 0)); scene.background.set("#8ad4f4"); scene.fog.color.set("#bfe8f4"); scene.fog.near = 40; scene.fog.far = 140; tvGlow.intensity = 0; RAYS.on = false; const L = GFX.look(a, b, k); const w = (n) => n === "shade" ? 1 : n === "dusk" ? 2 : 0; KT.sky.material.color.copy(SKYC[w(a)]).lerp(SKYC[w(b || a)], k);
  key.position.copy(rev ? K(-6, 11, -4) : K(-6, 12, 9)); key.target.position.copy(K(focus[0], 0, focus[1])); key.target.updateMatrixWorld(); const q = 9; Object.assign(key.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 0.5, far: 36 }); key.shadow.camera.updateProjectionMatrix();
  for (const [l, x] of [[rimA, -5.5], [rimB, 5.5]]) { l.position.copy(K(x, 5.0, rev ? 5 : -3.4)); l.target.position.copy(K(-x * 0.1, 1.2, rev ? -2 : 1)); l.target.updateMatrixWorld(); l.distance = 17; l.angle = 0.8; }
  DOF.aperture = 0.002; DOF.maxblur = 0.003; return L; }
const CAPC = { ki: "#b8ffb0" };
