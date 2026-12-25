/* light(look a, look b, mix, rev): colours come from LOOKS (gfx_common.js), positions belong to this hotel */
function light(a, b, k, rev, focus = [0, 0]) {
  setScene("hq", K(0, 0, 0)); scene.background.set("#0a0e1c"); scene.fog.color.set("#0a0e1c"); scene.fog.near = 60; scene.fog.far = 120; tvGlow.intensity = 0; RAYS.on = false;
  const L = GFX.look(a, b, k), cold = L.lamp < 0.3 && L.dawn < 0.5; HT.lights(L); { const d = camera.getWorldDirection(V()); HT.setRev(camera.position.z < 6.8 && (d.z > -0.55 || camera.position.z < 5)); }
  key.position.copy(L.dawn > 0.5 ? K(11, 5.6, 7) : cold ? K(10, 8.5, 5.5) : rev ? K(-4, 10, -7) : K(-4.5, 10, 9)); key.target.position.copy(K(focus[0], 0, focus[1])); key.target.updateMatrixWorld(); const q = 8.5; Object.assign(key.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 0.5, far: 34 }); key.shadow.camera.updateProjectionMatrix();
  for (const [l, x] of [[rimA, -5.5], [rimB, 5.5]]) { l.position.copy(K(x, 5.4, rev ? 4 : -4.6)); l.target.position.copy(K(-x * 0.1, 1.2, rev ? -2 : 1)); l.target.updateMatrixWorld(); l.distance = 17; l.angle = 0.8; }
  DOF.aperture = 0.003; DOF.maxblur = 0.004; return L;
}
