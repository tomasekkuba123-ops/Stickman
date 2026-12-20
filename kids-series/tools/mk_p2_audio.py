import json, subprocess
S='/tmp/claude-0/s/519956574866/scratchpad/fruit/'; K=S+'kidsfx/'
sec=[(0,'playful'),(3.4,'quirky'),(5.0,'warm'),(8.6,'quirky'),(14.4,'playful'),(23.8,'quirky'),(31.0,'soar'),(36.1,'quirky'),(43.4,'warm'),(53.0,'playful'),(56.4,'soar'),(62.6,'playful'),(83.8,'soar'),(88.8,'quirky'),(92.4,'tense'),(95.4,'quirky'),
     (101.3,'soar'),(103.8,'quirky'),(112.0,'mystery'),(121.0,'playful'),(128.4,'tense'),(133.0,'soar'),(137.6,'warm'),(142.4,'playful'),(149.2,'warm'),(155.6,'warm'),(158.4,'playful'),(170.4,'quirky'),(177.6,'mystery'),(179.2,'soar'),(182.6,'quirky'),(186,'warm')]
json.dump([{"t":t,"mood":m} for t,m in sec],open(S+'ep2_sections.json','w'))
v=json.load(open(S+'voicesp2.json')); cnt={}; sfx=[]
mv=[[5.0,8.7,0.0],[115.0,121.0,0.06],[177.6,179.2,0.03],[186.0,192,0.12]]   # logo jingle, kid-question pause, freeze, end sting
for L in v['lines']:
    k=cnt.get(L['who'],0); cnt[L['who']]=k+1
    fn=S+f"vop2_{L['who']}"+(f"_{k}" if k else "")+".wav"
    d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',fn]))
    pan={'bob':-0.12,'lili':0.12,'klik':0.0}[L['who']]
    sfx.append([fn,L['t0'],1.25,pan]); mv.append([L['t0']-0.15,L['t0']+d+0.15,0.11])
E=lambda n,t,vol,p=0: sfx.append([K+n+'.wav',t,vol,p])
# cold open
for t in [0.6,1.7,2.6]: E('creak',t,0.3)
E('wobble',2.9,0.35); E('swish',3.4,0.3); E('splash',3.72,0.65); E('plip',4.1,0.3)
E('jingle',5.0,0.75)
E('plip',9.2,0.3); E('pop2',9.4,0.3)
for i in range(4): E('plip',10.95+i*0.16,0.18,(-1)**i*0.4)
E('pop2',14.4,0.3); E('boing',14.4,0.2)
# vault
E('swish',27.6,0.2); E('roll',31.2,0.12); E('boing',33.0,0.35); E('creak',33.4,0.35); E('wobble',34.4,0.35); E('swish',35.2,0.4); E('splat',36.2,0.7)
E('pop2',36.9,0.35); E('bonk',36.95,0.3)
for t in [38.6,39.3]: E('boing',t,0.2)
E('swish',41.7,0.25); E('pop2',42.3,0.3)
# idea + hammer
E('chime',43.6,0.4); E('swish',46.1,0.25); E('pop2',46.6,0.35)
# beams
E('puff',56.1,0.3); E('clunk',56.6,0.45); E('swish',57.9,0.4); E('roll',59.6,0.15); E('clunk',62.6,0.5); E('puff',62.6,0.35); E('clunk',62.75,0.35)
# planks
for i in range(9):
    t0=65.6+1.9*i; E('clack',t0,0.35,(i-4)*0.08)
    for k in range(3): E('tap',t0+0.12+k*0.25,0.35)
E('chime',84.0,0.4); E('boing',84.0,0.2)
# stomp test
E('boing',92.65,0.25); E('clunk',93.0,0.55); E('creak',93.05,0.45); E('wobble',93.1,0.35); E('swish',93.2,0.35); E('splash',94.5,0.45)
E('roll',95.5,0.08)
# catapult
E('boing',101.5,0.3); E('clunk',102.1,0.5); E('boing',102.15,0.55); E('creak',102.2,0.4); E('swish',102.3,0.45); E('rustle',103.7,0.6); E('pop2',106.0,0.4); E('rustle',106.0,0.4)
# kid question pause
E('ding',117.4,0.35); E('plip',118.6,0.15); E('plip',120.0,0.15)
# rocks
E('splash',129.2,0.3); E('plip',130.4,0.35); E('swish',133.0,0.4); E('pop2',133.9,0.35); E('swish',134.0,0.25)
E('clack',140.2,0.3)
for k in range(3): E('tap',141.07+k*0.33,0.35)
E('chime',142.0,0.25)
E('swish',143.6,0.35); E('pop2',144.3,0.3)
for t in [144.5,145.5]: E('rope',t,0.25)
E('chime',146.6,0.45)
for t in [151.6,152.6,153.6,154.6]: E('creak',t,0.12)
E('chime',156.0,0.25)
for t in [159.6,161.2,164.4]: E('rustle',t,0.25)
for t in [162.0,162.3]: E('munch',t,0.35)
# geese
for t in [170.8,172.4,174.6]: E('honk',t,0.35,0.3)
for i,t in enumerate([171.4,171.7,172.9,173.6,175.2,175.9,176.5]): E('peep',t,0.25,(-1)**i*0.3)
E('boing',177.6,0.15); E('creak',177.7,0.25)
E('peep',179.1,0.3); E('chime',179.2,0.4)
for t in [179.3,179.35,179.4]: E('boing',t,0.18)
E('swish',179.9,0.35); E('splash',180.7,0.35); E('honk',181.2,0.3)
E('sting',186.0,0.6)
json.dump({"sections":"ep2_sections.json","dur":192,"default_vol":0.24,"music_vol":mv,"sfx":sfx},open(S+'ep2_audio.json','w'))
print(len(sfx))
