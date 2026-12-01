"""Validate real dashboard observations without generating files or folders."""
import json, math, pathlib, re
root=pathlib.Path(__file__).resolve().parent
data=json.loads((root/'records.json').read_text(encoding='utf-8'))
evidence=json.loads((root/'evidence.json').read_text(encoding='utf-8'))
rows=data['observations']
assert len({r['id'] for r in rows})==len(rows)
tracks={t['id'] for t in data['tracks']}
proof={v['id']:v for v in evidence['extractedValues']}
series={}
for r in rows:
    assert r['track'] in tracks
    assert r['source'] in data['sources']
    assert r['date'] is None or re.fullmatch(r'\d{4}-\d{2}-\d{2}',r['date'])
    assert r['date'] is None or r['date']<=data['asOf']
    assert isinstance(r['value'],(float,int)) and math.isfinite(r['value'])
    assert proof[r['id']]['value']==r['value']
    assert proof[r['id']]['field']==r['field']
    key=(r['track'],r['series'],r['metric'])
    identity=(r['unit'],r['split'],r['frames'])
    assert series.setdefault(key,identity)==identity,(key,identity,series[key])
for src in data['sources'].values():
    assert re.fullmatch('[a-f0-9]{64}',src['sha256'])
assert all(r['date'] is None and r['split']=='train' for r in rows if r['track']=='archive')
assert all(r.get('modelEpoch')==224 for r in rows if r['source']=='Carbamate-BDE-refinement-report.json' and r['split']=='test')
assert all(r.get('accuracyPass') is not None for r in rows if r['track']=='scf')
assert sum(r.get('accuracyPass') is True for r in rows if r['track']=='opt' and r['stage']=='final-ml' and r['metric']=='전체 소요시간')==2
assert next(r['value'] for r in rows if r['track']=='mn' and r['metric']=='TS 후보')==0
for name in ['index.html','dashboard.js','dashboard.css','records.json','evidence.json','METHODS.md']:
    assert (root/name).is_file(),name
assert not any(p.is_dir() for p in root.iterdir()),'Unexpected subdirectory'
print(f"PASS: {len(rows)} observations, {len(tracks)} tracks, provenance, split identities, dates, epochs, accuracy and flat paths")
