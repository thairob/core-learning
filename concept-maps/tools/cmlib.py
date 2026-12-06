import json, sys
F="foundation"; A="application"; P="parallel"
# Hands-on activity types the app can build a lesson around:
# growth = money over time with sliders; jars = split an amount into jars;
# sort = put items into buckets; choices = a story where your choices have consequences.
INTERACTIVE_TYPES=("growth","jars","sort","choices")
def L(to,t,why): return {"to":to,"type":t,"why":why}
class Field:
    def __init__(s,fid,name,units,locale="US"):
        s.fid,s.name,s.units,s.locale,s.C=fid,name,units,locale,[]
    def c(s,id,name,unit,summary,prereqs,hook,links,sources,changes=None,heavy=False):
        assert unit in s.units, unit
        s.C.append({"id":f"{s.fid}.{id}","name":name,"unit":unit,"order":len(s.C)+1,"summary":summary,
          "prereqs":[f"{s.fid}.{p}" for p in prereqs],"hook":hook,"links":links,"sources":sources,
          "facts_that_change":changes or [],"heavy":heavy})
    def interactives(s,mapping):
        """Assign each concept the hands-on activity its lesson is built around."""
        for x in s.C:
            k=x["id"].split(".",1)[1]
            if k in mapping:
                assert mapping[k] in INTERACTIVE_TYPES, mapping[k]
                x["interactive"]=mapping[k]
    def finish(s,path):
        ids={x["id"]:x for x in s.C}; err=[]
        if len(ids)!=len(s.C): err.append("duplicate ids")
        for x in s.C:
            for p in x["prereqs"]:
                if p not in ids: err.append(f"{x['id']}: missing prereq {p}")
                elif ids[p]["order"]>=x["order"]: err.append(f"{x['id']}: prereq {p} comes later")
            for l in x["links"]:
                if l["to"].split(".")[0]==s.fid: err.append(f"{x['id']}: same-field link {l['to']}")
        if err: print("\n".join(err)); sys.exit(1)
        doc={"schema_version":1,"field":{"id":s.fid,"name":s.name,"locale":s.locale},
         "units":[{"id":k,"name":v} for k,v in s.units.items()],
         "link_types":{"foundation":"The linked concept explains why this one works.","application":"This concept gets used or shows up in the linked field.","parallel":"Same underlying idea in a different setting."},
         "concepts":s.C}
        json.dump(doc,open(path,"w"),indent=2)
        print(s.fid,len(s.C),"concepts")
