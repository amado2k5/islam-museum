import json,os,re,math
S=os.environ['SEARCH_DIR']; W=os.environ.get('HARVEST', os.path.expanduser('~/islam-museum-harvest'))+'/work/egyptology'
best=json.load(open(f'{S}/best.json'))
L=lambda v: v if isinstance(v,list) else ([v] if v else [])
lang3={'english':'eng','french':'fre','german':'ger','arabic':'ara','italian':'ita','latin':'lat','dutch':'dut','spanish':'spa','russian':'rus','fr':'fre','en':'eng','de':'ger'}
hist=re.compile(r'histor|geschichte|histoire|storia|kings|könig|rois|dynast|pharao|records|annals|chronolog|civiliz|civilis|kultur|religion|gods|dieux|götter|ancient egypt|old egypt|alten ägypt|l\'égypte ancienne|ägypten und|egypt and|empire')
def basis(date,creator):
    if not (date and date<'1931'): return 'unknown'
    us=f'public domain in the United States (published {date}, before 1931)'
    names=[n for n in re.split(r';',creator) if n.strip()]
    deaths=[]
    for n in names:
        m=re.search(r'(1[5-9]\d\d)\s*-\s*(1[5-9]\d\d|20\d\d)',n)
        deaths.append(int(m.group(2)) if m else None)
    if names and all(d is not None and d<1956 for d in deaths): return us+f'; author(s) died by {max(deaths)}, so also public domain where the term is life plus 70 years'
    if date<'1856': return us+'; published before 1856, so the authors died more than 70 years ago'
    return us+'; outside the US check the author\'s death year (not recorded)' if any(d is None for d in deaths) or not names else us+f'; an author died in {max(deaths)}, so still protected where the term is life plus 70 years'
already={}
if os.path.exists(f'{W}/downloaded.jsonl'):
    for l in open(f'{W}/downloaded.jsonl'):
        r=json.loads(l); already[r['id']]=r['file'].split('/')[-1]
out=[]; nopdf=[]; restricted=[]
for k,v in best.items():
    f=f'{S}/meta/{k}.json'
    if not os.path.exists(f): continue
    m=json.load(open(f)); md=m.get('metadata') or {}
    if m.get('is_dark') or str(md.get('access-restricted-item')).lower()=='true': restricted.append(k); continue
    files=[x for x in m['files'] if (x.get('format') or '').endswith('PDF') or (x.get('name') or '').lower().endswith('.pdf')]
    text=[x for x in files if x.get('format')=='Text PDF']
    image=[x for x in files if x.get('format')=='Image Container PDF']
    orig=[x for x in files if x.get('source')=='original' and not x['name'].endswith('_text.pdf')]
    small=[x for x in files if x.get('format')=='Additional Text PDF']
    pick = text[:1] if text else image[:1] if image else orig if orig else small[:1]
    if k in already: pick=[x for x in files if x['name']==already[k]] or pick
    if not pick: nopdf.append(k); continue
    lg=(L(v.get('language')) or ['eng'])[0].lower(); lg=lang3.get(lg,lg[:3])
    date=str(v.get('date') or v.get('year') or '')[:4]
    title=' '.join(L(v.get('title'))); creator='; '.join(L(v.get('creator')))
    score=(10 if hist.search(title.lower()) else 0)+math.log10(1+int(v.get('downloads') or 0))+(2 if lg=='eng' else 30 if lg=='ara' else 0)
    for x in pick:
        stem=os.path.splitext(x['name'])[0]
        bid=k if len(pick)==1 else f'{k}--{re.sub(r"[^A-Za-z0-9._-]","_",stem)}'
        out.append({'id':bid,'item':k,'pdf':x['name'],'url':f'https://archive.org/download/{k}/{x["name"]}','size':int(x.get('size') or 0),'sha1':x.get('sha1'),
          'title':title,'creator':creator,'date':date,'lang':lg,'volume':v.get('volume'),'publisher':'; '.join(L(v.get('publisher'))),
          'source_page':f'https://archive.org/details/{k}','licence':md.get('licenseurl') or md.get('rights') or md.get('possible-copyright-status'),
          'licence_basis':basis(date,creator),'duplicates':v.get('_dups',[]),'score':round(score,2)})
out=[o for o in out if o['size']>0]
out.sort(key=lambda o:-o['score'])
with open(f'{W}/manifest.jsonl.tmp','w') as f:
    for o in out: f.write(json.dumps(o,ensure_ascii=False)+'\n')
os.replace(f'{W}/manifest.jsonl.tmp',f'{W}/manifest.jsonl')
json.dump({'nopdf':nopdf,'restricted':restricted},open(f'{S}/skipped.json','w'))
print('manifest',len(out),'files', round(sum(o['size'] for o in out)/1e9,1),'GB | no pdf',len(nopdf),'restricted',len(restricted))
