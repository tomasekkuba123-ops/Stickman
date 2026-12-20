/* HappyHop Friends — 3D logo (reusable by every episode)
   Extruded, bevelled letters in the rounded Fredoka font (SIL OFL), each letter its own colour.
   The letters drop in one after another, squash on landing and keep bobbing gently.
   Rendered as a second pass over the episode frame: renderer.clearDepth(); renderer.render(logo.scene, logo.camera).
   logo.update(t, a, dim): t = seconds since the logo started, a = 0..1 size/visibility (for the exit), dim = 0..1 darkening of the frame behind. */
import * as THREE from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";

export async function makeLogo3D(envTex, opts = {}) {
  const data = await (await fetch(new URL("./fonts/fredoka_bold.typeface.json", import.meta.url))).json();
  const font = new FontLoader().parse(data);
  const scene = new THREE.Scene(); scene.environment = envTex; scene.environmentIntensity = 0.7;
  const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 100); camera.position.set(0, 0, 16); camera.lookAt(0, 0, 0);
  const key = new THREE.DirectionalLight("#fff4e0", 2.4); key.position.set(3, 5, 8); scene.add(key);
  const rim = new THREE.DirectionalLight("#9fd4ff", 1.8); rim.position.set(-6, 4, -5); scene.add(rim); scene.add(new THREE.AmbientLight("#ffffff", 0.35));
  // darkening card behind the letters (end card)
  const dimM = new THREE.MeshBasicMaterial({ color: "#1e1834", transparent: true, opacity: 0, depthWrite: false }); const dim = new THREE.Mesh(new THREE.PlaneGeometry(80, 50), dimM); dim.position.z = -8; dim.renderOrder = -1; scene.add(dim);
  const root = new THREE.Group(); root.position.y = opts.y ?? 1.25; scene.add(root);
  const COLS = ["#ffc83a", "#ff6a4a", "#7ee05a", "#4ab0ff", "#ff8ad8", "#b98cff"];
  const backM = new THREE.MeshStandardMaterial({ color: "#2a1a3a", roughness: 0.6 });
  const letters = [];
  const row = (str, size, y, colOff, depth) => {
    const adv = [...str].map((ch) => ((font.data.glyphs[ch] && font.data.glyphs[ch].ha) || 500) / font.data.resolution * size * 1.04);
    let x = -adv.reduce((a, b) => a + b, 0) / 2;
    [...str].forEach((ch, i) => {
      const g = new TextGeometry(ch, { font, size, depth, curveSegments: 10, bevelEnabled: true, bevelThickness: size * 0.07, bevelSize: size * 0.045, bevelSegments: 5 });
      g.computeBoundingBox(); const bb = g.boundingBox; const cx = (bb.min.x + bb.max.x) / 2, by = bb.min.y; g.translate(-cx, -by, -depth / 2);   // pivot: bottom centre (squash on landing)
      const L = new THREE.Group(); const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: COLS[(i + colOff) % COLS.length], roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.3 }));
      const bk = new THREE.Mesh(g, backM); bk.scale.set(1.09, 1.07, 1); bk.position.set(0, -size * 0.035, -depth * 0.45); L.add(bk); L.add(m);
      L.userData = { home: new THREE.Vector3(x + cx, y + by, 0), i: letters.length, size }; root.add(L); letters.push(L); x += adv[i];
    });
  };
  row("HappyHop", 2.2, 0.15, 0, 0.75); row("FRIENDS", 1.45, -1.75, 3, 0.55);
  const update = (t, a = 1, dimK = 0) => {
    dimM.opacity = 0.55 * dimK;
    letters.forEach((L) => { const u = L.userData; const t0 = 0.1 + u.i * 0.07; const k = Math.min(1, Math.max(0, (t - t0) / 0.45));
      const land = t - t0 - 0.45, sq = land > 0 && land < 0.32 ? Math.sin((land / 0.32) * Math.PI) : 0, settled = land > 0 ? 1 : 0;
      L.position.copy(u.home); L.position.y += (1 - k * k) * 9 + settled * 0.12 * Math.sin(t * 3 + u.i * 0.7);
      L.rotation.set(0, settled * 0.22 * Math.sin(t * 1.4 + u.i * 0.5) + (1 - k) * 2.0, 0.05 * Math.sin(t * 2 + u.i));
      L.scale.set(1 + 0.2 * sq, 1 - 0.28 * sq, 1 + 0.2 * sq); L.visible = t > t0 && a > 0.01; });
    root.scale.setScalar(Math.max(0.001, a)); root.position.y = (opts.y ?? 1.25) + (1 - a) * 2.5;
  };
  return { scene, camera, update, root };
}
