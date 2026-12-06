import json,sys,os
names={"pf":"personal-finance","econ":"economics","crit":"critical-thinking","phys":"physics","home":"home-systems","health":"health"}
D={k:json.load(open(f"{sys.argv[1]}/{k}.json")) for k in names}
ids={c["id"]:c for d in D.values() for c in d["concepts"]}
fname={k:d["field"]["name"] for k,d in D.items()}
bad=[(c["id"],l["to"]) for d in D.values() for c in d["concepts"] for l in c["links"] if l["to"] not in ids]
if bad: print("BROKEN:",bad); sys.exit(1)
inb={}
for d in D.values():
    for c in d["concepts"]:
        for l in c["links"]: inb.setdefault(l["to"],[]).append(c["id"])
nolink=[c["id"] for d in D.values() for c in d["concepts"] if not c["links"] and c["id"] not in inb]
print("isolated:",nolink)
out=sys.argv[2]
ACT={"growth":"growth chart with sliders","jars":"split money into jars","sort":"sort items into buckets","choices":"story with choices and consequences"}
for k,d in D.items():
    o=[f"# {d['field']['name']} concept map\n",f"{len(d['concepts'])} concepts in teaching order, US-focused. Generated from `{names[k]}.json`, which is the source of truth.\n",
       "Each concept lists its hook, what it builds on, links to other fields (foundation = the other concept explains this one; application = this concept shows up there; parallel = same idea elsewhere), sources, and facts the app must not hardcode.\n"]
    for u in d["units"]:
        o.append(f"## {u['name']}\n")
        for c in [c for c in d["concepts"] if c["unit"]==u["id"]]:
            o.append(f"### {c['order']}. {c['name']}{' (heavy)' if c['heavy'] else ''}\n\n{c['summary']}\n")
            o.append(f"- **Hook:** {c['hook']}")
            o.append(f"- **Builds on:** {', '.join(ids[p]['name'] for p in c['prereqs']) or 'nothing (entry point)'}")
            if c["links"]: o.append("- **Links out:** "+"; ".join(f"{ids[l['to']]['name']} ({fname[l['to'].split('.')[0]]}, {l['type']}): {l['why']}" for l in c["links"]))
            if c["id"] in inb: o.append("- **Linked from:** "+", ".join(f"{ids[x]['name']} ({fname[x.split('.')[0]]})" for x in inb[c["id"]]))
            if c.get("interactive"): o.append(f"- **Activity:** {ACT[c['interactive']]}")
            o.append(f"- **Sources:** {', '.join(c['sources'])}")
            if c["facts_that_change"]: o.append(f"- **Changes over time:** {'; '.join(c['facts_that_change'])}")
            o.append("")
    open(f"{out}/{names[k]}.md","w").write("\n".join(o)+"\n")
    json.dump(d,open(f"{out}/{names[k]}.json","w"),indent=2)
# summary
tot=sum(len(d["concepts"]) for d in D.values()); links=sum(len(c["links"]) for d in D.values() for c in d["concepts"])
print("total",tot,"concepts,",links,"cross-field links")
from collections import Counter
pair=Counter(tuple(sorted((c["id"].split(".")[0],l["to"].split(".")[0]))) for d in D.values() for c in d["concepts"] for l in c["links"])
for p,n in sorted(pair.items(),key=lambda x:-x[1]): print(p,n)
