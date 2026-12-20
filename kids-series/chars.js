/* Kids series characters: Lili (frog), Klik (crab), Bob (hamster). Built from the production sheets + JSON specs.
   Y-up, 1 unit = 1 m, Root at (0,0,0) on the ground, every movable part is a Group with its origin at the joint pivot. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const PI = Math.PI;
export const mat = (hex, r = 0.5, m = 0, o = {}) => new THREE.MeshStandardMaterial({ color: hex, roughness: r, metalness: m, ...o });
const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
const grp = (parent, name, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); if (parent) parent.add(g); return g; };
const sph = (r, ws = 32, hs = 24) => new THREE.SphereGeometry(r, ws, hs);
const cap = (r, len, rs = 16) => new THREE.CapsuleGeometry(r, len, 8, rs);
// a limb segment that hangs from its pivot along -Y
const seg = (parent, name, r0, r1, len, m, x = 0, y = 0, z = 0) => { const g = grp(parent, name, x, y, z); const c = mesh(new THREE.CylinderGeometry(r0, r1, len, 18), m, 0, -len / 2, 0); g.add(c); g.add(mesh(sph(r0, 16, 12), m)); return g; };

/* ---------------- LILI — frog, smart inventor (1.05 m) ---------------- */
export function makeLili() {
  const M = { skin: mat("#6AB03A", 0.45), belly: mat("#D7E69C", 0.5), frame: mat("#6B4226", 0.55, 0.05), lens: mat("#E0F7FA", 0.05, 0.1, { transparent: true, opacity: 0.3, depthWrite: false }),
    pack: mat("#8D5524", 0.7), buckle: mat("#B0BEC5", 0.3, 0.8), sclera: mat("#F5D76E", 0.12), pupil: mat("#111111", 0.05), mouth: mat("#5C1B22", 0.75), teeth: mat("#FAF9F6", 0.3), tongue: mat("#E86A7A", 0.6) };
  const root = grp(null, "Root"), P = {};
  const body = P.body = grp(root, "Body", 0, 0.48, 0);
  const pts = []; for (let i = 0; i <= 16; i++) { const k = i / 16, y = -0.19 + k * 0.38; const r = k < 0.12 ? 0.16 * Math.sin((k / 0.12) * PI / 2) * 0.98 + 0.003 : 0.16 - (0.16 - 0.095) * Math.pow((k - 0.12) / 0.88, 1.3); pts.push(new THREE.Vector2(Math.max(0.001, r), y)); }
  const b = mesh(new THREE.LatheGeometry(pts, 40), M.skin); b.scale.set(1.05, 1, 0.95); body.add(b);
  const bel = mesh(sph(0.13), M.belly, 0, -0.04, 0.07); bel.scale.set(0.95, 1.25, 0.68); body.add(bel);
  // backpack
  const bp = P.backpack = grp(body, "Backpack", 0, 0.04, -0.14);
  bp.add(mesh(new RoundedBoxGeometry(0.22, 0.28, 0.14, 4, 0.04), M.pack, 0, -0.02, -0.06));
  bp.add(mesh(new RoundedBoxGeometry(0.16, 0.11, 0.05, 3, 0.02), M.pack, 0, -0.08, -0.14));
  const flap = mesh(new RoundedBoxGeometry(0.21, 0.08, 0.15, 3, 0.03), M.pack, 0, 0.11, -0.065); bp.add(flap);
  bp.add(mesh(new RoundedBoxGeometry(0.06, 0.08, 0.02, 2, 0.008), M.pack, 0, 0.05, -0.145));
  bp.add(mesh(new THREE.BoxGeometry(0.03, 0.025, 0.012), M.buckle, 0, 0.02, -0.158)); bp.add(mesh(new THREE.BoxGeometry(0.025, 0.02, 0.01), M.buckle, 0, -0.06, -0.168));
  for (const s of [-1, 1]) { const st = mesh(new THREE.TorusGeometry(0.115, 0.012, 8, 24, PI * 1.15), M.pack); st.rotation.set(0, PI / 2, PI * 0.42); st.position.set(s * 0.075, 0.05, 0.05); bp.add(st);
    bp.add(mesh(new THREE.BoxGeometry(0.02, 0.02, 0.01), M.buckle, s * 0.075, -0.02, 0.19)); }
  // head
  const head = P.head = grp(body, "Head", 0, 0.22, 0);
  const hd = mesh(sph(0.2), M.skin, 0, 0.06, 0.02); hd.scale.set(1.1, 0.75, 0.85); head.add(hd);
  const jaw = mesh(sph(0.19), M.belly, 0, 0.0, 0.05); jaw.scale.set(1.05, 0.45, 0.82); head.add(jaw);
  for (const s of [-1, 1]) { const bump = mesh(sph(0.095), M.skin, s * 0.11, 0.16, 0.03); head.add(bump); }
  const eye = (name, x) => { const e = grp(head, name, x, 0.165, 0.07); e.add(mesh(sph(0.075), M.sclera)); const pu = grp(e, "Pupil", 0, 0, 0.055); pu.add(mesh(sph(0.03), M.pupil)); pu.add(mesh(sph(0.008, 8, 6), mat("#ffffff", 0.1), 0.01, 0.012, 0.026)); e.userData.pupil = pu; return e; };
  P.eyeL = eye("LeftEye", 0.11); P.eyeR = eye("RightEye", -0.11);
  const gog = P.goggles = grp(head, "Goggles", 0, 0.165, 0.14);
  for (const s of [-1, 1]) { gog.add(mesh(new THREE.TorusGeometry(0.095, 0.014, 12, 40), M.frame, s * 0.11, 0, 0)); const ln = mesh(new THREE.CircleGeometry(0.09, 32), M.lens, s * 0.11, 0, 0.002); ln.castShadow = false; gog.add(ln);
    const tp = mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.24, 8), M.frame, s * 0.205, 0, -0.12); tp.rotation.x = PI / 2; tp.rotation.z = s * 0.12; gog.add(tp); }
  gog.add(mesh(new THREE.TorusGeometry(0.03, 0.01, 8, 16, PI), M.frame, 0, 0.0, 0.0));
  const mo = P.mouth = grp(head, "Mouth", 0, -0.035, 0.14);
  const cav = mesh(new THREE.SphereGeometry(0.15, 32, 16, 0, PI * 2, PI / 2, PI / 2), M.mouth); cav.scale.set(1.05, 0.55, 0.35); cav.rotation.x = 0.0; mo.add(cav);
  const lip = mesh(new THREE.TorusGeometry(0.155, 0.012, 8, 40, PI), M.skin); lip.rotation.z = PI; lip.scale.set(1.02, 0.55, 1); mo.add(lip);
  const tg = mesh(sph(0.07), M.tongue, 0, -0.06, 0.0); tg.scale.set(1.2, 0.35, 0.7); mo.add(tg);
  for (let i = -4; i <= 4; i++) { const t = mesh(new RoundedBoxGeometry(0.024, 0.026, 0.012, 2, 0.006), M.teeth, i * 0.029, -0.012 - 0.0012 * i * i, 0.03 - 0.0009 * i * i); mo.add(t); }
  // arms (3-finger hands)
  const arm = (name, s) => { const a = grp(body, name, s * 0.13, 0.09, 0); a.rotation.z = s * 0.28; const up = seg(a, "Upper", 0.033, 0.03, 0.17, M.skin);
    const fo = seg(up, "Forearm", 0.03, 0.028, 0.15, M.skin, 0, -0.17, 0); fo.rotation.x = -0.25; const hand = grp(fo, "Hand", 0, -0.16, 0);
    hand.add(mesh(sph(0.04), M.skin)); for (let f = -1; f <= 1; f++) { const fg = grp(hand, "Finger", f * 0.022, -0.02, 0.005); fg.rotation.z = f * 0.35; fg.add(mesh(cap(0.011, 0.055), M.skin, 0, -0.035, 0)); fg.add(mesh(sph(0.017, 12, 8), M.skin, 0, -0.07, 0)); }
    a.userData = { up, fo, hand }; return a; };
  P.armL = arm("LeftArm", 1); P.armR = arm("RightArm", -1);
  // legs (webbed 3-toe feet on the ground)
  const leg = (name, s) => { const l = grp(body, name, s * 0.1, -0.16, 0); const th = seg(l, "Thigh", 0.05, 0.04, 0.17, M.skin); th.rotation.z = s * 0.12;
    const sh = seg(th, "Shin", 0.038, 0.03, 0.15, M.skin, 0, -0.17, 0); sh.rotation.z = -s * 0.12; const ft = grp(sh, "Foot", 0, -0.15, 0.0);
    const pad = mesh(sph(0.05), M.skin, 0, -0.0, 0.04); pad.scale.set(1.1, 0.35, 1.5); ft.add(pad);
    for (let f = -1; f <= 1; f++) { const toe = mesh(cap(0.014, 0.07), M.skin, f * 0.04, -0.01, 0.1); toe.rotation.set(PI / 2, 0, -f * 0.35); toe.position.x = f * 0.035 + f * 0.012; ft.add(toe); ft.add(mesh(sph(0.02, 12, 8), M.skin, f * 0.06, -0.01, 0.145)); }
    return l; };
  P.legL = leg("LeftLeg", 1); P.legR = leg("RightLeg", -1);
  root.userData = { P, name: "Lili", height: 1.05 };
  return root;
}

