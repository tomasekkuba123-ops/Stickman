# self-synthesized SFX + jingle for HappyHop Friends (numpy only, no samples)
import numpy as np, wave, os
SR=48000; O='kidsfx/'
def save(n,x):
    x=np.asarray(x); 
    if x.ndim==1: x=np.stack([x,x],1)
    x=x/max(1e-9,np.abs(x).max())*0.89
    w=wave.open(O+n+'.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
T=lambda d: np.arange(int(d*SR))/SR
mf=lambda m: 440*2**((m-69)/12)
rng=np.random.default_rng(7)
def adsr(t,a,dec): return np.minimum(t/a,1)*np.exp(-np.maximum(t-a,0)/dec)
def mallet(m,d,dec=0.35,br=1.0):
    t=T(d); f=mf(m); x=np.sin(2*np.pi*f*t)+0.35*br*np.sin(2*np.pi*f*4*t)*np.exp(-t/0.05)+0.2*np.sin(2*np.pi*f*2*t)
    return x*adsr(t,0.004,dec)
def place(buf,x,t0,g=1.0,pan=0.0):
    i=int(t0*SR); n=min(len(x),len(buf)-i)
    buf[i:i+n,0]+=x[:n]*g*np.cos((pan+1)*np.pi/4)*1.414; buf[i:i+n,1]+=x[:n]*g*np.sin((pan+1)*np.pi/4)*1.414
def noise(d): return rng.standard_normal(int(d*SR))
def lp(x,a): 
    y=np.zeros_like(x); s=0
    for i,v in enumerate(x): s+=a*(v-s); y[i]=s
    return y
# --- jingle 4.3 s: bouncy "Hap-py Hop Friends!" motif in C major + bass + sparkle + boing
B=np.zeros((int(4.4*SR),2))
mel=[(0.15,72,0.18),(0.33,76,0.18),(0.51,79,0.3),(0.95,77,0.18),(1.13,76,0.18),(1.31,74,0.3),(1.75,72,0.15),(1.9,76,0.15),(2.05,79,0.15),(2.2,84,1.4)]
for t0,m,d in mel:
    place(B,mallet(m,d+0.6,0.25+d),t0,0.55,0.15); place(B,mallet(m+12,d+0.4,0.15,0.5),t0,0.12,-0.3)
for t0,m in [(0.15,48),(0.95,53),(1.75,55),(2.2,48)]:
    t=T(0.8 if t0<2 else 1.8); place(B,np.sin(2*np.pi*mf(m)*t)*adsr(t,0.01,0.3 if t0<2 else 0.8),t0,0.5)
for t0,ms in [(2.2,[60,64,67,72])]:
    for m in ms: t=T(2.0); place(B,(np.sin(2*np.pi*mf(m)*t)+0.3*np.sin(2*np.pi*mf(m)*2.003*t))*adsr(t,0.03,0.9),t0,0.18)
for i in range(14):  # sparkle run
    t=T(0.4); place(B,np.sin(2*np.pi*mf(88+(i*5)%14)*t)*adsr(t,0.002,0.08),2.2+i*0.045,0.12,np.sin(i))
t=T(0.35); place(B,np.sin(2*np.pi*np.cumsum(220+300*np.sin(t*40)*np.exp(-t*6))/SR)*adsr(t,0.005,0.12),0.5,0.25)  # boing on the first jump
for k in range(6):  # soft kick/clap pulse
    t=T(0.25); place(B,np.sin(2*np.pi*np.cumsum(120*np.exp(-t*25)+50)/SR)*adsr(t,0.003,0.08),0.15+k*0.4,0.45)
save('jingle',B)
# end sting (2.5 s)
E=np.zeros((int(2.8*SR),2))
for t0,m in [(0,79),(0.14,81),(0.28,83),(0.45,84)]: place(E,mallet(m,1.8 if m==84 else 0.5,0.9 if m==84 else 0.2),t0,0.5)
for m in [48,60,64,67]: t=T(2.3); place(E,np.sin(2*np.pi*mf(m)*t)*adsr(t,0.02,0.8),0.45,0.25)
for i in range(10): t=T(0.4); place(E,np.sin(2*np.pi*mf(90+(i*3)%10)*t)*adsr(t,0.002,0.08),0.45+i*0.05,0.1,np.cos(i))
save('sting',E)
# boing (jump)
t=T(0.45); save('boing',np.sin(2*np.pi*np.cumsum(180+260*np.exp(-t*5)*(1+0.3*np.sin(t*55)))/SR)*adsr(t,0.004,0.15))
# bonk (head bump)
t=T(0.4); save('bonk',(np.sin(2*np.pi*np.cumsum(500*np.exp(-t*12)+260)/SR)+0.5*noise(0.4)*np.exp(-t*60))*adsr(t,0.002,0.1))
# dust puff: soft low thump + filtered noise
t=T(0.35); save('puff',lp(noise(0.35),0.05)*adsr(t,0.01,0.08)*3+np.sin(2*np.pi*80*t)*adsr(t,0.003,0.05))
# clunk (wheel on / tub down)
t=T(0.3); save('clunk',(np.sin(2*np.pi*140*t)+0.6*np.sin(2*np.pi*373*t)+0.3*lp(noise(0.3),0.3))*adsr(t,0.002,0.06))
# ratchet (tightening) 1.0 s
R=np.zeros(int(1.0*SR))
for k in range(12):
    tt=T(0.03); i=int(k*0.08*SR); R[i:i+len(tt)]+=noise(0.03)*np.exp(-tt/0.005)+np.sin(2*np.pi*2400*tt)*np.exp(-tt/0.006)
save('ratchet',R)
# wobble (wheel pops off): descending wobbly tone
t=T(0.8); save('wobble',np.sin(2*np.pi*np.cumsum(500-300*t+60*np.sin(t*30))/SR)*adsr(t,0.01,0.35))
# sparkle / ta-da chime
S=np.zeros((int(1.4*SR),2))
for i,m in enumerate([84,88,91,96,100]): place(S,mallet(m,1.0,0.3,0.4),i*0.06,0.4,(i-2)*0.3)
save('chime',S)
# whoosh
t=T(0.6); x=noise(0.6); a=0.02+0.25*np.sin(np.pi*t/0.6)**2; save('swish',lp(x,0.15)*np.sin(np.pi*t/0.6)**2)
# splash (big) and plip (small)
t=T(1.3); x=lp(noise(1.3),0.35)*adsr(t,0.01,0.25); 
for k in range(10): 
    tt=T(0.12); i=int(rng.uniform(0.05,0.8)*SR); x[i:i+len(tt)]+=0.4*np.sin(2*np.pi*np.cumsum(rng.uniform(600,1400)*(1+tt*8))/SR)*np.exp(-tt/0.03)
save('splash',x)
t=T(0.3); save('plip',np.sin(2*np.pi*np.cumsum(500*(1+t*12))/SR)*adsr(t,0.003,0.05)+0.3*lp(noise(0.3),0.3)*adsr(t,0.003,0.05))
# rope creak (2 s loopable): sticky friction pulses
t=T(2.0); fr=np.sin(2*np.pi*np.cumsum(90+30*np.sin(t*3))/SR); env=(0.5+0.5*np.sin(2*np.pi*1.2*t))**3
save('rope',lp(np.sign(fr)*0.5+noise(2.0)*0.3,0.25)*env)
# wagon roll (3 s rumble with clicks)
t=T(3.0); x=lp(noise(3.0),0.02)*4
for k in range(18): i=int(k/6*SR); tt=T(0.03); x[i:i+len(tt)]+=0.4*np.sin(2*np.pi*900*tt)*np.exp(-tt/0.008)
save('roll',x*np.minimum(t/0.2,1))
# munch
t=T(0.5); m=lp(noise(0.5),0.25)*(np.sin(2*np.pi*7*t)>0)*np.exp(-t*2); save('munch',m)
# pop (small)
t=T(0.15); save('pop2',np.sin(2*np.pi*np.cumsum(900*np.exp(-t*30)+300)/SR)*adsr(t,0.001,0.03))

# ---- EP2 additions ----
# hammer tap on wood
t=T(0.18); save('tap',(np.sin(2*np.pi*1150*t)*np.exp(-t/0.012)+0.7*np.sin(2*np.pi*430*t)*np.exp(-t/0.035)+0.4*noise(0.18)*np.exp(-t/0.006)))
# plank clack (wood drop)
t=T(0.4); save('clack',(np.sin(2*np.pi*260*t)+0.8*np.sin(2*np.pi*610*t)*np.exp(-t/0.03)+0.5*lp(noise(0.4),0.4))*adsr(t,0.001,0.07))
# mud splat
t=T(0.6); x=lp(noise(0.6),0.12)*adsr(t,0.004,0.12)*3+0.6*np.sin(2*np.pi*np.cumsum(160*np.exp(-t*8)+40)/SR)*adsr(t,0.003,0.1)
for k in range(6): tt=T(0.05); i=int(rng.uniform(0.08,0.4)*SR); x[i:i+len(tt)]+=0.35*lp(noise(0.05),0.3)*np.exp(-tt/0.01)
save('splat',x)
# bush rustle 1.2 s
t=T(1.2); x=noise(1.2)-lp(noise(1.2),0.05); env=np.abs(np.sin(2*np.pi*5*t))**2*np.exp(-t*1.6); save('rustle',lp(x,0.5)*env)
# goose honk
t=T(0.38); f0=330+40*np.sin(np.pi*t/0.38); ph=np.cumsum(f0)/SR; x=np.sign(np.sin(2*np.pi*ph))*0.5+np.sin(2*np.pi*2*ph)*0.4; save('honk',lp(x,0.25)*adsr(t,0.02,0.15)*(1+0.3*np.sin(2*np.pi*30*t)))
# gosling peep
t=T(0.16); save('peep',np.sin(2*np.pi*np.cumsum(2600+900*np.sin(np.pi*t/0.16))/SR)*np.sin(np.pi*t/0.16)**2)
# bridge creak/wobble
t=T(0.9); fr=np.sin(2*np.pi*np.cumsum(110+50*np.sin(t*9))/SR); save('creak',lp(np.sign(fr)*0.6+noise(0.9)*0.2,0.2)*np.sin(np.pi*t/0.9)**2)
# kid-question pause "ding" (soft)
S2=np.zeros((int(1.0*SR),2)); place(S2,mallet(84,0.9,0.4,0.3),0,0.5); place(S2,mallet(91,0.9,0.4,0.3),0.12,0.4); save('ding',S2)
print('ok', sorted(os.listdir(O)))
