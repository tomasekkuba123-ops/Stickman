st=open('p17_story.txt').read()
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
'''  pop(SPL1, "SPLASH!", GAPC.clone().add(V(0, 0.6, 0)), "#7ad0ff", -0.08, 110);
  pop(PLONK1, "PLONK!", headPos(bob).add(V(0, 0.45, 0)), "#ffd23a", 0.08, 80);
  pop(EAT0 + 0.5, "CRUNCH!", GAPC.clone().add(V(0, 0.5, 0)), "#d8964a", -0.08, 90);
  pop(LIFTP + 0.2, "HEAVE!", plankC(LIFTP + 0.4).add(V(0, 0.6, 0)), "#7ad06a", 0.06, 90);
  pop(KNOT1 - 0.4, "TIGHT!", GAPC.clone().add(V(0, 0.4, 0)), "#5ab8ff", -0.06, 90);
  pop(HOORAY, "HOORAY!", GAPC.clone().add(V(0, 0.9, 0)), "#ff5a7a", 0.06, 120);
  pop(103.5, "DING DING!", TR.cars[0].g.userData.bell.getWorldPosition(V()).add(V(0, 0.25, 0)), "#ffd23a", -0.06, 90);
  pop(PLONK2, "PLONK!", headPos(bob).add(V(0, 0.4, 0)), "#ffd23a", 0.08, 90);'''),
('''  if (t > STORMT + 0.4 && t < STORMT + 1.2) { g.save(); g.globalAlpha = 0.35 * Math.max(0, Math.sin(seg(t, STORMT + 0.4, STORMT + 0.75) * PI)) + 0.25 * Math.max(0, Math.sin(seg(t, STORMT + 0.9, STORMT + 1.1) * PI)); g.fillStyle = "#e8f0ff"; g.fillRect(0, 0, W, H); g.restore(); }\n''',''),
("Episode 13:  Lili's Moon Rocket","Episode 17:  The Little Train"),("Next time: The Big Storm!","Next time: The Snow Day!"),("Together we fly higher!","Friends build bridges together!"),
("voicesp13.json","voicesp17.json"),
("NK.update(t, { dusk: 0, night: 1 }, camera, sh.look); NK.setWindows(1);","NK.update(t, { dusk: 0, night: 0 }, camera, sh.look); NK.setWindows(0); WX.update(t, { rain: 0, wet: 0, sky: 0, clouds: 0, puddles: 0, rainbow: 0 }, camera, sh.look);"),
("FW.update(t, camera, H); SPR.update(t, camera, H);","TR.update(t); { const close = s2.pos.distanceTo(s2.look) < 3.2 && s2.pos.y - SEA_Y < 1.8; SHORE14.forEach((o) => (o.visible = !close)); if (s2.pos.distanceTo(s2.look) < 3.2) WIRES14.forEach((w) => { if (!w.o.visible) return; w.o.updateMatrixWorld(true); const c = w.o.geometry.boundingSphere.center.clone().applyMatrix4(w.o.matrixWorld); const r = w.o.geometry.boundingSphere.radius * w.o.matrixWorld.getMaxScaleOnAxis(); if (s2.pos.distanceTo(c) < r + 1.5) w.o.visible = false; }); }"),
("LHG, LP, Lp };","LHG, LP, Lp, TR, PLANKS, CBR, CAP17, ARCH17, ARCHS, SGAP, surf9, klikPose, V, LP, RT13, FW13 };"),
]
for a,b in reps:
    assert a in tail, a[:60]; tail=tail.replace(a,b)
open('p17_rest.js','w').write(st+'\n'+tail)
print('ok')