/* ---------------- KLIK — crab, clumsy strongman (0.65 m, low-poly faceted) ---------------- */
export function makeKlik() {
  const M = { shell: mat("#E34227", 0.35, 0.05, { flatShading: true }), tan: mat("#DDA874", 0.6, 0, { flatShading: true }), glove: mat("#F4C430", 0.3, 0.05), cuff: mat("#ffffff", 0.4), white: mat("#FFFFFF", 0.1), pupil: mat("#111111", 0.05), mouth: mat("#4a1418", 0.8), teeth: mat("#FAF9F6", 0.3) };
  const root = grp(null, "Root"), P = {};
  const body = P.body = grp(root, "ShellBody", 0, 0.28, 0);
  const sh = mesh(new THREE.IcosahedronGeometry(0.2, 2), M.shell); sh.scale.set(1.1, 0.7, 0.85); body.add(sh);
  // hexagonal plates on the back of the shell
  const hexG = new THREE.CylinderGeometry(0.06, 0.068, 0.02, 6);
  [[0, 0.13, -0.05], [-0.1, 0.11, -0.03], [0.1, 0.11, -0.03], [0, 0.095, -0.13], [-0.11, 0.06, -0.12], [0.11, 0.06, -0.12], [0, 0.14, 0.04]].forEach(([x, y, z]) => { const h = mesh(hexG, M.shell, x, y, z); h.lookAt(body.localToWorld(new THREE.Vector3(x * 2, y * 3, z * 2))); h.rotateX(PI / 2); body.add(h); });
  const ub = mesh(new THREE.IcosahedronGeometry(0.15, 1), M.tan, 0, -0.07, 0.06); ub.scale.set(1.2, 0.5, 0.85); body.add(ub);
  const mo = P.mouth = grp(body, "Mouth", 0, -0.02, 0.165);
  const cav = mesh(new THREE.SphereGeometry(0.075, 24, 12, 0, PI * 2, PI / 2, PI / 2), M.mouth); cav.scale.set(1.25, 0.9, 0.45); mo.add(cav);
  for (const s of [-1, 1]) mo.add(mesh(new RoundedBoxGeometry(0.028, 0.032, 0.012, 2, 0.006), M.teeth, s * 0.017, -0.017, 0.02));
  const tg = mesh(sph(0.04), mat("#E86A7A", 0.6), 0, -0.05, 0.0); tg.scale.set(1.3, 0.4, 0.8); mo.add(tg);
  const stalk = (name, s) => { const g = grp(body, name, s * 0.09, 0.1, 0.07); g.rotation.z = -s * 0.15; g.add(mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.16, 8), M.shell, 0, 0.08, 0));
    const e = grp(g, "Eye", 0, 0.19, 0); e.add(mesh(sph(0.065), M.white)); const pu = grp(e, "Pupil", 0, 0, 0.045); pu.add(mesh(sph(0.03), M.pupil)); pu.add(mesh(sph(0.008, 8, 6), M.white, 0.01, 0.012, 0.026)); g.userData.pupil = pu; return g; };
  P.eyeL = stalk("LeftEyeStalk", 1); P.eyeR = stalk("RightEyeStalk", -1);
  // claw arms: 2 segments, out and up
  const armBase = (name, s) => { const a = grp(body, name, s * 0.2, 0.02, 0.02); const up = grp(a, "Upper"); up.rotation.z = s * -0.7;
    up.add(mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.1, 7), M.shell, 0, 0.05, 0)); up.add(mesh(new THREE.IcosahedronGeometry(0.038, 0), M.shell));
    const fo = grp(up, "Forearm", 0, 0.1, 0); fo.rotation.z = s * 0.75; fo.add(mesh(new THREE.IcosahedronGeometry(0.035, 0), M.shell)); fo.add(mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.08, 7), M.shell, 0, 0.04, 0));
    a.userData = { up, fo }; return { a, fo }; };
  { const { a, fo } = armBase("RightClawArm", -1); P.clawR = a; const cl = grp(fo, "Claw", 0, 0.08, 0); cl.scale.setScalar(0.85); cl.rotation.z = 0.25;
    const upper = mesh(new THREE.IcosahedronGeometry(0.07, 1), M.shell, 0, 0.09, 0); upper.scale.set(0.75, 1.5, 0.6); cl.add(upper);
    const tip = mesh(new THREE.ConeGeometry(0.035, 0.12, 6), M.shell, -0.035, 0.2, 0); tip.rotation.z = 0.5; cl.add(tip);
    const hinge = P.pincer = grp(cl, "LowerClaw", 0.03, 0.06, 0); hinge.rotation.z = -0.45; const lo = mesh(new THREE.IcosahedronGeometry(0.045, 1), M.shell, 0.02, 0.08, 0); lo.scale.set(0.6, 1.6, 0.6); hinge.add(lo);
    const lt = mesh(new THREE.ConeGeometry(0.025, 0.08, 6), M.shell, 0.03, 0.17, 0); lt.rotation.z = -0.3; hinge.add(lt); }
  { const { a, fo } = armBase("LeftClawArm", 1); P.clawL = a; const gl = P.glove = grp(fo, "BoxingGlove", 0, 0.08, 0); gl.scale.setScalar(0.9); gl.rotation.z = -0.15;
    gl.add(mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.07, 24), M.cuff, 0, 0.02, 0)); gl.add(mesh(new THREE.CylinderGeometry(0.063, 0.063, 0.015, 24), M.glove, 0, 0.055, 0));
    const fist = mesh(new RoundedBoxGeometry(0.17, 0.19, 0.16, 6, 0.075), M.glove, 0, 0.15, 0.0); gl.add(fist);
    const th = mesh(cap(0.032, 0.06), M.glove, -0.075, 0.12, 0.045); th.rotation.z = 0.5; gl.add(th);
    gl.add(mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 16, PI), mat("#d8a418", 0.4), 0, 0.2, 0.08)); }
  // 6 walking legs (3 per side)
  P.legs = [];
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const z = 0.08 - i * 0.08; const l = grp(body, `Leg${s > 0 ? "L" : "R"}${i}`, s * 0.17, -0.06, z); l.rotation.y = s * (i - 1) * -0.35;
    const up = grp(l, "Upper"); up.rotation.z = s * -1.35; up.add(mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.1, 6), M.shell, 0, 0.05, 0));
    const kn = grp(up, "Knee", 0, 0.1, 0); kn.add(mesh(new THREE.IcosahedronGeometry(0.034, 0), M.shell)); kn.rotation.z = s * -1.54;
    kn.add(mesh(new THREE.CylinderGeometry(0.028, 0.008, 0.25, 6), M.shell, 0, 0.125, 0)); l.userData = { up, kn, s, i }; P.legs.push(l); }
  root.userData = { P, name: "Klik", height: 0.65 };
  return root;
}

