"""Validate dashboard snapshots, scientific series and source evidence without generated directories."""
import json,math,pathlib,re
def validate(data,evidence,workflow):
    rows=data['observations']
    assert len({r['id'] for r in rows})==len(rows)
    tracks={t['id'] for t in data['tracks']}
    proof={v['id']:v for v in evidence['extractedValues']}
    series={}
    for r in rows:
        assert r['track'] in tracks and r['source'] in data['sources']
        assert r['date'] is None or re.fullmatch(r'\d{4}-\d{2}-\d{2}',r['date'])
        assert r['date'] is None or r['date']<=data['asOf']
        assert isinstance(r['value'],(float,int)) and math.isfinite(r['value'])
        assert proof[r['id']]['value']==r['value'] and proof[r['id']]['field']==r['field']
        key=(r['track'],r['series'],r['metric'])
        identity=(r['unit'],r['split'],r['frames'])
        assert series.setdefault(key,identity)==identity
    for src in data['sources'].values():assert re.fullmatch('[a-f0-9]{64}',src['sha256'])
    assert all(r['date'] is None and r['split']=='train' for r in rows if r['track']=='archive')
    assert all(r.get('modelEpoch')==224 for r in rows if r['source']=='Carbamate-BDE-refinement-report.json' and r['split']=='test')
    assert all(r.get('accuracyPass') is not None for r in rows if r['track']=='scf')
    assert sum(r.get('accuracyPass') is True for r in rows if r['track']=='opt' and r['stage']=='final-ml' and r['metric']=='전체 소요시간')==2
    assert next(r['value'] for r in rows if r['track']=='mn' and r['metric']=='TS 후보')==0
    assert workflow['schema']=='mlip-biocc.workflow.v1'
    assert workflow['timezone']=='Asia/Seoul'
    assert len(workflow['workflows'])==4
    assert all(len(w['stages'])==13 for w in workflow['workflows'])
    assert sum(w['frames'] for w in workflow['workflows'])==workflow['learning']['liveFrames']
    totals=workflow['stageTotals']
    statuses=[s['status'] for w in workflow['workflows'] for s in w['stages']]
    assert len(statuses)==52 and totals['total']==52
    for status in ('running','completed','failed','pending'):assert statuses.count(status)==totals[status]
    workers=workflow['learning']['workers'];resource=workflow['resources']
    assert len(workers)==resource['workerCount']
    assert len({w['member'] for w in workers})==len(workers)
    assert sum(w['assignedCores'] for w in workers)==resource['assignedCores']==96
    assert math.isfinite(resource['actualCores']) and 0<=resource['actualCores']<=96
    assert resource['sampleSeconds']>0
    best=workflow['learning']['bestCheckpoint']
    assert best['frames']==workflow['learning']['checkpointValidationFrames']==8
    assert re.fullmatch('[a-f0-9]{64}',best['cohortSHA256'])
    assert all(c['cohortSHA256']==best['cohortSHA256'] for c in workflow['learning']['allSavedCheckpoints'])
    assert best['selectionScore']==min(c['selectionScore'] for c in workflow['learning']['allSavedCheckpoints'])
    for r in rows:
        if r['source']=='Mn-carbamate-dashboard.json':
            value=workflow
            for key in r['field'].split('.'):value=value[key]
            assert value==r['value'] and r['frames']==8
            assert r['series']=='mn-workflow-validation-8' and r['split']=='validation'
    assert workflow['publication']['websiteDirectServerPolling'] is False
    assert workflow['protocol']['charge']==1 and workflow['protocol']['multiplicity']==5
    print(f"PASS: {len(rows)} observations; 4 workflows / 52 stages; {len(workers)} learners; separate 8/30-frame validation; provenance and resource measurements")
if __name__=='__main__':
    root=pathlib.Path(__file__).resolve().parent
    validate(*(json.loads((root/name).read_text(encoding='utf-8')) for name in ('records.json','evidence.json','workflow.json')))
    for name in ('index.html','dashboard.js','dashboard.css','records.json','evidence.json','workflow.json','METHODS.md'):
        assert (root/name).is_file(),name
    assert not any(p.is_dir() and p.name!='.git' for p in root.iterdir()),'Unexpected subdirectory'
