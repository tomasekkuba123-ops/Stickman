# jump.py <mp4>: colour or pose jumps at multiples of 100 frames, where another render process takes over (state left over from an earlier scene);
# hits that are not scene cuts are bugs, the x50 count is the normal rate
import subprocess,numpy as np,sys
n=sys.argv[1]; p=subprocess.Popen(['ffmpeg','-v','error','-i',n,'-an','-vf','scale=32:18:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE)
a=np.frombuffer(p.stdout.read(),np.uint8).reshape(-1,18,32,3).astype(float); d=np.abs(a[1:]-a[:-1]).mean((1,2,3))
J=lambda f:d[f-1]>2.2*max(d[f-2],d[f])+.4
h=[f for f in range(100,len(a)-1,100) if J(f)]; o=sum(J(f) for f in range(150,len(a)-1,100))
print('LF',n,'jumps at x00:',len(h),'control at x50:',o,[(f,round(float(d[f-1]),1)) for f in h][:30])
