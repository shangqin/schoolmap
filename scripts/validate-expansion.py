"""Validate entries safely and summarize coverage without inflating count of schools."""
import argparse
import collections
import json
import pathlib
import re
from urllib.parse import urlparse

ROOT=pathlib.Path(__file__).resolve().parents[1]/"data"/"expansion"
DISTRICTS=set("黄浦区 徐汇区 长宁区 静安区 普陀区 虹口区 杨浦区 闵行区 宝山区 嘉定区 浦东新区 金山区 松江区 青浦区 奉贤区 崇明区".split())
STAGES=("kindergarten","primary","junior","high")
def source(s):
    if not isinstance(s,dict): return False
    u=urlparse(s.get("url",""))
    return u.scheme in {"http","https"} and bool(u.hostname) and u.username is None and bool(s.get("title"))
def key(s):
    return re.sub(r"[\s()（）\u3000]+","",s).strip()
def main():
    a=argparse.ArgumentParser()
    a.add_argument("--allow-pending",action="store_true")
    args=a.parse_args()
    issues=[]
    for stage in STAGES:
        path=ROOT/f"{stage}.json"
        if not path.is_file():
            if not args.allow_pending: issues.append(f"{stage}: missing file")
            print(f"{stage}: pending file")
            continue
        doc=json.loads(path.read_text())
        counts=collections.Counter()
        address_rows=0
        seen=set()
        for i,row in enumerate(doc["rows"]):
            prefix=f"{stage}:{i+1}"
            district=row.get("district")
            name=row.get("name","")
            if district not in (DISTRICTS | ({"上海市"} if stage=="high" else set())) or not name.strip() or row.get("stage")!=stage:
                issues.append(f"{prefix}: school, district or stage invalid")
            if row.get("ownership") not in {"public","private","other","unknown"}:
                issues.append(f"{prefix}: invalid ownership")
            if not row.get("sources") or not all(map(source,row["sources"])):
                issues.append(f"{prefix}: invalid source")
            addresses=row.get("addresses")
            if not isinstance(addresses,list) or not all(isinstance(x,str) and x.strip() for x in addresses):
                issues.append(f"{prefix}: invalid addresses")
            elif addresses: address_rows+=1
            k=(district,key(name))
            if k in seen: issues.append(f"{prefix}: duplicate school/campus name: {name}")
            seen.add(k)
            counts[district]+=1
        coverage=doc.get("coverage",[])
        distinct={z.get("district") for z in coverage}
        if len(distinct)!=len(coverage) or distinct-DISTRICTS:
            issues.append(f"{stage}: duplicate/unknown coverage district")
        for c in coverage:
            if c.get("status") not in {"pending","partial","verified"} or not all(map(source,c.get("sources",[]))):
                issues.append(f"{stage}: invalid coverage record")
            if c.get("status")=="verified" and (not c.get("sources") or not counts[c.get("district")]):
                issues.append(f"{stage}: completeness claim requires named source and rows")
        print(f"{stage}: {len(doc['rows'])} records, {address_rows} with address, {len(set(counts) & DISTRICTS)}/16 districts with records")
        print("  "+"；".join(f"{d} {counts[d]}" for d in sorted(DISTRICTS)))
    if issues: raise SystemExit("\n".join(issues))
if __name__=="__main__": main()
