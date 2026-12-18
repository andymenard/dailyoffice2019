import sys,collections
N='C C# D Eb E F F# G Ab A Bb B'.split()
def name(a): return f"{N[a%12]}{a//12-1}"
def vlq(b,i):
    v=0
    while True:
        c=b[i]; i+=1; v=(v<<7)|(c&0x7f)
        if not c&0x80: return v,i
def parse(path):
    b=open(path,'rb').read()
    div=int.from_bytes(b[12:14],'big'); i=14; notes=[]; keysig=None
    while i<len(b):
        ln=int.from_bytes(b[i+4:i+8],'big'); j=i+8; end=j+ln; t=0; run=None; on={}; bend=collections.defaultdict(lambda:8192)
        while j<end:
            d,j=vlq(b,j); t+=d; st=b[j]
            if st==0xff:
                typ=b[j+1]; l,k=vlq(b,j+2)
                if typ==0x59: keysig=int.from_bytes(b[k:k+1],'big',signed=True)
                j=k+l; continue
            if st in (0xf0,0xf7):
                l,k=vlq(b,j+1); j=k+l; continue
            if st&0x80: run=st; j+=1
            ev=run>>4; ch=run&15
            if ev in (0xc,0xd): j+=1; continue
            a,c=b[j],b[j+1]; j+=2
            if ev==0xe: bend[ch]=a|(c<<7); continue
            if ev==9 and c>0: on[(ch,a)]=(t,a+round((bend[ch]-8192)/4096))
            elif ev in (8,9):
                s=on.pop((ch,a),None)
                if s: notes.append((s[0],t,s[1]))
        i=end
    return div,sorted(notes),keysig
def chords(path):
    div,notes,ks=parse(path)
    starts=sorted({s for s,e,p in notes})
    out=[]
    for s in starts:
        sounding=sorted([p for s2,e,p in notes if s2==s or (s2<s and e-s>div/4)],reverse=True)
        fresh={p for s2,e,p in notes if s2==s}
        dur=min(e for s2,e,p in notes if s2==s)-s
        out.append((s/div,dur/div,sounding,fresh))
    return out,ks
if __name__=='__main__':
    out,ks=chords(sys.argv[1]); print('key',ks)
    for s,d,ps,fresh in out: print(f"{s:5g} {d:4g}  "+' '.join(name(p)+('' if p in fresh else '~') for p in ps))
