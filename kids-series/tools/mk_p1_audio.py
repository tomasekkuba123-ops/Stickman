import json, subprocess
S='/tmp/claude-0/s/519956574866/scratchpad/fruit/'; K=S+'kidsfx/'
sec=[(0,'warm'),(4.2,'playful'),(11.8,'quirky'),(16,'playful'),(37.6,'quirky'),(40.8,'warm'),(46.2,'playful'),(51.6,'quirky'),(55,'warm'),(58.1,'soar'),(62,'playful'),(83.4,'soar'),(92.5,'tense'),(104.5,'quirky'),(106.5,'mystery'),(113.4,'warm'),(130.5,'playful'),(143.8,'tense'),(152.4,'soar'),(160,'warm'),(174.8,'playful'),(178.2,'warm')]
json.dump([{"t":t,"mood":m} for t,m in sec],open(S+'ep1_sections.json','w'))
v=json.load(open(S+'voicesp1.json')); cnt={}; sfx=[]; mv=[[0,4.2,0.0],[178.2,181,0.12]]
for L in v['lines']:
    k=cnt.get(L['who'],0); cnt[L['who']]=k+1
    fn=S+f"vop1_{L['who']}"+(f"_{k}" if k else "")+".wav"
    d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',fn]))
    pan={'bob':-0.12,'lili':0.12,'klik':0.0}[L['who']]
    sfx.append([fn,L['t0'],1.25,pan]); mv.append([L['t0']-0.15,L['t0']+d+0.15,0.11])
E=lambda n,t,vol,p=0: sfx.append([K+n+'.wav',t,vol,p])
E('jingle',0.05,0.75); E('sting',178.25,0.6)
E('boing',12.05,0.35); E('bonk',12.2,0.5); E('swish',15.3,0.3); E('pop2',15.6,0.35)
E('clunk',37.8,0.4); E('chime',41.0,0.35)
E('swish',46.2,0.3); E('puff',46.3,0.3); E('clunk',47.7,0.45); E('puff',47.7,0.35)
for t in [48.4,47.9,48.7,48.0]: E('clunk',t,0.28)
E('pop2',48.5,0.3)
E('ratchet',50.6,0.35); E('wobble',51.7,0.45); E('roll',52.0,0.2); E('ratchet',56.9,0.3); E('chime',57.6,0.3); E('chime',58.2,0.4)
for who,j in {'bob':[[12.05,.35],[61.0,.55],[84.0,.55],[157.7,.6]],'lili':[[58.3,.5],[157.8,.6]],'klik':[[157.85,.55],[9.7,.35],[10.5,.35]]}.items():
    for t0,d in j:
        if t0!=12.05: E('boing',t0,0.22,{'bob':-0.3,'lili':0.3,'klik':0}[who])
        E('puff',t0+d,0.2)
for t in [62,65,68]: E('roll',t,0.1)
E('chime',83.6,0.3); E('clunk',92.7,0.3); E('swish',94.2,0.4)
for t in range(95,104,3): E('roll',t+0.2,0.28)
E('splash',104.6,0.6); E('plip',106.4,0.35)
for t in [131,132.6,134.2,153.0]: E('boing',t,0.22); E('plip',t+0.7,0.3)
for t in [144,146,148,150]: E('rope',t,0.3)
E('swish',152.5,0.3); E('chime',157.8,0.45); E('chime',160,0.25)
for t in [171.2,172.0]: E('munch',t,0.3)
E('swish',175,0.2)
json.dump({"sections":"ep1_sections.json","dur":181,"default_vol":0.24,"music_vol":mv,"sfx":sfx},open(S+'ep1_audio.json','w'))
print(len(sfx))
