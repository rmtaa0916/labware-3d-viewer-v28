#!/usr/bin/env python3
"""Read-only dependency/evidence query, standard library only."""
import argparse, collections, json
from pathlib import Path
g=json.loads((Path(__file__).parent/"graph.json").read_text())
nodes={x["id"]:x for x in g["nodes"]}
edges=g["links"]
assert len(nodes)==len(g["nodes"]), "duplicate node"
assert all(e["source"] in nodes and e["target"] in nodes for e in edges), "invalid endpoint"
assert len({(e["source"], e["target"], e["relation"]) for e in edges})==len(edges), "duplicate edge"
adj=collections.defaultdict(list)
for e in edges: adj[e["source"]].append(e)
def path(a,b):
    assert a in nodes and b in nodes
    q=collections.deque([(a,[])])
    seen={a}
    while q:
        cur,hops=q.popleft()
        if cur==b: return hops
        for e in adj[cur]:
            if e["target"] not in seen:
                seen.add(e["target"]); q.append((e["target"],hops+[e]))
    return None
ap=argparse.ArgumentParser()
sp=ap.add_subparsers(dest="cmd", required=True)
sp.add_parser("validate")
p=sp.add_parser("query");p.add_argument("terms")
p=sp.add_parser("path");p.add_argument("start");p.add_argument("end")
a=ap.parse_args()
if a.cmd=="validate":
    assert path("native-source","qa")
    assert path("case-distance","qa")
    assert path("printer-constraints","qa")
    assert path("three-export-source","qa")
    print(f"PASS {len(nodes)} nodes {len(edges)} directed edges; 4 required end-to-end paths")
elif a.cmd=="path":
    p=path(a.start,a.end)
    if p is None: raise SystemExit("No directed path")
    for e in p: print(f'{e["source"]} --{e["relation"]}--> {e["target"]}')
else:
    words=a.terms.casefold().split()
    scored=[]
    for n in nodes.values():
        hay=" ".join([n["id"],n["label"],n["detail"]]).casefold()
        score=sum(word in hay for word in words)
        if score: scored.append((score,n))
    for score,n in sorted(scored,key=lambda x:(-x[0],x[1]["id"]))[:8]:
        print(f'{n["id"]}: {n["label"]} | {n["detail"]}')
        for e in adj[n["id"]]: print(f'  --{e["relation"]}--> {e["target"]}')
