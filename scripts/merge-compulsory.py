"""Assemble district-specific snapshots into the two site packs."""
import argparse
import json
import pathlib
import unicodedata

ROOT=pathlib.Path(__file__).resolve().parents[1]/'data'/'expansion'
RANK={'pending':0,'partial':1,'verified':2}

def unique(rows):
    return list({json.dumps(x,ensure_ascii=False,sort_keys=True):x for x in rows}.values())

def norm(s):
    return ''.join(unicodedata.normalize('NFKC',s).split())

def main():
    p=argparse.ArgumentParser()
    p.add_argument('output',type=pathlib.Path)
    args=p.parse_args()
    args.output.mkdir(parents=True,exist_ok=True)
    for stage in ('primary','junior'):
        names={}
        coverage={}
        paths=sorted(ROOT.glob('extra-*.json'))+[ROOT/f'{stage}.json']
        for x in paths:
            if not x.exists():continue
            doc=json.loads(x.read_text())
            if x.name.startswith('extra-'):doc=doc.get(stage,{})
            for y in doc.get('coverage',[]):
                old=coverage.get(y['district'])
                if old is None:
                    coverage[y['district']]=y
                    continue
                status=max((old['status'],y['status']),key=lambda s:RANK[s])
                coverage[y['district']]={'district':y['district'],'status':status,
                    'sources':unique(old.get('sources',[])+y.get('sources',[])),
                    'notes':'；'.join(dict.fromkeys(str(z) for z in [old.get('notes'),y.get('notes')] if z))}
            for y in doc.get('rows',[]):
                k=(y['district'],norm(y['name']))
                old=names.get(k)
                if old is None:
                    names[k]=y
                    continue
                row={**y,**old}
                row['addresses']=list(dict.fromkeys(old.get('addresses',[])+y.get('addresses',[])))
                row['sources']=unique(old['sources']+y['sources'])
                row['fields']={**y.get('fields',{}),**old.get('fields',{})}
                if row.get('ownership')=='unknown':row['ownership']=y.get('ownership','unknown')
                names[k]=row
        if names or coverage:
            dest=args.output/f'{stage}.json'
            dest.write_text(json.dumps({'rows':list(names.values()),'coverage':list(coverage.values())},ensure_ascii=False,separators=(',',':'))+'\n')
            print(stage,len(names),len({k[0] for k in names}))
if __name__=='__main__': main()
