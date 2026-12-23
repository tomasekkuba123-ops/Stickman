import numpy as np, subprocess
SR=48000; N=SR*10; M=np.zeros((N,2)); K='sfx/'
def add(x,t,g=1,p=0):
    i=int(t*SR); x=x[:max(0,N-i)]; M[i:i+len(x),0]+=x*g*(1-max(p,0)*.6); M[i:i+len(x),1]+=x*g*(1+min(p,0)*.6)
def fx(n,t,g=.5,p=0,rate=1,cut=None):
    r=subprocess.run(['ffmpeg','-v','error','-i',K+n+'.wav','-af',f'asetrate=48000*{rate},aresample=48000','-ac','1','-f','f32le','-'] if rate==1 else ['ffmpeg','-v','error','-i',K+n+'.wav','-ar','48000','-ac','1','-af',f'asetrate={int(48000*rate)},aresample=48000','-f','f32le','-'],capture_output=True)
    x=np.frombuffer(r.stdout,np.float32).astype(float); x=x/(abs(x).max()+1e-9)
    if cut: x=x[:int(cut*SR)].copy(); f=min(len(x),2400); x[-f:]*=np.linspace(1,0,f)
    add(x,t,g,p)
def pl(f,d=.5,b=1): t=np.arange(int(d*SR))/SR; return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(6+4*k))/k**1.3 for k in(1,2,3,4))*b*np.minimum(t/.003,1)
H=lambda m:440*2**((m-69)/12)
# hudba: vesela kytarka do rany, pak zmatene kroky
beat=.25; mel=[76,79,84,79,81,84,79,76,77,81]; bas=[48,55,53,55,48]
for i,m in enumerate(mel): add(pl(H(m)),i*beat,.11,.2)
for i,m in enumerate(bas): add(pl(H(m),.6),i*.5,.2); [add(pl(H(m+q),.3),i*.5+.25,.06,-.3) for q in(12,16,19)]
for t,m in((5.5,52),(5.9,55),(6.3,54),(6.9,52),(7.3,51),(7.7,55),(8.1,54)): add(pl(H(m),.5),t,.2); add(pl(H(m+12),.4),t,.08,.3)
for t in(.22,.65,1.09,1.52,1.96): fx('boing',t,.13,0,1.4,.35)
fx('ratchet',.95,.22,-.3,1,1.2); fx('squeak',1.6,.12,-.3,1.2,.4)
fx('swish',2.22,.5,-.2); fx('bonk',2.5,.8,.2); fx('clang',2.5,.3,.2)
t=np.arange(int(2.25*SR))/SR; r=16*(1-t/2.4)**.9+2; ph=np.cumsum(r)/SR*2*np.pi; ns=np.convolve(np.random.default_rng(1).normal(size=len(t)),np.ones(14)/14,'same')   # sviceni tocici se helmy
add(ns*(.5+.5*np.sin(ph))**2*np.minimum(t/.05,1)*(1-t/2.3)**.5,2.55,.55,.2)
fx('kids_ooh',2.85,.22)
for i,t in enumerate((2.95,3.35,3.75,4.2,4.65)): fx('ding',t,.1,(-.4,.4)[i%2],1.3+.1*(i%3),.5)
fx('clunk',4.75,.55,.2); fx('wobble',4.8,.3,.2,1,.7)
for i in range(6): fx('tap',5.15+i*.17,.16,-.3,1.1,.12)
for t in(6.25,7.55,7.85): fx('plink',t,.28,0,1,.3)
fx('swish',8.6,.25,0,1.4); fx('bonk',8.75,.55,0,.8); fx('clunk',8.77,.4); add(pl(H(48),1),9.15,.22); [add(pl(H(m),1),9.15,.09) for m in(60,64,67,72)]
M=np.tanh(M*1.25); M*=.84/abs(M).max(); M[-1200:]*=np.linspace(1,0,1200)[:,None]
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','out/zvuk.wav'],input=M.astype(np.float32).tobytes(),check=True)
