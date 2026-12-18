import json,sys,re
sys.path.insert(0,'.')
from midi import chords
SCALE=[0,2,4,5,7,9,11]; LET="CDEFGAB"
def spelled(step,key):
    d=step%7; L=LET[d]
    delta = (1 if L in "FCGDAEB"[:key] else 0) if key>0 else (-1 if L in "BEADGCF"[:-key] else 0)
    return 60+12*(step//7)+SCALE[d]+delta
def spell(midi,key):
    # step and accidental mark ('' in key, 'n' natural, '#' sharp, '-' flat)
    for step in range(-21,22):
        if spelled(step,key)==midi: return step,''
    flats="BEADGCF"; sharps="FCGDAEB"
    for step in range(-21,22):
        nat=60+12*(step//7)+SCALE[step%7]
        if nat==midi: return step,'n'
    # black key not in key signature
    for step in range(-21,22):
        nat=60+12*(step//7)+SCALE[step%7]
        if nat-1==midi and key<0 and LET[step%7] in flats[: -key+1]: return step,'-'
    for step in range(-21,22):
        nat=60+12*(step//7)+SCALE[step%7]
        if nat+1==midi: return step,'#'
    for step in range(-21,22):
        nat=60+12*(step//7)+SCALE[step%7]
        if nat-1==midi: return step,'-'
MEL="CDEFGABcdefga"
def mel(midi,key):
    step,acc=spell(midi,key)
    if not 0<=step<len(MEL): raise ValueError(f'melody out of range {midi}')
    return {'':'','n':'n','#':'#','-':'-'}[acc]+MEL[step]
def hname(midi,key):
    step,acc=spell(midi,key)
    L=LET[step%7]; octv=4+step//7
    # accidental as sounding (harmonyPitch takes absolute pitch names)
    nat=60+12*(step//7)+SCALE[step%7]
    a='#' if midi==nat+1 else 'b' if midi==nat-1 else ''
    return f'{L}{a}{octv}'
def convert(path):
    evs,ks=chords(path)
    key=ks or 0
    notes=[]; flags=[]
    end=max(t+d for t,d,ps,fr in evs)
    for t,d,ps,fresh in evs:
        v=[ps[0]]+ps[-3:] if len(ps)>=5 else ps
        if len(v)!=4: flags.append(f'chord of {len(ps)} at {t}')
        if ps[0] in fresh or not notes:
            notes.append({'t':t,'v':v,'then':[[],[],[]]})
        else:
            n=notes[-1]
            for k in range(3):
                last=n['then'][k][-1] if n['then'][k] else n['v'][k+1]
                if v[k+1]!=last: n['then'][k].append(v[k+1])
    for a,b in zip(notes,notes[1:]+[{'t':end}]): a['d']=b['t']-a['t']
    # Syllable slots: a reciting bar, then minim slots. Soprano notes that
    # start in the same slot (two crotchets) share one syllable; a dotted
    # minim's crotchet starts in the next slot and has its own.
    total=sum(n['d'] for n in notes)
    double= total>40
    starts=[0,12,28,40] if double else [0,12]
    groups={}
    for n in notes:
        q=max(k for k,st in enumerate(starts) if n['t']>=st-1e-6)
        rel=n['t']-starts[q]
        last=8 if q%2==0 else 12  # the closing bar is one syllable
        slot=0 if rel<4-1e-6 else last if rel>=last-1e-6 else 4+2*int((rel-4+1e-6)//2)
        g=groups.setdefault((q,slot),{'parts':[],'t':n['t']})
        g['parts'].append(n)
    quarters=[[g for (q,sl),g in sorted(groups.items()) if q==k] for k in range(len(starts))]
    shape=[len(q) for q in quarters]
    if shape!=([4,6,4,6] if double else [4,6]): flags.append(f'shape {shape}')
    if total not in (28,56): flags.append(f'beats {total}')
    def tok(g,j):
        ps=g['parts']; short=len(ps)>1 and sum(p['d'] for p in ps)<=2+1e-6
        return ('!' if j==1 else '')+('_' if short else '')+''.join(mel(p['v'][0],key) for p in ps)
    def halfstr(q):
        # A crotchet that ends the reciting bar is an optional passing note:
        # sung to a spare unaccented syllable, or left out.
        out=[mel(q[0]['parts'][0]['v'][0],key)]
        out+=['?'+mel(p['v'][0],key) for p in q[0]['parts'][1:]]
        out+=[tok(g,j+1) for j,g in enumerate(q[1:])]
        return ' '.join(out)
    def harm(q):
        out=[]
        for n in (p for g in q for p in g['parts']):
            parts=[]
            for k in range(3):
                s=hname(n['v'][k+1],key)
                if n['then'][k]: s+='>'+'>'.join(hname(p,key) for p in n['then'][k])
                parts.append(s)
            out.append(' '.join(parts))
        return out
    strains=[quarters[0:2]] + ([quarters[2:4]] if double else [])
    return dict(key=key,double=double,strains=[dict(halves=[halfstr(q) for q in s],harmony=harm(s[0])+harm(s[1])) for s in strains],flags=flags,total=total)
if __name__=='__main__':
    for f in sys.argv[1:]:
        r=convert(f); print(f, r['key'], 'D' if r['double'] else 'S', r['flags'])
        for s in r['strains']: print('   ',s['halves'],'|', ' / '.join(s['harmony'][:3]),'...')
