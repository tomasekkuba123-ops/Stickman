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
# ---- EP3 additions ----
# clang: spring hits the helmet (metallic partials, fast decay)
t=T(0.9); x=sum(a*np.sin(2*np.pi*f*t)*np.exp(-t/d) for f,a,d in [(820,1,0.25),(1370,0.7,0.18),(2210,0.5,0.12),(3050,0.35,0.08)]); x+=noise(0.9)*np.exp(-t/0.01)*0.5; save('clang',x)
# snip: two quick scissor clicks with a metallic swish
S=np.zeros((int(0.35*SR),2))
for t0 in [0.0,0.14]:
    tt=T(0.12); c=noise(0.12)*np.exp(-tt/0.008)+np.sin(2*np.pi*4200*tt)*np.exp(-tt/0.02)*0.6; place(S,c,t0,0.8)
save('snip',S)
# whirr: little machine motor (2.4 s), rising then steady
t=T(2.4); f=180+140*np.minimum(t/0.8,1); ph=np.cumsum(f)/SR; x=(np.sin(2*np.pi*ph)+0.5*np.sign(np.sin(2*np.pi*2*ph)))*0.5*(1+0.2*np.sin(2*np.pi*13*t)); x=lp(x,0.3)*np.minimum(t/0.2,1)*np.minimum((2.4-t)/0.3,1); save('whirr',x)
# blub: one bubble (rising sine blip)
t=T(0.12); save('blub',np.sin(2*np.pi*np.cumsum(500+2600*t/0.12)/SR)*np.sin(np.pi*t/0.12)**1.5)
# bubble pop (big): bright noise snap + tiny ring
t=T(0.25); save('bpop',noise(0.25)*np.exp(-t/0.012)+np.sin(2*np.pi*1800*t)*np.exp(-t/0.04)*0.5)
# thud: wall falls flat (low body + dusty noise)
t=T(1.0); x=np.sin(2*np.pi*np.cumsum(70*np.exp(-t*2)+40)/SR)*np.exp(-t/0.25)+lp(noise(1.0),0.08)*np.exp(-t/0.18)*0.8; save('thud',x)
# brush: soft paint stroke
t=T(0.5); save('brush',lp(noise(0.5),0.35)*np.sin(np.pi*t/0.5)**2)
# hammer tap is 'tap'; stone clunk is 'clunk'
print('ok3')
