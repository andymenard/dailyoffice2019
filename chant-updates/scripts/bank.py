"""Generate the practice voice from Piper Joe medium, using WORLD to set
durations and pitch. Run from the client root with model.onnx and the JSON
response of /api/v1/canticles as arguments. No network calls at playback."""
import json, sys, subprocess, re
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter1d
from scipy.signal import butter, sosfilt
from scipy.io.wavfile import write
import onnx, onnxruntime as ort, pyworld as pw
from piper_tts import PiperVoice

root=Path("public/voice")
root.mkdir(exist_ok=True,parents=True)
model=sys.argv[1]
voice=PiperVoice.load(model)
net=onnx.load(model)
# Expose VITS alignment in 256-sample frames for each token.
net.graph.output.append(onnx.helper.make_tensor_value_info('/Ceil_output_0',onnx.TensorProto.FLOAT,[1,1,None]))
options=ort.SessionOptions()
options.intra_op_num_threads=1
session=ort.InferenceSession(net.SerializeToString(),options,providers=['CPUExecutionProvider'])
import time
sr=22050
words=json.load(open('.voice-words.json'))
vowels=set('aæɑɐɔoɛeɜɚəɪiuʊʌᵻɒɝ')
def batch(group):
    p=[];spans=[]
    for word in group:
        ph=voice.phonemize(word)[0]
        spans.append((len(p),len(p)+len(ph)))
        p+=ph+[',',' ']
    p[-2:]=['.']
    ids=voice.phonemes_to_ids(p)
    assert len(ids)==3+2*len(p)
    x,d=session.run(None,dict(input=np.array([ids],np.int64),input_lengths=np.array([len(ids)],np.int64),scales=np.array([.34,.91,.11],np.float32)))
    x=x.flatten().astype(float)
    times=np.r_[0,np.cumsum(d.flatten())]*256/sr
    f,t=pw.dio(x,sr,f0_floor=65,f0_ceil=350,allowed_range=.22,frame_period=10)
    f=pw.stonemask(x,f,t,sr)
    sp=pw.cheaptrick(x,f,t,sr,f0_floor=65)
    ap=pw.d4c(x,f,t,sr,fft_size=2*(sp.shape[1]-1))
    f[f>0]=147
    y=pw.synthesize(f,sp,ap,sr,frame_period=10)
    y=sosfilt(butter(2,65,'highpass',fs=sr,output='sos'),y)
    for word,(a,b) in zip(group,spans):
        start=max(0,int((times[2+a*2]-.027)*147)*150)
        end=int((times[2+b*2]+.039)*147)*150
        z=y[start:end].copy()
        z*=.126/(np.mean(z*z)**.5+1e-9)
        z[:250]*=np.linspace(0,1,250)
        z[-250:]*=np.linspace(1,0,250)
        centers=[]
        for i in range(a,b):
            if p[i][0] not in vowels or (p[i]=='ɚ' and i and p[i-1]=='aʊ'):continue
            l,r=times[2+i*2],times[4+i*2]
            if p[i+1]=='ː':r=times[6+i*2]
            mid=(l+r)/2
            choices=np.where((t>=l-.025)&(t<=r+.025)&(f>0))[0]
            if len(choices):
                energy=sp[choices,4:85].sum(1)
                mid=t[choices[np.argmax(energy**.4*np.exp(-((t[choices]-mid)/.055)**2))]]
            centers.append(round(mid*sr)-start)
        yield word,np.tanh(z),centers
def run(idx):
    records={}; audio=[];pos=0
    for i in range(idx*128,min(len(words),(idx+1)*128),8):
        for word,y,centers in batch(words[i:i+8]):
            records[word]=[idx,pos,len(y),*centers]
            audio.extend([y,np.zeros(900)])
            pos+=len(y)+900
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(sr),'-ac','1','-i','-','-b:a','40k',str(root/(str(idx)+'.mp3'))],input=(np.concatenate(audio)*31000).astype('<i2').tobytes(),check=True)
    json.dump(records,open('.voice-index-'+str(idx)+'.json','w'))
    print(idx,round(time.monotonic()-start),flush=True)
start=time.monotonic()
for i in range((len(words)+127)//128):run(i)
index={}
for i in range((len(words)+127)//128):
    path=Path('.voice-index-'+str(i)+'.json')
    index.update(json.loads(path.read_text()))
    path.unlink()
Path('src/chant/voiceIndex.json').write_text(json.dumps(index,separators=(',',':')))
