import numpy as np, subprocess, wave, json
SR=48000; total=17.8; n=int(total*SR)
def load(f):
    return np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i",f,"-ac","1","-ar",str(SR),"-f","f32le","-"]),np.float32)
sfx=load("sfx2.wav"); voix=np.zeros(n)
du=json.load(open("voix/durees.json"))
for k,t in zip(range(1,6),(0.10,4.30,8.10,11.60,14.80)):
    a=load(f"voix/l{k}.wav"); i=int(t*SR); m=min(len(a),n-i); voix[i:i+m]+=a[:m]
    print(k, t, round(t+len(a)/SR,2))
voix=voix/np.abs(voix).max()*.95
sf=sfx[:n] if len(sfx)>=n else np.pad(sfx,(0,n-len(sfx)))
envv=np.convolve(np.abs(voix),np.ones(SR//20)/(SR//20),'same')
duck=1-0.75*np.clip(envv/(envv.max()*0.1),0,1)
mix=voix+0.35*sf*duck
mix=mix/np.abs(mix).max()*.9
pcm=(np.stack([mix,mix],1)*32767).astype(np.int16)
w=wave.open("audio_voix.wav","wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
