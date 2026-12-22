import re
p1=open('p1.js').read().split('\n'); L=lambda a,b:'\n'.join(p1[a-1:b])
p5=open('p5_story.js').read().split('\n')
base='\n'.join(p5[1:99])   # p5 PLACES: frame, set, garden, bush, tools (no seeds)
anch='''const LOGO0 = 5.6, TANG0 = 36.4, TANG1 = 40.6, PEB = 51.4, DIG0 = 81.6, DIG1 = 87.4, MOSS1 = 92.0, FR = 93.6, DR = 94.2, WN = 94.8, LP = 95.6, SG = [98.7, 99.5, 100.3], POTS = 101.2, MATT = 101.6, CHIM = 102.0,
  SURP = 113.6, OPEN = 125.4, CLOSE = 147.0, ENDC = 156.0;'''
i0=base.index('const LOGO0'); i1=base.index('/* places')
base=base[:i0]+anch+'\n'+base[i1:]
base=base.replace('BUSHC = Hp(-3.45, 4.05), P_HIDE = Hp(-3.35, 4.0), P_PEEK = Hp(-2.88, 4.12)','BUSHC = Hp(1.0, 5.6), P_HIDE = Hp(1.1, 5.55), P_PEEK = Hp(0.43, 5.67)')
assert 'BUSHC = Hp(1.0, 5.6)' in base
base=base.replace('EP5: a shy hedgehog hides in the bush by the new garden; the friends win him over by gardening gently','EP8: Bob helps everyone all day; the friends secretly build him a cozy burrow')
base=base.replace("K.clearArea(scene, Hp(-0.6, 7.4), 1.6, KEEP);","K.clearArea(scene, Hp(-0.6, 7.4), 1.6, KEEP); for (let x = 0.5; x > -6.6; x -= 0.6) K.clearArea(scene, Hp(x, 2.75), 0.75, KEEP); K.clearArea(scene, Hp(-5.05, 1.05), 1.4, KEEP); K.clearArea(scene, Hp(-2.45, 1.45), 0.6, KEEP); K.clearArea(scene, Hp(-3.6, 0.6), 1.3, KEEP); K.clearArea(scene, Hp(-4.9, 4.3), 0.8, KEEP); K.clearArea(scene, Hp(-2.2, 4.3), 0.5, KEEP); K.clearArea(scene, Hp(-2.3, 0.4), 0.8, KEEP); K.clearArea(scene, Hp(1.0, 5.6), 1.2, KEEP); K.clearArea(scene, Hp(-0.4, 7.6), 1.0, KEEP); K.clearArea(scene, Hp(-3.5, 4.8), 1.2, KEEP); K.clearArea(scene, Hp(1.5, 1.3), 1.0, KEEP);")
assert 'Hp(-5.05, 1.05), 1.4' in base
new=open('p6_new.js').read().split('/* @@SETNEW */',1)[1]+'\n'+open('p7_new.js').read().split('/* @@SETNEW7 */',1)[1]+'\n'+open('p8_new.js').read().split('/* @@SETNEW8 */',1)[1]
st=open('p8_rest.js').read()
parts={}; cur=None
for line in st.split('\n'):
    m=re.match(r'/\* @@(\w+) \*/',line)
    if m: cur=m.group(1); parts[cur]=[]; continue
    parts[cur].append(line)
P={k:'\n'.join(v) for k,v in parts.items()}
P['PLACES']=base+'\n'+new
hdr='''/* HAPPYHOP FRIENDS — Episode 8 "Bob's Cozy Burrow" (landscape 1920x1080, 30 fps, ~3 min)
   Bob helps everyone all day and is too tired to dig his own burrow, so the friends secretly build it for him. Upgrade: cine.js (camera moves + depth of field). */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makeLili, makeKlik, makeBob, makePip, blinkAt, saccade } from "./chars.js";
import { makeValley, makeProps, groundH, groundRaw, WATER_Y } from "./valley.js";
import { makeHouseKit, cottage } from "./house.js";
import { makeNight } from "./night.js";
import { makeWind } from "./wind.js";
import { makeCine } from "./cine.js";
import { VO } from "./p8_vo.mjs";
import { makeLogo3D } from "./logo3d.js";'''
mot=P['MOTION'].replace('@@BUILDTABLES',L(180,189))
shotfn=L(529,531).replace('Math.max(groundH(c.pos.x, c.pos.z), WATER_Y)','Math.max(groundH(c.pos.x, c.pos.z), wY(c.pos.x, c.pos.z), WATER_Y)')
out='\n'.join([hdr,L(14,20),L(21,21).replace('DUR = 181','DUR = 163'),'',L(23,33),L(34,37),'',L(54,56),'const speaking = (t) => { for (const who of Object.keys(VO)) if (voAt(who, t)) return who; return null; };',P['PLACES'],L(87,93),mot,L(203,216),P['PROPS'],P['ANIM'],
  L(424,428),L(430,438),P['PARTICLES'],L(457,461),P['SHOTS'],shotfn,L(533,540),P['OVERLAY'],P['RENDER']])
open('p8.js','w').write(out)
open('p8_story.js','w').write('\n'.join(['/* @@PLACES */',base,'/* @@SETNEW */',new,st]))
print('ok', len(out))
