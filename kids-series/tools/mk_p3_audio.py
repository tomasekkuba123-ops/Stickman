import json, subprocess
S='/tmp/claude-0/s/519956574866/scratchpad/fruit/'; K=S+'kidsfx/'
sec=[(0,'quirky'),(2.5,'playful'),(5.0,'warm'),(8.8,'mystery'),(14.8,'playful'),(24.6,'soar'),(28,'warm'),(36.8,'playful'),(46.6,'quirky'),(57.2,'soar'),(59,'playful'),(74.4,'tense'),(76.4,'quirky'),
     (84.2,'playful'),(92,'soar'),(101.4,'quirky'),(105.2,'warm'),(110.0,'mystery'),(116.2,'playful'),(124.4,'quirky'),(130.4,'playful'),(137.6,'quirky'),(147,'soar'),(150.4,'warm'),(158,'soar'),(161,'warm'),
     (170.6,'mystery'),(176.4,'quirky'),(180.4,'playful'),(186,'warm')]
json.dump([{"t":t,"mood":m} for t,m in sec],open(S+'ep3_sections.json','w'))
v=json.load(open(S+'voicesp3.json')); cnt={}; sfx=[]
mv=[[5.0,8.7,0.0],[110.6,116.3,0.06],[186.0,192,0.12]]
for L in v['lines']:
    k=cnt.get(L['who'],0); cnt[L['who']]=k+1
    fn=S+f"vop3_{L['who']}"+(f"_{k}" if k else "")+".wav"
    d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',fn]))
    pan={'bob':-0.12,'lili':0.12,'klik':0.0}[L['who']]
    sfx.append([fn,L['t0'],1.25,pan]); mv.append([L['t0']-0.15,L['t0']+d+0.15,0.11])
E=lambda n,t,vol,p=0: sfx.append([K+n+'.wav',t,vol,p])
# cold open
for t in [0.3,0.9,1.5,2.0]: E('ratchet',t,0.18,0.2)
E('boing',2.55,0.5); E('pop2',2.55,0.3); E('clang',2.9,0.45,-0.3); E('swish',3.2,0.25); E('rustle',3.3,0.2); E('swish',3.7,0.2)
E('plip',4.6,0.25,0.3); E('jingle',5.0,0.75)
E('swish',12.5,0.2); E('swish',13.4,0.2)
E('chime',24.8,0.4); E('swish',25.4,0.3); E('rustle',25.5,0.2); E('rustle',35.6,0.18)
# stones
for i in range(6): t0=38.8+0.8*i; E('swish',t0,0.25,0.1); E('clunk',t0+0.5,0.5,-0.1)
E('puff',43.6,0.35); E('chime',43.65,0.3)
# planks
for i in range(9):
    t0=47.2+1.1*i; E('swish',t0-0.8,0.2,-0.2); E('clack',t0,0.35,(i-4)*0.08)
    for k in range(3): E('tap',t0+0.1+k*0.25,0.33)
E('chime',57.3,0.35)
# walls
for t0,t1 in [(61.6,63.0),(65.8,67.2),(69.0,70.4),(85.2,86.6),(88.8,90.2)]: E('creak',t0,0.25); E('clunk',t1,0.5); E('puff',t1,0.25)
for t in [74.6,75.1]: E('wobble',t,0.3,0.4)
E('creak',75.6,0.35,0.4); E('swish',75.95,0.45,0.4); E('thud',76.45,0.8,0.3); E('puff',76.5,0.4,0.3)
E('plip',77.2,0.2); E('plip',77.8,0.2); E('boing',84.2,0.3)
for k in range(5): E('tap',86.95+k*0.38,0.35,0.3)
# roof + chimney
for t0,t1 in [(94.0,95.8),(98.6,100.4)]: E('swish',t0+0.4,0.3); E('clack',t1,0.45); E('puff',t1,0.2)
E('pop2',100.6,0.35); E('swish',102.0,0.4); E('clunk',102.75,0.5); E('boing',102.8,0.3)
# kid question
E('ding',111.4,0.35); E('plip',113.2,0.15); E('plip',114.8,0.15)
# cut
for t in [124.9,125.6,126.1,126.8,127.4,128.0,128.6]: E('snip',t,0.5,0.1)
E('creak',129.4,0.3); E('swish',129.75,0.35); E('thud',130.15,0.6); E('puff',130.2,0.3)
# paint
for k in range(7): E('brush',138.4+k*0.45,0.3,-0.3)
for k in range(7): E('brush',140.8+k*0.42,0.3,0.3)
E('splat',143.25,0.4,0.3); E('splat',145.85,0.4,-0.3)
# door hang + swing
E('creak',147.2,0.25); E('clunk',149.0,0.45); E('creak',149.3,0.4); E('chime',149.1,0.3)
E('creak',152.4,0.3); E('pop2',154.0,0.35); E('chime',154.1,0.4); E('roll',155.2,0.12); E('creak',160.0,0.3)
# bubbles
E('creak',170.7,0.25); E('whirr',173.0,0.4); E('whirr',175.3,0.35); E('whirr',177.6,0.3)
import random; r=random.Random(3)
for k in range(46): E('blub',173.4+k*0.27+r.random()*0.15,0.18+0.1*r.random(),r.uniform(-0.6,0.6))
E('blub',176.8,0.4); E('swish',177.4,0.3); E('bpop',180.4,0.7); E('swish',180.45,0.25); E('bonk',180.85,0.4); E('puff',180.9,0.3)
for t in [182.0,182.5,183.0]: E('boing',t,0.15)
E('sting',186.0,0.6)
json.dump({"sections":"ep3_sections.json","dur":192,"default_vol":0.24,"music_vol":mv,"sfx":sfx},open(S+'ep3_audio.json','w'))
print(len(sfx))
