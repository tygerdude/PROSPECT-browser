/* Game simulator (port of game_simulator_mk8.py), run in 4-minute segments with lineup changes in between.
   Every possession records events (with game-clock times) so the page can play them back as a live game. */
const HubSim=(function(){
const TUNING={TO_HALVING_EDGE:17.0,TO_SHAPE_P:1.0,BH_TO_BASE_INIT:0.0082,BH_TO_BASE_SHOT:0.023,BH_TO_MIN:0.002,BH_TO_MAX:0.250,
 PASS_TO_BASE:0.0131,PASS_TO_MIN:0.002,PASS_TO_MAX:0.150,TO_RUSH_GROWTH:1.6,PASS_DECISION_W:0.1,PASS_SHOT_BONUS:0.04,PASS_SETUP_W:0.3,
 SHAPE_POWER:3.0,BLOCK_BASE:0.072,BLOCK_K:0.17,BLOCK_MAX:0.55,BLOCK_HEIGHT_W:0.4,SHOT_SKILL_SCALE:0.05,SHOT_BASE_BOOST:0.06,THREE_ADJ:-0.087,
 CONTEST_HEIGHT_W:0.02,CONTEST_PHYS_W:0.02,CONTEST_DIVISOR:4000.0,CONTEST_SMOOTH_MAX:0.07,CONTEST_SMOOTH_SPAN:25.0,CONTEST_SMOOTH_P:2.0,
 FORM_POS_SCALE:0.7,FORM_GAME_SD:0.04,FORM_SEG_MIN:4,FORM_PLAYER_SD:0.035,RES_K:1.5,RES_MAX:0.06,RES_PRIOR:12,LEAGUE_3P:0.34,LEAGUE_2P:0.48,
 FOUL_CHANCE:0.20,HOME_FOUL:0.10,FOUL_DISC_W:0.5,FT_BASE:0.60,FT_SLOPE:0.005,COHESION_W:0.5,FATIGUE_PERIOD_MIN:4,FATIGUE_BASE_LOSS:10.0,
 FATIGUE_STAMINA_SLOPE:20.0/30.0,FATIGUE_RECOVER:10.0,FATIGUE_HALFTIME:50.0,OT_RECOVER:50.0,FATIGUE_STEP:10.0,FATIGUE_PENALTY:0.5,COHESION_MODE:0,FORM_SD:0.025,ACTION_MOD_SCALE:0.0003,
 REB_SLOPE:0.0165,REB_HEIGHT_W:0.25,REB_STR_W:0.10,REB_PICK_POWER:1.0,REB_CRASH:0.45,FIRST_LOOK_PENALTY:4.5,SF_PASS_BIAS:1.12,
 USAGE_SOFT_CAP:0.4,USAGE_CAP_K:2800.0,USAGE_CAP_POWER:2.0,SKILL_CURVE_P:2.5};
const T=TUNING,PIVOT=15.5;
const CURVED=['finesse_finishing','power_finishing','set_shooting','movement_shooting','deep_shooting','ball_handling','passing','interior_defense','defensive_positioning','defensive_reaction','perimeter_defense','defensive_awareness','instincts','cohesion','athleticism','strength','stamina'];
const ATTRIBUTES=['finesse_finishing','power_finishing','set_shooting','movement_shooting','deep_shooting','ball_handling','passing','rebounding','instincts','cohesion','interior_defense','defensive_positioning','perimeter_defense','defensive_reaction','defensive_awareness','athleticism','strength','stamina','durability','confidence','maturity','competitive','disciplined','clutch'];
const OFFSK=['finesse_finishing','power_finishing','set_shooting','movement_shooting','deep_shooting'];
const SHOT_ATTR={three:'deep_shooting','catch-and-shoot':'set_shooting',jumper:'movement_shooting',drive:'finesse_finishing',post:'power_finishing'};
const DEF_COUNTERS={finesse_finishing:['interior_defense','defensive_positioning'],power_finishing:['interior_defense','defensive_reaction'],set_shooting:['perimeter_defense','defensive_reaction'],movement_shooting:['defensive_positioning','defensive_awareness'],deep_shooting:['perimeter_defense','defensive_awareness']};
const EVENTS=[['drive','finesse_finishing',2],['jumper','movement_shooting',2],['catch-and-shoot','set_shooting',2],['post','power_finishing',2],['three','deep_shooting',3]];
const FIRST_EVENTS=[['drive','finesse_finishing',2],['jumper','movement_shooting',2],['three','deep_shooting',3]];
const BLOCK_MULT={drive:1.3,post:1.5,jumper:0.8,'catch-and-shoot':0.5,three:0.3};
const POSITIONS=['PG','SG','SF','PF','C'];
const TARGET_H={PG:73,SG:75,SF:78,PF:80,C:82};
const POS_MATCH={PG:['PG','SG'],SG:['PG','SG','SF'],SF:['SG','SF','PF'],PF:['SF','PF','C'],C:['PF','C']};
const PHRASE={drive:'drives to the hoop',jumper:'pulls up for a jumper',three:'launches a three','catch-and-shoot':'catches and shoots',post:'goes to work in the post'};

let G=null,R=Math.random;
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rint=(a,b)=>a+Math.floor(R()*(b-a+1));
const gauss=(m,s)=>{let u=0,v;while(!u)u=R();v=R();return m+s*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const choice=a=>a[Math.floor(R()*a.length)];
function choices(arr,w){let tot=0;for(const x of w)tot+=x;let u=R()*tot;for(let i=0;i<arr.length;i++){u-=w[i];if(u<=0)return arr[i]}return arr[arr.length-1]}
const sum=a=>a.reduce((x,y)=>x+y,0);
const r2=x=>Math.round(x*100)/100;
function heightIn(h){const m=String(h||'').match(/(\d+)\s*'\s*(\d+)?/);return m?(+m[1])*12+(+m[2]||0):72}
function curve(v,p){p=p==null?T.SKILL_CURVE_P:p;v=Math.max(1,v);if(p===1)return v;const d=v-PIVOT,reach=d>=0?(30-PIVOT):(PIVOT-1);return r2(PIVOT+(d>=0?1:-1)*reach*Math.pow(Math.abs(d)/reach,p))}

function Player(row,team,pos){
  const p={id:row.prospect_id||row.rid||row.id,team,pos,first:String(row.first_name||'').trim(),last:String(row.last_name||'').trim(),
    height:row.height,h:heightIn(row.height),weight:+row.weight||0,star:+row.star_rating||0,overall:+row.overall||0,fatigue:100,on:false,coh:0,sec:0};
  p.name=p.first+' '+p.last;p.attrs={};
  ATTRIBUTES.forEach(a=>{const v=parseInt(row[a],10);p.attrs[a]=isNaN(v)?0:v});
  p.raw=Object.assign({},p.attrs);p.eff=Object.assign({},p.attrs);
  const rs=parseInt(row.resilient,10);p.resilient=isNaN(rs)?15:rs;
  CURVED.forEach(a=>{if(a in p.attrs)p.attrs[a]=curve(p.attrs[a])});
  p.box={points:0,fgm:0,fga:0,tpm:0,tpa:0,fta:0,ftm:0,assists:0,turnovers:0,steals:0,blocks:0,def_stops:0,def_poss:0,usage_penalty:0,off_reb:0,def_reb:0,tot_reb:0,fouls:0};
  return p}
function recompute(p){
  const pen=T.FATIGUE_PENALTY*(100-p.fatigue)/T.FATIGUE_STEP;
  CURVED.concat(['rebounding']).forEach(k=>{let v=p.raw[k];if(p.coh>0&&k!=='cohesion')v=Math.min(30,v+p.coh);if(pen>0)v=Math.max(1,v-pen);p.eff[k]=v;p.attrs[k]=CURVED.includes(k)?curve(v):v})}
const fatRate=p=>T.FATIGUE_BASE_LOSS+(30-p.raw.stamina)*T.FATIGUE_STAMINA_SLOPE;
function fatigueUpdate(timeLeft,players,ot){
  if(ot)return;
  const period=Math.floor(Math.max(0,G.total-timeLeft)/(T.FATIGUE_PERIOD_MIN*60));
  while(G.fatPeriod<period){G.fatPeriod++;players.forEach(p=>{if(p.on)p.fatigue=Math.max(0,p.fatigue-fatRate(p));else p.fatigue=Math.min(100,p.fatigue+T.FATIGUE_RECOVER);recompute(p)});
    if(G.fatPeriod===5)players.forEach(p=>{p.fatigue=Math.min(100,p.fatigue+T.FATIGUE_HALFTIME);recompute(p)})}}
function applyCohesion(ta,tb,all){
  G.fatPeriod=0;all.forEach(p=>{p.fatigue=100;p.coh=0});
  const ca=sum(ta.map(p=>p.raw.cohesion))/ta.length,cb=sum(tb.map(p=>p.raw.cohesion))/tb.length;
  const bonus=T.COHESION_W*Math.abs(ca-cb),better=ca>cb?'A':'B';
  if(bonus>0)all.forEach(p=>{if(p.team===better)p.coh=bonus});
  all.forEach(p=>{p.eff=Object.assign({},p.raw);CURVED.forEach(k=>{p.attrs[k]=curve(p.raw[k])});recompute(p)});
  return bonus}
const shape=e=>(e>=0?1:-1)*Math.pow(Math.abs(e)/15,T.SHAPE_POWER);
function toChance(base,edge,lo,hi){const x=edge/T.TO_HALVING_EDGE,f=(x>=0?1:-1)*Math.pow(Math.abs(x),T.TO_SHAPE_P);return Math.max(lo,Math.min(hi,base*Math.pow(2,-f)))}
const passBonus=p=>p?T.PASS_SHOT_BONUS*(p.attrs.passing-15.5)/14.5:0;
function blockChance(sh,df,ev){
  const blocker=(df.attrs.interior_defense+df.attrs.defensive_reaction)/2+T.BLOCK_HEIGHT_W*(df.h-76);
  const ss=sh.attrs[SHOT_ATTR[ev]];
  return Math.max(0,Math.min(T.BLOCK_MAX,T.BLOCK_BASE*(BLOCK_MULT[ev]||1)+T.BLOCK_K*shape(blocker-ss)))}
function fdraw(sd){const z=gauss(0,sd);return z>0?z*T.FORM_POS_SCALE:z}
function refreshForm(tl){
  const segLen=Math.max(1,T.FORM_SEG_MIN)*60,seg=Math.floor(Math.max(0,G.total-tl)/segLen);
  if(G.formSeg==null){['A','B'].forEach(t=>{G.formGame[t]=fdraw(T.FORM_GAME_SD)});G.pform={}}
  if(seg!==G.formSeg){G.formSeg=seg;['A','B'].forEach(t=>{G.form[t]=G.formGame[t]+fdraw(T.FORM_SD)})}}
function playerForm(p){if(T.FORM_PLAYER_SD<=0)return 0;if(!(p.id in G.pform))G.pform[p.id]=fdraw(T.FORM_PLAYER_SD);return G.pform[p.id]}
function tally(sh,ev,made){const t=G.teamShots[sh.team];t[0]++;t[1]+=made?1:0;t[2]+=ev==='three'?T.LEAGUE_3P:T.LEAGUE_2P}
function resBonus(sh){const t=G.teamShots[sh.team];if(!t||t[0]<=0)return 0;const att=t[0];const def=Math.max(0,t[2]/att-t[1]/att)*att/(att+T.RES_PRIOR);return Math.min(T.RES_MAX,T.RES_K*(sh.resilient/30)*def)}

/* ---- event feed ---- */
function ev(kind,text,o){G.events.push(Object.assign({kind,text,def:G.curDef?G.curDef.id:null,cd:(kind==='make'||kind==='miss'||kind==='foul'||kind==='block')?(G.lastCd==null?null:G.lastCd):null,t:Math.max(G.hardT||0,G.possStart-G.secs),a:G.score.A,b:G.score.B,seg:G.seg},o||{}))}
const sn=p=>p.first.charAt(0)+'. '+p.last;

/* ---- helpers ---- */
const primaryHandler=team=>{const pgs=team.filter(p=>p.pos==='PG');const pool=pgs.length?pgs:team;return pool.reduce((m,p)=>p.attrs.ball_handling>m.attrs.ball_handling?p:m,pool[0])};
const offAvg=p=>sum(OFFSK.map(s=>p.attrs[s]))/OFFSK.length/2;
function chooseOffPlayer(team){return choices(team,team.map(p=>Math.max(1,p.attrs.confidence+sum(OFFSK.map(s=>p.attrs[s])))))}
function bhCheck(handler,defender,am,fast,first,rush){
  rush=rush||0;const ro=rint(1,20),rd=rint(1,20);
  const off=handler.attrs.ball_handling+ro+am+(fast?10:0)+(first?5:0),def=defender.attrs.instincts+rd;
  const diff=Math.round((off-def)*10)/10,succ=first?15:10;
  const edge=(off-ro)-(def-rd);
  const base=(first?T.BH_TO_BASE_SHOT:T.BH_TO_BASE_INIT)*(1+T.TO_RUSH_GROWTH*rush);
  const tc=toChance(base,edge,T.BH_TO_MIN,T.BH_TO_MAX);
  let result='continue',mod=0;
  if(R()<tc){result='turnover'}else if(diff<=-1)mod=-5;else if(diff>=succ)mod=5;
  return{result,mod,used:rint(2,7)}}
function passTarget(handler,team,event){
  const targets=team.filter(p=>p!==handler);
  const maxr=Math.trunc(35-(handler.attrs.passing-1)*(34/29));
  const w=targets.map(t=>{const s=t.attrs[SHOT_ATTR[event[0]]],o=offAvg(t),iq=rint(1,Math.max(1,maxr));let x=s*0.35+o*0.35+iq*0.3;if(t.pos==='SF')x*=T.SF_PASS_BIAS;return x});
  return choices(targets,w)}
function contest(sh,df,en,am){
  const offSkill=sh.attrs[SHOT_ATTR[en]];
  const defSkill=df.attrs[choice(DEF_COUNTERS[SHOT_ATTR[en]])];
  const hadj=Math.round((sh.h-df.h)*T.CONTEST_HEIGHT_W);
  let ph=0;
  if(en==='post'||en==='jumper')ph=sh.attrs.strength-df.attrs.strength;
  else if(en==='drive'||en==='catch-and-shoot'||en==='three')ph=sh.attrs.athleticism-df.attrs.athleticism;
  ph=Math.round(ph*T.CONTEST_PHYS_W);
  const cdv=(offSkill+am+hadj+ph+rint(1,10))-(defSkill+am+rint(1,10));G.lastCd=cdv;return cdv}
const rebRating=p=>p.attrs.rebounding+T.REB_HEIGHT_W*(p.h-76)+T.REB_STR_W*(p.attrs.strength-15);
const pickByRating=team=>choices(team,team.map(p=>Math.pow(Math.max(1,rebRating(p)),T.REB_PICK_POWER)));
function reboundEvent(off,def){
  const d=pickByRating(def);
  if(R()>=T.REB_CRASH)return[d,false];
  const o=pickByRating(off);
  const pOff=Math.max(0.01,Math.min(0.99,0.5+T.REB_SLOPE*(rebRating(o)-rebRating(d))));
  return R()<pOff?[o,true]:[d,false]}
function compMod(p,ts,os){
  const comp=p.attrs.competitive,lead=ts-os;
  if(Math.abs(lead)<=10)return 0;
  if(lead>0){if(lead<=20)return comp>=25?2:comp>=10?-2:-4;return comp>=25?0:comp>=10?-4:-6}
  if(lead>=-20)return comp>=25?3:comp>=10?0:-3;
  return comp>=25?6:comp>=10?-3:-6}
/* shot type: four categories (finish, jumper, catch-and-shoot, three), each weighted by his rating in it.
   "Finish" is drive and post combined: its rating blends his better and worse finishing skill 65/35.
   When finish is picked, drive vs post is weighted 65/35 toward his better skill, times a position split: guards 60 finesse / 40 power, power forwards and centers 60 power / 40 finesse.
   Catch-and-shoot and three carry a universal 60/40 weight (1.2 and 0.8). The first decision leaves out catch-and-shoot. */
const POS_CAT={PG:[1,1,1,1],SG:[1,1,1,1],SF:[1,1,1,1],PF:[1.12,1,0.93,1],C:[1.12,1,0.93,1]};   /* position nudges to [finish, jumper, catch-and-shoot, three] */
const FINISH_BETTER=0.65,CS_W=1.2,THREE_W=0.8,POS_FINISH={PG:0.6,SG:0.6,SF:0.5,PF:0.4,C:0.4};   /* share to finesse (drive); the rest to power (post) */
function pickShot(p,first){
  const f=p.eff.finesse_finishing,w=p.eff.power_finishing,hi=Math.max(f,w),lo=Math.min(f,w);
  const pc=POS_CAT[p.pos]||[1,1,1,1];
  const wt=[FINISH_BETTER*hi+(1-FINISH_BETTER)*lo,p.eff.movement_shooting,first?0:p.eff.set_shooting*CS_W,p.eff.deep_shooting*THREE_W].map((x,i)=>Math.max(0.01,(x||0)*pc[i]));
  const t=choices([0,1,2,3],wt);
  if(t===1)return EVENTS[1];if(t===2)return EVENTS[2];if(t===3)return EVENTS[4];
  const fs=POS_FINISH[p.pos]!=null?POS_FINISH[p.pos]:0.5,driveBetter=f===w?null:f>w;
  const bd=driveBetter===null?0.5:(driveBetter?FINISH_BETTER:1-FINISH_BETTER);
  const dw=bd*fs,pw=(1-bd)*(1-fs);
  return R()<dw/(dw+pw)?EVENTS[0]:EVENTS[3]}
const decisionEvent=(n,forced,p)=>p?pickShot(p,!forced&&n===1):((!forced&&n===1)?choice(FIRST_EVENTS):choice(EVENTS));
function decisionCheck(handler,team,n,fast,setup){
  const event=decisionEvent(n,false,handler),target=passTarget(handler,team,event);
  const cb=Math.max(0,5-handler.attrs.confidence/6);
  const shootMod=rint(1,10),passMod=rint(1,20);
  let usage=handler.box.usage_penalty;handler.box.usage_penalty=0;
  const tfga=sum(team.map(p=>p.box.fga));
  if(tfga>=12){const share=handler.box.fga/tfga;usage-=Math.pow(Math.max(0,share-T.USAGE_SOFT_CAP),T.USAGE_CAP_POWER)*T.USAGE_CAP_K}
  const pressure=n>1?(n-2)*3:-T.FIRST_LOOK_PENALTY;
  const shootScore=(5-cb)+offAvg(handler)+shootMod+usage+pressure+(fast?13:0)+setup;
  const passScore=cb+offAvg(target)+passMod+T.PASS_DECISION_W*(handler.attrs.passing-15);
  if(shootScore>=passScore)return{d:'shoot',event,target:null,used:rint(4,6)};
  return{d:'pass',event,target,used:rint(1,3)}}
function shotPct(en,sh){
  const sk=sh.attrs[SHOT_ATTR[en]];
  const rg={finesse_finishing:[.30,.60],power_finishing:[.35,.65],set_shooting:[.30,.55],movement_shooting:[.25,.50],deep_shooting:[.20,.45]}[SHOT_ATTR[en]];
  const pct=rg[0]+(sk-1)*(rg[1]-rg[0])/29,mid=(rg[0]+rg[1])/2;
  return mid+T.SHOT_SKILL_SCALE*(pct-mid)+T.SHOT_BASE_BOOST+(en==='three'?T.THREE_ADJ:0)}
const clutchMod=(p,tl)=>tl>600?0:((p.attrs.clutch-15)/15)*0.05;
function shotEvent(sh,df,event,am,tl,forced,fast,pbonus){
  const en=event[0],pts=event[2];
  const base=shotPct(en,sh);
  let fin=base+am*T.ACTION_MOD_SCALE+(forced?-0.05:0)+clutchMod(sh,tl)+(fast?0.20:0);
  fin+=G.form[sh.team]+playerForm(sh)+pbonus+resBonus(sh);
  const cd=contest(sh,df,en,am);
  if(R()<blockChance(sh,df,en)){tally(sh,en,false);return{block:true}}
  const x=cd/T.CONTEST_SPAN_FIX;
  const cm=(x>=0?1:-1)*T.CONTEST_SMOOTH_MAX*Math.min(1,Math.pow(Math.abs(x),T.CONTEST_SMOOTH_P));
  fin=Math.max(0.05,Math.min(0.95,fin+cm));
  const ok=R()<fin,used=rint(1,3);
  let sc=ok?pts:0,fouled=false,fta=0,ftm=0;
  if(en==='drive'||en==='post'){
    const disc=df.attrs.disciplined!=null?df.attrs.disciplined:15;
    let pf=T.FOUL_CHANCE*(1+T.FOUL_DISC_W*(15-disc)/15);
    if(G.home)pf*=(G.home===sh.team?1+T.HOME_FOUL:1-T.HOME_FOUL);   /* home court: the home team draws a few more fouls, the visitors a few fewer */
    if(R()<Math.max(0,pf)){fouled=true;const ftp=T.FT_BASE+T.FT_SLOPE*sh.eff.set_shooting;fta=2;for(let i=0;i<fta;i++)if(R()<ftp)ftm++;sc+=ftm}}
  if(!(fouled&&!ok))tally(sh,en,ok);
  G.shotInfo={fg:ok,foul:fouled,fta,ftm};
  return{block:false,points:sc,used,ok,fouled,fta,ftm}}
T.CONTEST_SPAN_FIX=T.CONTEST_SMOOTH_SPAN;
function chooseDefender(def,off){const d=chooseDefender0(def,off);G.curDef=d;return d}
function chooseDefender0(def,off){
  const roll=R();
  if(roll<0.60){const ex=def.filter(p=>p.pos===off.pos);if(ex.length)return choice(ex)}
  if(roll<0.90){const mp=POS_MATCH[off.pos]||[],gm=def.filter(p=>mp.includes(p.pos));if(gm.length)return choice(gm)}
  return choices(def,def.map(p=>p.attrs.defensive_awareness+p.attrs.defensive_reaction))}

/* record a finished shot (made / missed / fouled) into the box and the event feed; returns points */
function logShot(sh,df,event,res,assister,secStamp){
  const b=sh.box,en=event[0];
  if(!(res.fouled&&!res.ok)){b.fga++;if(en==='three')b.tpa++}
  b.fta+=res.fta;b.ftm+=res.ftm;df.box.def_poss++;
  let made=0;
  if(res.points>0){
    if(res.ok){b.fgm++;if(en==='three')b.tpm++;made=event[2]}
    b.points+=res.points;b.usage_penalty=-2;
    if(res.ok&&assister&&(en==='jumper'||en==='catch-and-shoot'||en==='three'))assister.box.assists++;
  }else{df.box.def_stops++;b.usage_penalty=-4}
  G.score[sh.team]+=res.points;
  const nm=sn(sh);
  if(res.ok)ev('make',nm+' '+PHRASE[en]+' and scores'+(en==='three'?' (3)':' (2)')+(assister&&(en==='jumper'||en==='catch-and-shoot'||en==='three')?' off '+sn(assister)+"'s pass":'')+(res.fouled?'. Fouled by '+sn(df)+', and he makes '+res.ftm+' of '+res.fta+' at the line':'')+'.',{team:sh.team,actor:sh.id,pts:res.points,shot:en});
  else if(res.fouled)ev('foul',nm+' is fouled by '+sn(df)+' on the '+(en==='drive'?'drive':'post move')+' and makes '+res.ftm+' of '+res.fta+' at the line.',{team:sh.team,actor:sh.id,pts:res.points,shot:en});
  else ev('miss',nm+' '+PHRASE[en]+' and misses.',{team:sh.team,actor:sh.id,pts:0,shot:en});
  return res.points}
function logBlock(sh,df,event){
  sh.box.fga++;if(event[0]==='three')sh.box.tpa++;df.box.def_poss++;df.box.def_stops++;df.box.blocks++;sh.box.usage_penalty=-6;
  ev('block',sn(df)+' swats '+sn(sh)+"'s "+(event[0]==='three'?'three':event[0]==='drive'?'drive':'shot')+' away.',{team:df.team,actor:df.id,pts:0,shot:event[0]})}

/* ---- one possession ---- */
function possession(off,def,timeLeft,handler,fastActive,ts,os,lim){
  let secs=0,decisionCount=1,am=0,fastUsed=false,lastPasser=null;
  G.possStart=timeLeft;G.secs=0;
  let defender=chooseDefender(def,handler);
  let bh=bhCheck(handler,defender,am+compMod(handler,ts,os),fastActive,false);
  secs+=bh.used;G.secs=secs;
  if(bh.result==='turnover'&&!(lim!=null&&secs>=lim)){handler.box.turnovers++;defender.box.steals++;ev('turnover',sn(handler)+' loses the ball, stolen by '+sn(defender)+'.',{team:handler.team,actor:handler.id,pts:0});return{pts:0,secs,fb:defender}}
  am=bh.mod;
  ev('bring',sn(handler)+' brings it up'+(fastActive?' in transition':'')+'.',{team:handler.team,actor:handler.id,pts:0});
  while(secs<30){
    const setup=lastPasser?T.PASS_SETUP_W*(lastPasser.attrs.passing-15.5):0;
    let dc=decisionCheck(handler,off,decisionCount,fastActive,setup);
    secs+=dc.used;G.secs=secs;
    let decision=dc.d,event=dc.event;
    const buzzer=lim!=null&&secs>=lim;
    if(secs>=27||buzzer){decision='shoot';event=decisionEvent(decisionCount,true,handler)}
    decisionCount++;
    if(decision==='shoot'){
      const useFast=fastActive&&!fastUsed;if(useFast)fastUsed=true;
      if(event[0]==='drive'||event[0]==='jumper'||event[0]==='post'){
        defender=chooseDefender(def,handler);
        const b2=bhCheck(handler,defender,am+compMod(handler,ts,os),fastActive,true,decisionCount-2);
        secs+=b2.used;G.secs=secs;
        if(b2.result==='turnover'&&!(lim!=null&&secs>=lim)){handler.box.turnovers++;defender.box.steals++;ev('turnover',sn(handler)+' is stripped by '+sn(defender)+' on the way to the rim.',{team:handler.team,actor:handler.id,pts:0});return{pts:0,secs,fb:defender}}
        am=b2.mod}
      const shooter=handler;defender=chooseDefender(def,handler);
      const forced=secs>=27||buzzer;
      const res=shotEvent(shooter,defender,event,am,timeLeft,forced,useFast,passBonus(lastPasser));
      if(res.block){secs+=1;G.secs=secs;logBlock(shooter,defender,event);return{pts:0,secs,fb:null}}
      secs+=res.used;G.secs=secs;
      const pts=logShot(shooter,defender,event,res,lastPasser);
      if(pts===0||!res.ok&&res.fouled===false){}
      if(pts>0)return{pts,secs,fb:null};
      if(res.fouled)return{pts,secs,fb:null};
      if(lim!=null&&secs>=lim)return{pts:0,secs,fb:null};   /* the buzzer sounded on his shot: no rebound is played */
      const [rb,isOff]=reboundEvent(off,def);
      rb.box.tot_reb++;
      if(isOff){rb.box.off_reb++;ev('oreb',sn(rb)+' crashes the glass for the offensive rebound.',{team:rb.team,actor:rb.id,pts:0});return{pts:'OREB',secs,fb:rb}}
      rb.box.def_reb++;ev('dreb',sn(rb)+' grabs the defensive rebound.',{team:rb.team,actor:rb.id,pts:0});return{pts:0,secs,fb:null}}
    /* pass */
    if(fastActive&&!fastUsed)fastUsed=true;
    const passer=handler,receiver=dc.target,rp=rint(1,20),rd=rint(1,20),cm=compMod(passer,ts,os);
    const passerScore=passer.attrs.passing+rp+am+cm;
    const defCoh=sum(def.map(p=>p.attrs.cohesion))/def.length;
    const defScore=((receiver.attrs.cohesion*0.5+defCoh*0.5)/2)+rd;
    const diff=Math.round((passerScore-defScore)*10)/10;
    const pedge=passer.attrs.passing+am+cm-(receiver.attrs.cohesion+defCoh)/2;
    const pto=toChance(T.PASS_TO_BASE*(1+T.TO_RUSH_GROWTH*(decisionCount-2)),pedge,T.PASS_TO_MIN,T.PASS_TO_MAX);
    if(R()<pto&&!(lim!=null&&secs>=lim)){passer.box.turnovers++;const th=choice(def);th.box.steals++;ev('turnover',sn(passer)+"'s pass to "+sn(receiver)+' is picked off by '+sn(th)+'.',{team:passer.team,actor:passer.id,def:th.id,pts:0});return{pts:0,secs,fb:th}}
    if(diff<=-10)am=-5;else if(diff>=15)am=5;else am=Math.max(-5,Math.min(5,Math.round(diff/3.0*10)/10));
    ev('pass',sn(passer)+' passes to '+sn(receiver)+'.',{team:passer.team,actor:passer.id,to:receiver.id,pts:0});
    handler=receiver;lastPasser=passer}
  /* shot clock expired: forced shot */
  const shooter=chooseOffPlayer(off);defender=chooseDefender(def,handler);
  const fe=decisionEvent(decisionCount,true,shooter);
  const res=shotEvent(shooter,defender,fe,am,timeLeft,true,fastActive,passBonus(lastPasser));
  if(res.block){secs+=1;G.secs=secs;logBlock(shooter,defender,fe);return{pts:0,secs,fb:null}}
  secs+=res.used;G.secs=secs;
  const pts=logShot(shooter,defender,fe,res,lastPasser);
  return{pts,secs,fb:null}}

/* ---- positions: best fit of five players to five spots ---- */
function fit(p,pos){
  const a=k=>p.raw[k];let s=-Math.abs(p.h-TARGET_H[pos]);
  if(pos==='PG')s+=0.30*(a('ball_handling')+a('passing'));
  else if(pos==='SG')s+=0.15*(a('deep_shooting')+a('movement_shooting')+a('set_shooting'));
  else if(pos==='SF')s+=0.10*(a('finesse_finishing')+a('deep_shooting')+a('perimeter_defense'));
  else if(pos==='PF')s+=0.15*(a('power_finishing')+a('rebounding'));
  else s+=0.20*(a('rebounding')+a('interior_defense'));
  return s}
function perms(a){if(a.length<=1)return[a];const o=[];a.forEach((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).forEach(p=>o.push([x].concat(p))));return o}
const PERMS=perms(POSITIONS);
function bestPositions(players){
  let best=null,bt=-1e9;
  PERMS.forEach(pm=>{const t=sum(players.map((p,i)=>fit(p,pm[i])));if(t>bt){bt=t;best=pm}});
  return best}

/* ---- game control ---- */
function newGame(rowsA,rowsB,seed,total,noOT){
  seed=seed==null?Math.floor(Math.random()*4294967296):seed;R=mulberry(seed);
  const mk=(rows,t)=>rows.map(r=>Player(r,t,'SF'));
  G={seed,A:mk(rowsA,'A'),B:mk(rowsB,'B'),score:{A:0,B:0},timeLeft:total||40*60,total:total||40*60,noOT:!!noOT,offense:'A',fbHandler:null,fbActive:false,ot:0,seg:0,
    form:{A:0,B:0},formGame:{A:0,B:0},formSeg:null,pform:{},teamShots:{A:[0,0,0],B:[0,0,0]},fatPeriod:0,events:[],possStart:0,secs:0,shotInfo:null,court:{A:[],B:[]},done:false,started:false};
  return G}
/* lineups: {A:[[id,pos]x5], B:[...]} */
function setLineups(lu){
  const all=G.A.concat(G.B);
  ['A','B'].forEach(t=>{const pl=G[t];pl.forEach(p=>{p.on=false});
    G.court[t]=lu[t].map(([id,pos])=>{const p=pl.find(x=>x.id===id);p.pos=pos;p.on=true;return p})});
  if(!G.started){G.started=true;applyCohesion(G.court.A,G.court.B,all)}}
const segTarget=()=>G.ot?0:Math.max(0,G.total-G.seg*T.FATIGUE_PERIOD_MIN*60);
function playSegment(){
  if(G.done)return[];
  const startEv=G.events.length,all=G.A.concat(G.B);
  G.seg++;const target=segTarget();const hard=target===0||(G.total===2400&&target===1200);G.hardT=hard?target:0;
  while(G.timeLeft>target&&G.timeLeft>0){
    refreshForm(G.timeLeft);fatigueUpdate(G.timeLeft,all,G.ot>0);
    const A=G.court.A,B=G.court.B,o=G.offense,off=o==='A'?A:B,def=o==='A'?B:A;
    const handler=G.fbActive?G.fbHandler:primaryHandler(off);
    const ts=G.score[o],os=G.score[o==='A'?'B':'A'];
    const lim=hard?G.timeLeft-target:null;
    const r=possession(off,def,G.timeLeft,handler,G.fbActive,ts,os,lim);
    if(lim!=null&&r.secs>lim)r.secs=lim;
    G.fbActive=r.fb!=null;G.fbHandler=r.fb;
    const el=Math.min(r.secs,G.timeLeft);
    off.concat(def).forEach(p=>{p.sec+=el});
    G.timeLeft=Math.max(0,G.timeLeft-r.secs);
    if(r.pts==='OREB')continue;
    G.offense=o==='A'?'B':'A'}
  fatigueUpdate(G.timeLeft,all,G.ot>0);   // settle fatigue for the lineup that just played
  if(G.timeLeft<=0){
    if(G.score.A!==G.score.B||G.noOT){G.done=true}
    else{G.ot++;G.timeLeft=300;G.fatPeriod=G.fatPeriod;all.forEach(p=>{p.fatigue=Math.min(100,p.fatigue+T.OT_RECOVER);recompute(p)})}}   /* a break before overtime: everybody regains 50 stamina */
  return G.events.slice(startEv)}
function clockText(tl){const m=Math.floor(tl/60),s=Math.floor(tl%60);return m+':'+String(s).padStart(2,'0')}
return{newGame,setLineups,playSegment,bestPositions,clockText,get G(){return G},POSITIONS,heightIn}})();
