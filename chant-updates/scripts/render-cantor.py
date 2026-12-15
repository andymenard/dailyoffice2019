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
    # Leave consonants at speech speed and sustain the most periodic vowel core.
    energy=gaussian_filter1d(np.sum(sp[:,3:62],axis=1),2)
    a=[0.];b=[0.];delta=0;onsets=[]
    for j,i in enumerate(nuclei):
        start,end=times[2+2*i],times[4+2*i]
        if p[i+1]=='ː':end=times[6+2*i]
        center=(start+end)*.5
        candidates=np.where((t>=start-.042)&(t<=end+.044)&(t>a[-1]+.01))[0]
        confidence=(.12+.88*(f>0))*np.sqrt(energy+1e-9)*np.exp(-((t-center)/.048)**2)
        mid=t[candidates[np.argmax(confidence[candidates])]] if len(candidates) else center
        lo=max(mid-.026,a[-1]+.001)
        hi=mid+.026
        if hi>lo:
            core=(t>=lo)&(t<=hi)&(energy>energy.max()*.00075)
            f[core]=np.maximum(f[core],90)
            ap[core,:100]=np.minimum(ap[core,:100],np.linspace(.028,.64,100))
        onsets.append(max(0,start+delta))
        dur=.145 if 'ˈ' in p[max(0,i-2):i] else .09
        if j>=len(notes)-len(tail):dur=.222
        if not recite:dur=[.46,.22,.32,.17,.165,.26,.46][j]
        if j==len(notes)-1:dur=.43 if recite else .49
        extra=max(.01,dur-(end-start)*.32)
        if hi>lo:
            a.extend([lo,hi]);b.extend([lo+delta,hi+delta+extra]);delta+=extra
    a.append(t[-1]);b.append(t[-1]+delta)
    out=np.arange(0,b[-1],.005)
    loc=np.interp(out,b,a)/.005
    ix=np.clip(loc.astype(int),0,len(t)-2)
    w=(loc-ix)[:,None]
    stretch=lambda m:(1-w)*m[ix]+w*m[ix+1]
    idx=np.maximum(0,np.searchsorted(np.array(onsets)-.026,out)-1)
    midi=gaussian_filter1d(np.array(notes,dtype=float)[idx],4)
    age=out-np.array(onsets)[idx]
    midi+=.047*np.sin(2*np.pi*4.8*out)*np.clip(age*3,0,1)-.12*np.exp(-np.maximum(0,age)*24)
    pitch=440*2**((midi-69)/12)
    pitch[f[np.rint(loc).astype(int)]==0]=0
    y=pw.synthesize(pitch,stretch(sp),stretch(ap),sr)
    y=sosfilt(butter(2,65,'highpass',fs=sr,output='sos'),y)
    y*=.115/(np.mean(y*y)**.5+1e-9)
    y=np.tanh(y*1.12)
    print(text,len(y)/sr,notes,flush=True)
    return y,[[round(float(s),3),n] for s,n in zip(onsets,notes)]

clips={};recording=[]
def add(text,tail,recite=None,suffix=''):
    key=re.sub('[^a-z]','',text.lower())+suffix
    if key in clips:return key
    y,events=phrase(text,tail,recite)
    clips[key]=[round(sum(map(len,recording))/sr,5),round(len(y)/sr,5),events]
    recording.extend([y,np.zeros(int(sr*.32))])
    return key
lord=add("Lord, have mercy upon us",[59,57,55,55,55,54,55])
christ=add("Christ, have mercy upon us",[59,60,59,57,55,57,59])
tracks={'kyrie':[lord,christ,lord]}
data=next(c for c in json.load(open(sys.argv[2]))['canticles'] if c['slug']=='venite')
for style,rows in data['texts'].items():
    parts=[x['content'] for x in rows if x['line_type']=='congregation' and x['content'].strip()]
    if style=='contemporary':parts[13:15]=[' '.join(parts[13:15])]
    assert len(parts)==22
    track=[]
    for i,text in enumerate(parts):
        if i%2:track.append(add(text,[62,60,60,59,60],57))
        else:track.append(add(text,[60,59,59,57] if i==0 and style=='contemporary' else [60,59,57],55,'_held' if i==0 and style=='contemporary' else ''))
    tracks[style]=track
write(str(root/'practice.wav'),sr,(np.concatenate(recording)*31000).astype(np.int16))
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(root/'practice.wav'),'-b:a','64k',str(root/'practice.mp3')],check=True)
(root/'practice.wav').unlink()
Path('src/chant/cantor.json').write_text(json.dumps(dict(clips=clips,tracks=tracks),indent=1)+'\n')
for name,keys in [('kyrie',tracks['kyrie']),('venite',tracks['contemporary'][:14])]:
    pieces=[recording[2*list(clips).index(key)] for key in keys]
    audio=np.concatenate([np.r_[piece,np.zeros(int(sr*(.08 if name=='venite' and i%2==0 else .30)))] for i,piece in enumerate(pieces)])
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(sr),'-ac','1','-i','-','-b:a','64k',str(root/(name+'.mp3'))],input=(audio*31000).astype('<i2').tobytes(),check=True)