/* ---------------- BOB — hamster, clumsy leader (0.90 m) ---------------- */
export function makeBob() {
  const M = { fur: mat("#D29B64", 0.85), fur2: mat("#F3DFC1", 0.85), pink: mat("#E8A2A2", 0.65), hat: mat("#F5C71A", 0.22, 0.05), belt: mat("#7A4F2B", 0.6), buckle: mat("#9AA0A6", 0.3, 0.85),
    white: mat("#FFFFFF", 0.1), iris: mat("#4A2E1B", 0.1), pupil: mat("#111111", 0.05), mouth: mat("#4D1519", 0.8), teeth: mat("#FAF9F6", 0.3) };
  const root = grp(null, "Root"), P = {};
  const body = P.body = grp(root, "Body", 0, 0.35, 0);
  const bd = mesh(sph(0.24), M.fur); bd.scale.set(1.05, 1.15, 1.0); body.add(bd);
  const bel = mesh(sph(0.2), M.fur2, 0, -0.02, 0.07); bel.scale.set(0.9, 1.1, 0.9); body.add(bel);
  P.tail = grp(body, "Tail", 0, -0.1, -0.22); P.tail.add(mesh(sph(0.045), M.fur));
  const tb = P.belt = grp(body, "ToolBelt", 0, -0.05, 0);
  const tor = mesh(new THREE.TorusGeometry(0.248, 0.032, 12, 48), M.belt); tor.rotation.x = PI / 2; tor.scale.set(1.04, 1.02, 1); tb.add(tor);
  tb.add(mesh(new RoundedBoxGeometry(0.1, 0.07, 0.03, 2, 0.01), M.buckle, 0, 0, 0.26)); tb.add(mesh(new THREE.BoxGeometry(0.065, 0.04, 0.035), M.belt, 0, 0, 0.262));
  tb.add(mesh(new RoundedBoxGeometry(0.09, 0.11, 0.07, 3, 0.02), M.belt, 0.25, -0.03, 0.06)); tb.add(mesh(new RoundedBoxGeometry(0.08, 0.1, 0.06, 3, 0.02), M.belt, -0.24, -0.03, 0.08));
  // diagonal strap: from the left shoulder (+X) across the chest to the right hip (-X), around the back
  { const pts = []; for (let i = 0; i < 64; i++) { const a = (i / 64) * PI * 2; const d = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)).applyAxisAngle(new THREE.Vector3(0, 0, 1), 0.62);
      const k = 1 / Math.sqrt((d.x / 0.252) ** 2 + (d.y / 0.276) ** 2 + (d.z / (d.z > 0 ? 0.262 : 0.24)) ** 2); pts.push(d.multiplyScalar(k * 1.04)); }
    const st = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, 0.015, 6, true), M.belt, 0, 0.0, 0); body.add(st);
    body.add(mesh(new RoundedBoxGeometry(0.05, 0.04, 0.02, 2, 0.006), M.buckle, 0.08, 0.06, 0.262)); }
  const head = P.head = grp(body, "Head", 0, 0.22, 0);
  const hd = mesh(sph(0.21), M.fur); hd.scale.set(1.08, 0.95, 1.0); head.add(hd);
  for (const s of [-1, 1]) { const ch = mesh(sph(0.1), M.fur2, s * 0.11, -0.07, 0.12); ch.scale.set(1.05, 0.85, 0.8); head.add(ch); }
  const muz = mesh(sph(0.09), M.fur2, 0, -0.05, 0.15); muz.scale.set(1.2, 0.8, 0.8); head.add(muz);
  for (const s of [-1, 1]) { const ear = mesh(sph(0.05), M.fur, s * 0.15, 0.12, -0.02); ear.scale.set(1, 1, 0.5); head.add(ear); }
  const eye = (name, x) => { const e = grp(head, name, x, 0.03, 0.175); e.add(mesh(sph(0.042), M.white)); const ir = grp(e, "Iris", 0, 0, 0.03); const im = mesh(sph(0.03), M.iris); im.scale.set(1, 1, 0.5); ir.add(im);
    ir.add(mesh(sph(0.016), M.pupil, 0, 0, 0.01)); ir.add(mesh(sph(0.007, 8, 6), M.white, 0.01, 0.012, 0.02)); e.userData.pupil = ir; return e; };
  P.eyeL = eye("LeftEye", 0.085); P.eyeR = eye("RightEye", -0.085);
  P.nose = grp(head, "Nose", 0, -0.015, 0.215); { const n = mesh(sph(0.025), M.pink); n.scale.set(1.3, 0.8, 0.8); P.nose.add(n); }
  const mo = P.mouth = grp(head, "Mouth", 0, -0.075, 0.195);
  const cav = mesh(new THREE.SphereGeometry(0.055, 24, 12, 0, PI * 2, PI / 2, PI / 2), M.mouth); cav.scale.set(1.2, 1.0, 0.5); mo.add(cav);
  for (const s of [-1, 1]) mo.add(mesh(new RoundedBoxGeometry(0.026, 0.036, 0.012, 2, 0.006), M.teeth, s * 0.014, -0.018, 0.022));
  const hat = P.hat = grp(head, "HardHat", 0, 0.12, 0);
  hat.add(mesh(new THREE.SphereGeometry(0.22, 40, 20, 0, PI * 2, 0, PI / 2), M.hat));
  const brim = mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.018, 48), M.hat, 0, 0.005, 0.0); hat.add(brim);
  const visor = mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.016, 40, 1, false, -PI / 2.4, PI / 1.2), M.hat, 0, 0.004, 0.06); visor.scale.set(1.05, 1, 1.25); hat.add(visor);
  for (const x of [-0.07, 0, 0.07]) { const r = mesh(new THREE.TorusGeometry(0.222, 0.014, 6, 40, PI), M.hat, x, 0, 0); r.rotation.y = PI / 2; hat.add(r); }
  const arm = (name, s) => { const a = grp(body, name, s * 0.22, 0.1, 0); a.rotation.z = s * 0.55; const c = mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.16, 16), M.fur, 0, -0.08, 0); a.add(c); a.add(mesh(sph(0.052), M.fur));
    const paw = grp(a, "Paw", 0, -0.18, 0); paw.add(mesh(sph(0.04), M.pink)); for (let f = -1; f <= 1; f++) paw.add(mesh(sph(0.016, 10, 8), M.pink, f * 0.02, -0.035, 0.01)); a.userData = { paw }; return a; };
  P.armL = arm("LeftArm", 1); P.armR = arm("RightArm", -1);
  const leg = (name, s) => { const l = grp(body, name, s * 0.11, -0.24, 0); l.add(mesh(cap(0.05, 0.06), M.fur, 0, -0.03, 0)); const ft = mesh(sph(0.055), M.pink, 0, -0.1, 0.04); ft.scale.set(1.05, 0.4, 1.45); l.add(ft);
    for (let f = -1; f <= 1; f++) l.add(mesh(sph(0.016, 10, 8), M.pink, f * 0.025, -0.105, 0.115)); return l; };
  P.legL = leg("LeftLeg", 1); P.legR = leg("RightLeg", -1);
  root.userData = { P, name: "Bob", height: 0.9 };
  return root;
}
