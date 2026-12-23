/* HappyHop Friends — EP15 upgrade (reusable): helium balloons on strings. Pure function of time (frames render in any order).
   const BL = makeBalloons(THREE, scene);
   const b = BL.add({ color: "#ff5a7a", r: 0.16, len: 0.9, anchor: (t) => V3, seed: 1, lag: 0.25, popAt: 99, show: (t) => bool, free: (t) => V3|null });
     anchor(t): where the string is held (hand, pole, banner corner). free(t): if it returns a point, the balloon flies there (string trails below).
   b.top(t) -> V3 balloon centre (after BL.update), b.knot(t) -> V3 bottom of the balloon
   BL.update(t, wind V3) once per frame, after characters are posed. */
export function makeBalloons(THREE, scene, opt = {}) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI;
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const sphereG = new THREE.SphereGeometry(1, 28, 20); { const P = sphereG.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); const k = y < 0 ? 1 - 0.28 * y * y : 1; P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); P.setY(i, y * (y < 0 ? 1.18 : 1.02)); } sphereG.computeVertexNormals(); }
  const knotG = new THREE.ConeGeometry(0.16, 0.22, 10); knotG.translate(0, -0.11, 0);
  const strM = new THREE.MeshStandardMaterial({ color: "#f4f0e8", roughness: 0.7 });
  const list = [];
  const api = {
    add(o) { const g = new THREE.Group(); scene.add(g); const m = new THREE.MeshPhysicalMaterial({ color: o.color || "#ff5a7a", roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.4, sheenColor: new THREE.Color("#ffffff"), emissive: o.color || "#ff5a7a", emissiveIntensity: 0.08 });
      const body = new THREE.Mesh(sphereG, m); body.castShadow = true; g.add(body); const knot = new THREE.Mesh(knotG, m); knot.position.y = -1.16; body.add(knot);
      const str = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(), V(0, 1, 0)), 12, 0.004, 4), strM); scene.add(str);
      const b = { o, g, body, str, m, r: o.r || 0.16, len: o.len || 0.9, seed: o.seed || list.length + 1, lag: o.lag ?? 0.25, cur: V(), kn: V() };
      b.top = () => b.cur.clone(); b.knot = () => b.kn.clone(); list.push(b); return b; },
    update(t, wind = V()) {
      for (const b of list) { const o = b.o; const on = o.show ? o.show(t) : true; const pop = o.popAt !== undefined && t >= o.popAt; b.g.visible = on && !pop; b.str.visible = on && !(pop && t > o.popAt + 0.6); if (!on) continue;
        const s = b.seed, a = o.anchor(t), aL = o.anchor(Math.max(0, t - b.lag)); const fr = o.free ? o.free(t) : null;
        const sway = V(Math.sin(t * 1.3 + s * 2.1) * 0.08 + wind.x * 0.06, Math.sin(t * 1.9 + s) * 0.02, Math.cos(t * 1.1 + s * 1.7) * 0.08 + wind.z * 0.06);
        let top; if (fr) top = fr.clone(); else { top = aL.clone().add(V(0, b.len + b.r * 1.2, 0)).add(sway); const d = top.clone().sub(a); if (d.length() > b.len + b.r * 1.2) top = a.clone().addScaledVector(d.normalize(), b.len + b.r * 1.2); }
        const sq = 1 + 0.03 * Math.sin(t * 2.3 + s); b.g.position.copy(top); b.g.scale.set(b.r / sq, b.r * sq, b.r / sq); const tilt = top.clone().sub(a); b.g.rotation.set(Math.atan2(tilt.z, tilt.y) * 0.35, 0, -Math.atan2(tilt.x, tilt.y) * 0.35);
        if (pop && t < o.popAt + 0.6) { b.g.visible = false; }
        b.cur.copy(top); b.kn.copy(top).add(V(0, -b.r * 1.38, 0));
        const end = fr && !o.anchorWhenFree ? b.kn.clone().add(V(Math.sin(t * 3 + s) * 0.1, -b.len, Math.cos(t * 2.6 + s) * 0.1)) : a; const strEnd = pop ? b.kn.clone().add(V(0, -b.len * Math.min(1, (t - o.popAt) * 2), 0)) : end;
        const mid = b.kn.clone().lerp(strEnd, 0.5).add(V(Math.sin(t * 2.1 + s) * 0.05 - wind.x * 0.02, -0.04, Math.cos(t * 1.7 + s) * 0.05 - wind.z * 0.02));
        b.str.geometry.dispose(); b.str.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(b.kn.clone(), mid, strEnd), 12, 0.004, 4); }
    },
    list };
  return api;
}
