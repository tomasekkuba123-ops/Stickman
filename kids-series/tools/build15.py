st=open('p15_story.txt').read()
r13=open('p13_rest.js').read().split('\n')
world='\n'.join(open('_p13_world.txt').read().split('\n')[1:]).replace('NK.setLantern(L, 0.9, t)','NK.setLantern(L, 0, t)')
animh='\n'.join(r13[111:137]).replace('const PLONKS = [POP + 0.1, PLONK2];','const PLONKS = [PLONK1, PLONK2];')
assert 'PLONK1, PLONK2' in animh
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
'''  pop(FALL + 0.7, "CRASH!", CRATEP.clone().add(V(0, 0.9, 0)), "#ffb03a", -0.1, 100);
  pop(PLONK1, "PLONK!", headPos(bob).add(V(0, 0.35, 0)), "#ffd23a", 0.08, 80);
  pop(LIFTK + 0.6, "WHEEE!", headPos(klik).add(V(0, 0.5, 0)), "#9ad0ff", -0.08, 100);
  pop(DROP + 0.75, "PLOP!", SNACK15.position.clone().add(V(0, 0.3, 0)), "#d8964a", 0.08, 80);
  pop(SURP + 0.2, "SURPRISE!", TABLEP.clone().add(V(0, 1.7, 0)), "#ff5a7a", -0.06, 130);
  pop(BLOW + 0.1, "FWOOO!", CAKE15.localToWorld(V(0, 0.6, 0)), "#e8f0ff", 0.08, 90);
  pop(POP2, "POP!", headPos(bob).add(V(0, 0.4, 0)), "#ff5a7a", -0.1, 130);
  pop(PLONK2 + 0.3, "PLONK!", headPos(bob).add(V(0, 0.35, 0)), "#ffd23a", 0.08, 80);'''),
('''  if (t > STORMT + 0.4 && t < STORMT + 1.2) { g.save(); g.globalAlpha = 0.35 * Math.max(0, Math.sin(seg(t, STORMT + 0.4, STORMT + 0.75) * PI)) + 0.25 * Math.max(0, Math.sin(seg(t, STORMT + 0.9, STORMT + 1.1) * PI)); g.fillStyle = "#e8f0ff"; g.fillRect(0, 0, W, H); g.restore(); }\n''',''),
("Episode 13:  Lili's Moon Rocket","Episode 15:  Pip's Birthday Surprise"),("Next time: The Big Storm!","Next time: The Treasure Map!"),("Together we fly higher!","Friends make every day special!"),
("voicesp13.json","voicesp15.json"),
("NK.update(t, { dusk: 0, night: 1 }, camera, sh.look); NK.setWindows(1);","NK.update(t, { dusk: 0, night: 0 }, camera, sh.look); NK.setWindows(0); WX.update(t, { rain: 0, wet: 0, sky: 0, clouds: 0, puddles: 0, rainbow: 0 }, camera, sh.look);"),
("FW.update(t, camera, H); SPR.update(t, camera, H);","BL.update(t, WIND15); { const close = s2.pos.distanceTo(s2.look) < 3.2 && s2.pos.y - SEA_Y < 1.8; SHORE14.forEach((o) => (o.visible = !close)); if (s2.pos.distanceTo(s2.look) < 3.2) WIRES14.forEach((w) => { if (!w.o.visible) return; w.o.updateMatrixWorld(true); const c = w.o.geometry.boundingSphere.center.clone().applyMatrix4(w.o.matrixWorld); const r = w.o.geometry.boundingSphere.radius * w.o.matrixWorld.getMaxScaleOnAxis(); if (s2.pos.distanceTo(c) < r + 1.5) w.o.visible = false; }); }"),
("LHG, LP, Lp };","LHG, LP, Lp, BL, BANNER, KB, BIG, surf9, klikPose, V, CRATE15, LP, RT13, FW13 };"),
]
for a,b in reps:
    assert a in tail, a[:60]; tail=tail.replace(a,b)
open('p15_rest.js','w').write(st+'\n'+tail)
print('ok')
