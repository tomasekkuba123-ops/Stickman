# glitch.py <mp4>: single frames that differ from both neighbours while the neighbours match each other
import sys,subprocess,numpy as np
w,h=96,54
p=subprocess.Popen(["ffmpeg","-v","error","-i",sys.argv[1],"-an","-vf",f"scale={w}:{h}:flags=area","-pix_fmt","rgb24","-f","rawvideo","-"],stdout=subprocess.PIPE)
a=b=None;i=0;out=[]
while True:
    r=p.stdout.read(w*h*3)
    if len(r)<w*h*3: break
    c=np.frombuffer(r,np.uint8).reshape(h,w,3).astype(np.int16)
    if a is not None:
        s=np.minimum(abs(b-a).max(2),abs(c-b).max(2)); n=abs(c-a).max(2)
        bad=((s>40)&(n<s*0.4)).mean()*100
        if bad>0.6: out.append((bad,i-1))
    a,b=b,c;i+=1
print(sys.argv[1][-7:],i,"frames",len(out),"hits:",[(f,round(x,1),round(f/30,1)) for x,f in sorted(out,reverse=True)[:40]])
