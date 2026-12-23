st=open('p14_story.txt').read()
r13=open('p13_rest.js').read().split('\n')
world='\n'.join(open('_p13_world.txt').read().split('\n')[1:]).replace('NK.setLantern(L, 0.9, t)','NK.setLantern(L, 0, t)')
animh='\n'.join(r13[111:137]).replace('const PLONKS = [POP + 0.1, PLONK2];','const PLONKS = [PLONK1, PLONK2];')
assert 'PLONK1, PLONK2' in animh and animh.startswith('/* @@ANIM */')
st=st.replace('@@WORLD',world).replace('@@ANIMH',animh)
i=[k for k,l in enumerate(r13) if l.startswith('/* @@OVERLAY */')][0]
tail='\n'.join(r13[i:])
reps=[('''  pop(PFFT, "pfft...", ROCKC().add(V(0, 0.3, 0)), "#c8d8ff", 0.08, 70);
  pop(POP, "POP!", ROCKC().add(V(0, 0.5, 0)), "#7ad0ff", -0.1, 110);
  pop(PLONKS[0] + 0.3, "PLONK!", headPos(bob).add(V(0, 0.35, 0)), "#ffd23a", 0.08, 80);
  pop(FOAM, "FIZZ!", ROCKC().add(V(0, 0.6, 0)), "#fff07a", 0.1, 100);
  pop(LIFTT, "WHOOSH!", ROCKC().add(V(0, 0.2, 0)), "#9ad0ff", -0.08, 110);
  pop(SPLASH, "SPLASH!", PONDC.clone().add(V(0, 0.6, 0)), "#7ad0ff", 0.08, 100);
  pop(PLONK2, "PLONK!", headPos(bob).add(V(0, 0.6, 0)), "#ffd23a", -0.08, 90);''',
'''  pop(3.6, "BOOM!", BOATPL().add(V(0, 1.6, 0)), "#e8f0ff", -0.08, 110);
  pop(PULLED + 0.4, "SPLASH!", headPos(bob).add(V(0, 0.5, 0)), "#7ad0ff", 0.08, 100);
  pop(PLONK1, "PLONK!", headPos(bob).add(V(0, 0.35, 0)), "#ffd23a", -0.08, 80);
  pop(BITE, "TUG!", COOKIE.position.clone().add(V(0, 0.4, 0)), "#ffb03a", 0.1, 90);
  pop(STEAL + 0.2, "GULP!", COOKIE.position.clone().add(V(0, 0.4, 0)), "#ff8a3a", -0.1, 90);
  pop(HANDR + 0.8, "PULL!", headPos(bob).add(V(0, 0.5, 0)), "#ffd23a", 0.06, 100);
  pop(PLONK2 - 0.15, "SPLOOSH!", headPos(bob).add(V(0, 0.5, 0)), "#7ad0ff", 0.08, 100);
  pop(PLONK2 + 0.3, "PLONK!", headPos(bob).add(V(0, 0.35, 0)), "#ffd23a", -0.08, 80);'''),
('''  if (t > STORMT + 0.4 && t < STORMT + 1.2) { g.save(); g.globalAlpha = 0.35 * Math.max(0, Math.sin(seg(t, STORMT + 0.4, STORMT + 0.75) * PI)) + 0.25 * Math.max(0, Math.sin(seg(t, STORMT + 0.9, STORMT + 1.1) * PI)); g.fillStyle = "#e8f0ff"; g.fillRect(0, 0, W, H); g.restore(); }''',
'''  for (const b of BOLTS14) { const a = t - b.t0; if (a > 0 && a < 0.4) { g.save(); g.globalAlpha = 0.28 * (a < 0.08 || (a > 0.16 && a < 0.24) ? 1 : 0.3) * (1 - a / 0.4); g.fillStyle = "#eef4ff"; g.fillRect(0, 0, W, H); g.restore(); } }'''),
("Episode 13:  Lili's Moon Rocket","Episode 14:  The Big Storm"),("Next time: The Big Storm!","Next time: Pip's Birthday Surprise!"),("Together we fly higher!","Friends hold on to each other!"),
("voicesp13.json","voicesp14.json"),
("NK.update(t, { dusk: 0, night: 1 }, camera, sh.look); NK.setWindows(1);","NK.update(t, { dusk: 0, night: 0 }, camera, sh.look); NK.setWindows(0); WX.update(t, { rain: rainK(t), wet: rainK(t), sky: skyK(t), clouds: skyK(t), puddles: 1 - 0.4 * ss(seg(t, 118, 150)), rainbow: 0 }, camera, sh.look); STK.update(t, camera.position.clone().add(V(0, -3, 0)), 0.8 * rainK(t), WIND3(t), camera, H); RBW14.set(ss(seg(t, RBOW - 2.5, RBOW + 1)));"),
("FW.update(t, camera, H); SPR.update(t, camera, H);","SPR14.update(t, camera, H); { const close = s2.pos.distanceTo(s2.look) < 3.2 && s2.pos.y - SEA_Y < 1.8; SHORE14.forEach((o) => (o.visible = !close)); if (s2.pos.distanceTo(s2.look) < 3.2) WIRES14.forEach((w) => { if (!w.o.visible) return; w.o.updateMatrixWorld(true); const c = w.o.geometry.boundingSphere.center.clone().applyMatrix4(w.o.matrixWorld); const r = w.o.geometry.boundingSphere.radius * w.o.matrixWorld.getMaxScaleOnAxis(); if (s2.pos.distanceTo(c) < r + 1.5) w.o.visible = false; }); }"),
("LHG, LP, Lp };","LHG, LP, Lp, WX, STK, ROPE14, FISH, ROD, COOKIE, surf9, SHORE14, WIRES14, FLINE, BEAMS, LHGLOW, MSPOT, MBEAM, SPR14, klikPose, V };"),
("vg.addColorStop(1, \"rgba(10,8,40,0.4)\")","vg.addColorStop(1, \"rgba(10,8,40,0.32)\")"),
]
for a,b in reps:
    assert a in tail, a[:60]; tail=tail.replace(a,b)
open('p14_rest.js','w').write(st+'\n'+tail)
print('ok')
