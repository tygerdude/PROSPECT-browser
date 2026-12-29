"""Build scouting_desk.html from a generated recruits CSV.
usage: python build.py            (reads data/ and src/, writes dist/scouting_desk.html)
       python build.py recruits.csv [out.html] [roster.xlsx|roster.csv]
The CSV is generated once (prospect_generator); this just bakes it into the page as the default class."""
import csv, json, sys, os
here=os.path.dirname(os.path.abspath(__file__))
DATA=os.path.join(here,'data'); SRC=os.path.join(here,'src')
src=sys.argv[1] if len(sys.argv)>1 else os.path.join(DATA,'recruits_2026.csv')
out=sys.argv[2] if len(sys.argv)>2 else os.path.join(here,'dist','scouting_desk.html')
os.makedirs(os.path.dirname(out),exist_ok=True)
rows=list(csv.reader(open(src,encoding='utf-8-sig')))
hdr=[h.strip() for h in rows[0]]; body=[r for r in rows[1:] if len(r)==len(hdr)]
def conv(v):
    try: return int(v)
    except ValueError:
        try: return float(v)
        except ValueError: return v
data="const COLS_DATA=%s;\nconst ROWS_DATA=%s;"%(json.dumps(hdr),json.dumps([[conv(v) for v in r] for r in body],separators=(',',':')))
roster_js=''
rp=sys.argv[3] if len(sys.argv)>3 else os.path.join(DATA,'Starting_Roster.xlsx')
if os.path.exists(rp):
    if rp.lower().endswith('.xlsx'):
        import openpyxl
        ws=openpyxl.load_workbook(rp).worksheets[0]
        rr=[list(r) for r in ws.iter_rows(values_only=True) if any(c is not None for c in r)]
    else:
        rr=list(csv.reader(open(rp,encoding='utf-8-sig')))
    rh=[str(h).strip() for h in rr[0]]
    ros=[]
    for r in rr[1:]:
        o={h:(conv(v.strip()) if isinstance(v,str) and h not in('height',) and not any(k in h for k in('name','city','state','motivation')) else (v.strip() if isinstance(v,str) else v)) for h,v in zip(rh,r)}
        if o.get('first_name'): ros.append(o)
    roster_js='const ROSTER_DATA=%s;'%json.dumps(ros,separators=(',',':'))
    print('roster:',len(ros),'players')
riv=''
rp_=os.path.join(DATA,'rivals.json')
if os.path.exists(rp_):riv='const RIVALS_DATA='+open(rp_).read()+';'
coach={'name':'Luke Young','level':1,'bg':'ga'}
cp_=os.path.join(DATA,'Coach.xlsx')
if os.path.exists(cp_):
    import openpyxl
    cw=openpyxl.load_workbook(cp_).worksheets[0];cr=[c.value for c in list(cw.iter_rows(min_row=2,max_row=2))[0]]
    BGK={'high school teacher':'teacher','graduate assistant':'ga','physical trainer':'trainer'}
    if cr[0]:coach['name']=str(cr[0])
    if cr[1]:coach['level']=int(cr[1])
    if cr[2]:coach['bg']=BGK.get(str(cr[2]).strip().lower(),'ga')
coach_js='const COACH_DEFAULT='+json.dumps(coach)+';'
tpl=open(os.path.join(SRC,'template.html'),encoding='utf-8').read()
phr=open(os.path.join(SRC,'phrases.js'),encoding='utf-8').read()
html=tpl.replace('/*COACH*/',coach_js).replace('/*PHRASES*/',phr).replace('/*DATA*/',data).replace('/*ROSTER*/',roster_js).replace('/*RIVALS*/',riv).replace('/*NAMEDATA*/','const NAMEDATA_B64="'+open(os.path.join(DATA,'namedata.b64')).read()+'";').replace('/*SCHEDTEAMS*/',open(os.path.join(SRC,'schedteams.js'),encoding='utf-8').read()).replace('/*HUBSIM*/',open(os.path.join(SRC,'hubsim.js'),encoding='utf-8').read()).replace('/*HUBUI*/',open(os.path.join(SRC,'hubui.js'),encoding='utf-8').read()).replace('/*CLASSGEN*/',open(os.path.join(SRC,'classgen.js'),encoding='utf-8').read())
open(out,'w',encoding='utf-8').write(html)
print(out,len(html)//1024,'KB',len(body),'prospects')
