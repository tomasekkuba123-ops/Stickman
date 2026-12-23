/* @@SETNEW18 */
/* EP18 "The Snow Day": the meadow is white, the brook is frozen, snow keeps falling. The friends' snowman keeps losing its head:
   Bob rolls a giant head (it smashes, snow lands on his helmet), Klik glues it with cookies (and eats the glue), then Pip's idea:
   a small head, everybody pats the snow firm, lift it together. Face, buttons, Pip's scarf, snow angels, cocoa, and a kite at the end.
   Upgrade: snow.js (snow shader on every upward surface, falling flakes, lumpy snowballs, a snowman builder, snow-angel imprints). */
[CHEST16, BOOT16, COCO16, XMARK, SHOVEL, CK16, MAP15, ...Object.values(BRACE16)].forEach((o) => (o.visible = false)); [H1, H2, H3].forEach((h) => h.set(0));
[STAT17, ARCH17, CAP17, ...PLANKS, ...CBR, ...KNOT17, ...BFLY].forEach((o) => (o.visible = false)); TR.cars.forEach((c) => (c.g.visible = false)); TR.track.visible = false;
brookM.color.set("#cfe8f6"); brookM.roughness = 0.05; brookM.opacity = 0.95;
ROCK16.position.copy(Lp(-2.4, -1.5)); ROCK16.position.y = surf9(Lp(-2.4, -1.5)) + 0.25;
const SN = makeSnow(THREE, scene, { ground: (x, z) => surf9(V(x, 0, z)), skip: [bob, lili, klik, pip, nana, blu] });
const SMP = Lp(1.0, -0.7);                      // the snowman
const SMN = SN.snowman({ r: [0.36, 0.27, 0.19] }); SMN.g.position.copy(SMP); SMN.g.position.y = surf9(SMP) - 0.04; SMN.g.rotation.y = LROT;
const SMH0 = SMN.parts.head; SMH0.visible = false;          // the snowman's final head is built from balls below
const HEADA = SN.ball(0.2, 4); scene.add(HEADA);           // the head that keeps falling off (start)
const GIANT = SN.ball(1, 5); scene.add(GIANT);             // Bob's giant ball (scaled while it rolls)
const SMALLB = SN.ball(1, 6); scene.add(SMALLB);           // the small packed head
const HATSNOW = SN.ball(0.1, 7); scene.add(HATSNOW);       // snow on Bob's helmet (plonk 1)
const HATSNOW2 = SN.ball(0.14, 8); scene.add(HATSNOW2);    // snow from the tree (plonk 2)
const CHUNKS = [0, 1, 2, 3, 4, 5].map((i) => { const b = SN.ball(0.08 + 0.03 * (i % 3), 10 + i); scene.add(b); return b; });
const CK18 = [0, 1, 2].map(() => { const c = COOKIE.clone(); c.scale.set(2.2, 1.6, 2.2); scene.add(c); return c; });
const CARROT = SMN.parts.nose; const EYES = SMN.parts.eyes, SMILE = SMN.parts.smile, BUTTONS = SMN.parts.buttons, SCARF = SMN.parts.scarf;
/* a second set of face parts the friends carry; the snowman's own parts become visible as they are placed */
const carM18 = new THREE.MeshStandardMaterial({ color: "#ff8a2a", roughness: 0.5 }), stoneM18 = new THREE.MeshStandardMaterial({ color: "#2a2a30", roughness: 0.6 });
const HCARROT = mesh(new THREE.ConeGeometry(0.03, 0.16, 12).rotateX(PI / 2).translate(0, 0, 0.08), carM18); scene.add(HCARROT);
const HSTONES = [0, 1].map(() => { const s = mesh(new THREE.SphereGeometry(0.028, 12, 10), stoneM18); scene.add(s); return s; });
const PIPSCARF = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: "#e83a5a", roughness: 0.85 }); PIPSCARF.add(mesh(new THREE.TorusGeometry(0.15, 0.04, 8, 24).rotateX(PI / 2), m)); const tl = mesh(new THREE.BoxGeometry(0.07, 0.22, 0.025), m); tl.position.set(0.09, -0.1, 0.14); tl.rotation.z = 0.2; PIPSCARF.add(tl); } scene.add(PIPSCARF);
/* snowy trees to shake: the tree Bob bumps into */
const TREEP = Lp(2.6, -1.9);
const TREE18 = new THREE.Group(); { const tr = mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.9, 10), mat("#7a4a2a", 0.9), 0, 0.45, 0); TREE18.add(tr); const fm = mat("#3a8a4a", 0.8);
  [[0.55, 0.9], [0.45, 1.25], [0.32, 1.55]].forEach(([r, y]) => TREE18.add(mesh(new THREE.ConeGeometry(r, 0.55, 12), fm, 0, y, 0))); } TREE18.position.copy(TREEP); TREE18.position.y = surf9(TREEP); scene.add(TREE18);
/* cocoa mugs on a little table */
const MUGS = [0, 1, 2, 3, 4, 5].map((i) => { const g = new THREE.Group(); const c = ["#ff6a5a", "#5ab8ff", "#ffd23a", "#7ad06a", "#ff9ad0", "#b08aff"][i];
  g.add(mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.09, 14), mat(c, 0.4), 0, 0.045, 0)); g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.005, 14), mat("#6a3a1a", 0.3), 0, 0.085, 0));
  g.add(mesh(new THREE.TorusGeometry(0.025, 0.008, 6, 12), mat(c, 0.4), 0.05, 0.045, 0)); scene.add(g); return g; });
const ANGELS = [Lp(-0.9, 0.9), Lp(-0.25, 1.15), Lp(0.4, 0.95), Lp(-1.5, 1.2)].map((p, i) => SN.angel(p, LROT + PI, 0.75));
SN.patchAll(); SN.cover(1);
SN.hideGrass(Lp(0.5, 0), 9);
SN.flakes(2600, { c: Lp(0.5, 0.5, 0), w: 14, h: 5, d: 14 });
