import re
p1=open('p1.js').read().split('\n'); L=lambda a,b:'\n'.join(p1[a-1:b])
st=open('p5_story.js').read()
parts={}; cur=None
for line in st.split('\n'):
    m=re.match(r'/\* @@(\w+) \*/',line)
    if m: cur=m.group(1); parts[cur]=[]; continue
    parts[cur].append(line)
P={k:'\n'.join(v) for k,v in parts.items()}
hdr='''/* HAPPYHOP FRIENDS — Episode 5 "The Shy Hedgehog" (landscape 1920x1080, 30 fps, ~3 min)
   A shy hedgehog, Pip, hides in the bush by the new garden; the friends win him over by gardening gently. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makeLili, makeKlik, makeBob, makePip, blinkAt, saccade } from "./chars.js";
import { makeValley, makeProps, groundH, groundRaw, WATER_Y } from "./valley.js";
import { makeHouseKit, cottage } from "./house.js";
import { VO } from "./p5_vo.mjs";
import { makeLogo3D } from "./logo3d.js";'''
mot=P['MOTION'].replace('@@BUILDTABLES',L(180,189))
shotfn=L(529,531).replace('Math.max(groundH(c.pos.x, c.pos.z), WATER_Y)','Math.max(groundH(c.pos.x, c.pos.z), wY(c.pos.x, c.pos.z), WATER_Y)')
assert 'wY(c.pos.x' in shotfn
out='\n'.join([hdr,L(14,20),L(21,21).replace('DUR = 181','DUR = 163'),'',L(23,33),L(34,37),'',L(54,56),'const speaking = (t) => { for (const who of Object.keys(VO)) if (voAt(who, t)) return who; return null; };',P['PLACES'],L(87,93),mot,L(203,216),P['PROPS'],P['ANIM'],
  L(424,428),L(430,438),P['PARTICLES'],L(457,461),P['SHOTS'],shotfn,L(533,540),P['OVERLAY'],P['RENDER']])
open('p5.js','w').write(out)
