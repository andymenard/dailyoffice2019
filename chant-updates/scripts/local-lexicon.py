"""Build a small pronunciation lexicon from the Psalms and Venite.
Pass API v1 psalms and canticles JSON and a Piper Joe model path.
Only the eSpeak phonemizer is used, no inference or audio.
"""
import json, re, sys, collections
from piper_tts import PiperVoice
voice=PiperVoice.load(sys.argv[3])
texts=['Lord Christ have mercy upon us Glory be to the Father and to the Son and to the Holy Spirit As it was in the beginning is now and ever shall be world without end Amen Ghost']
for ps in json.load(open(sys.argv[1])):
    texts.extend(s for row in ps['verses'] for k,s in row.items() if 'half' in k and s)
for song in json.load(open(sys.argv[2]))['canticles']:
    if song['slug']=='venite':
        texts.extend(row['content'] for rows in song['texts'].values() for row in rows)
words=set(re.findall("[a-z]+(?:'[a-z]+)?",' '.join(texts).lower().translate(str.maketrans('ᴏʀᴅ’','ord\''))))
table={}
for word in sorted(words):
    phones=voice.phonemize(word)[0]
    table[word]=''.join({'aɪ':'Y','aʊ':'W','eɪ':'E','oʊ':'O','ɔɪ':'J','ɡ':'g','tʃ':'C','dʒ':'D','ɹ':'r','ɾ':'d','ᵻ':'ɪ','ɜ':'ɚ'}.get(p,p) for p in phones if p not in 'ːˈˌ ').replace('Wɚ','Wr')
table.update(our='ɑr',a='ə',the='ðə',to='tə',us='ʌs',of='əv',and_='ənd',my='mY',amen='ɑmɛn',is_='ɪz',blessed='blɛsɪd')
table['and']=table.pop('and_')
table['is']=table.pop('is_')
print(len(words),collections.Counter(''.join(table.values())))
json.dump(table,open('src/chant/phones.json','w'),ensure_ascii=False, separators=(',',':'))
