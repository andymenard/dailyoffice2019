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

root=Path("public/cantor")
root.mkdir(exist_ok=True,parents=True)
model=sys.argv[1]
voice=PiperVoice.load(model)
net=onnx.load(model)
# Expose VITS alignment in 256-sample frames for each token.
net.graph.output.append(onnx.helper.make_tensor_value_info('/Ceil_output_0',onnx.TensorProto.FLOAT,[1,1,None]))
options=ort.SessionOptions()
options.intra_op_num_threads=3
session=ort.InferenceSession(net.SerializeToString(),options,providers=['CPUExecutionProvider'])
sr=22050

vowels=set('aæɑɐɔoɛeɜɚəɪiuʊʌᵻɒɝ')
def phrase(text,tail,recite=None):
    p=voice.phonemize(text.strip(' .,;:*“”')+'.')[0]
    # The sung word 'our' carries one pitch, even with a rhotic release.
    nuclei=[i for i,x in enumerate(p) if x[0] in vowels and not(x=='ɚ' and i and p[i-1]=='aʊ')]
    notes=([recite]*(len(nuclei)-len(tail)))+tail
    assert len(nuclei)==len(notes) and None not in notes,(text,p,notes)
    ids=voice.phonemes_to_ids(p)
    assert len(ids)==3+2*len(p)
    x,d=session.run(None,dict(input=np.array([ids],np.int64),input_lengths=np.array([len(ids)],np.int64),scales=np.array([.37,1.22,.14],np.float32)))
    x=x.flatten().astype(float)
    times=np.r_[0,np.cumsum(d.flatten())]*256/sr
    f,t=pw.dio(x,sr,f0_floor=68,f0_ceil=350,allowed_range=.22,frame_period=5)
    f=pw.stonemask(x,f,t,sr)
    sp=pw.cheaptrick(x,f,t,sr,f0_floor=60)
    ap=pw.d4c(x,f,t,sr,fft_size=2*(sp.shape[1]-1))
    f[f>0]=147
    y=pw.synthesize(f,sp,ap,sr)
    y=sosfilt(butter(2,60,'highpass',fs=sr,output='sos'),y)
    y*=.13/(np.mean(y*y)**.5+1e-9)
    centers=[]
    for j,i in enumerate(nuclei):
        a,b=times[2+i*2],times[4+i*2]
        if p[i+1]=='ː':b=times[6+i*2]
        candidates=np.where((t>=a-.03)&(t<=b+.03)&(f>0))[0]
        mid=(a+b)/2
        if len(candidates):
            energy=sp[candidates,4:85].sum(1)
            mid=t[candidates[np.argmax(energy**.45*np.exp(-((t[candidates]-mid)/.055)**2))]]
        centers.append([round(float(a),3),round(float(mid),3),round(float(b),3)])
    print(p,centers,len(y)/sr)
    import base64
    return dict(data=base64.b64encode((np.tanh(y)*31000).astype('<i2').tobytes()).decode(),centers=centers)
json.dump([phrase(w+' have mercy upon us',[1]*7) for w in ['Lord,','Christ,']],open('public/voice/kyrie.json','w'))
