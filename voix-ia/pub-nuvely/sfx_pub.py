import numpy as np, wave, sys
SR=48000; total=float(sys.argv[2]); n=int(total*SR); y=np.zeros(n)
rng=np.random.default_rng(3)
def env(m,a,r): t=np.arange(m)/SR; return np.minimum(t/a,1)*np.exp(-t/r)
def whoosh(d=.5):
    m=int(d*SR); t=np.arange(m)/SR; s=np.convolve(rng.standard_normal(m),np.ones(30)/30,'same')*np.exp(-((t-d/2)/(d/4))**2); return .5*s/np.abs(s).max()
def pop():
    m=int(.12*SR); t=np.arange(m)/SR; f=700*np.exp(-t*30)+250; return .4*np.sin(2*np.pi*np.cumsum(f)/SR)*env(m,.001,.03)
def click():
    m=int(.03*SR); return .35*rng.standard_normal(m)*env(m,.0005,.005)
def chime(f0=1046):
    m=int(1.2*SR); t=np.arange(m)/SR; s=sum(a*np.sin(2*np.pi*f0*k*t) for k,a in ((1,1),(2,.4),(3,.15))); return .18*s*env(m,.003,.35)
def add(s,t,g=1):
    i=int(t*SR); k=min(len(s),n-i); y[i:i+k]+=g*s[:k]
for t in (.15,.9,1.25,1.75): add(pop(),t,.6)
add(click(),2.85); add(click(),2.95)
add(whoosh(.7),3.3,.9); add(whoosh(.6),4.0,.7); add(chime(880),4.6); add(chime(1318),4.75,.6)
add(whoosh(.4),7.6,.6); add(pop(),8.5); add(pop(),8.55); add(whoosh(.35),9.0,.5); add(pop(),9.5,.7); add(pop(),9.7,.7)
add(whoosh(.4),11.2,.6); add(pop(),11.8,.6); add(pop(),12.55); add(chime(1568),12.6,.5); add(pop(),13.1,.6)
add(click(),14.3,1.2); add(chime(1046),14.35); add(chime(1568),14.45,.6)
y=y/np.abs(y).max()*.85
pcm=(np.stack([y,y],1)*32767).astype(np.int16)
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
