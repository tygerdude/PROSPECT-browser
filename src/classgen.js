/* ---------- recruiting class generator (a port of prospect_generator_mk4.py) ---------- */
const ClassGen=(()=>{
  const CLASS_SIZE=[[5,20],[4,130],[3,850],[2,1500],[0,2500]];
  const SYS={"North Carolina":["A",8],"Alabama":["A",7],"Florida":["A",7],"Georgia":["A",7],"Mississippi":["A",7],"Arizona":["A",6],"Arkansas":["A",6],"Colorado":["A",6],"Idaho":["A",6],"Kansas":["A",6],"Oklahoma":["A",6],"Oregon":["A",6],"Pennsylvania":["A",6],"Texas":["A",6],"Utah":["A",6],"Virginia":["A",6],"New York":["A",6],"Nevada":["A",5],"New Mexico":["A",5],"South Carolina":["A",5],"Alaska":["A",4],"Illinois":["A",4],"Indiana":["A",4],"Iowa":["A",4],"Maine":["A",4],"Maryland":["A",4],"Minnesota":["A",4],"Montana":["A",4],"Nebraska":["A",4],"New Jersey":["A",4],"Tennessee":["A",4],"Washington":["A",4],"West Virginia":["A",4],"Wyoming":["A",4],"North Dakota":["A",2],"South Dakota":["A",2],"Kentucky":["A",1],
    "Ohio":["D",7],"Missouri":["D",6],"California":["D",5],"Connecticut":["D",5],"Massachusetts":["D",5],"Wisconsin":["D",5],"Louisiana":["D",4],"Michigan":["D",4],"New Hampshire":["D",4],"Vermont":["D",4],"Rhode Island":["D",3],"Delaware":["D",2],"District Of Columbia":["D",2],"Hawaii":["D",2]};
  const OFF=["finesse_finishing","power_finishing","set_shooting","movement_shooting","deep_shooting","ball_handling","passing"];
  const DEF=["interior_defense","defensive_positioning","defensive_reaction","perimeter_defense","defensive_awareness","instincts","cohesion"];
  const PHY=["rebounding","athleticism","strength","stamina"];
  const TIER=OFF.concat(DEF,PHY);
  const ATTRS=OFF.concat(DEF,PHY,["durability","confidence","competitive","clutch","disciplined","maturity","coachable","studious","resilient","vocal","likeable","mentor","loyalty","ambitious","prestige","homebody","off_potential","def_potential","physical_potential","mental_potential"]);
  const TR={5:[24,30],4:[20,26],3:[13,22],2:[9,16],0:[1,12]};
  const HM={5:80,4:79.5,3:78.5,2:77,0:76};
  const POSN=["PG","SG","SF","PF","C"];
  const PW={5:[20,20,20,20,20],4:[20,20,20,20,20],3:[20,20,20,20,20],2:[25,22.5,20,17.5,15],0:[25,22.5,20,17.5,15]};
  const PH={D1:[74,76,79,81,83],D2:[73,75,78,80,82],NAIA:[72.5,74.5,77.5,79.5,81.5],D3:[72,74,77,79,81]};
  const SSH={5:3,4:2.5,3:1.5,2:0,0:0},LSH={D1:1.6,D2:0.2,NAIA:0.15,D3:0},SLV={5:"D1",4:"D1",3:"D1",2:"D2",0:"D3"};
  const HPLUS=["power_finishing","set_shooting","rebounding","interior_defense"],HMINUS=["finesse_finishing","movement_shooting","ball_handling","instincts","perimeter_defense"];
  const MOTN={pro_potential:"Pro Potential",program_stability:"Program Stability",program_prestige:"Program Prestige",exposure_nil:"Exposure (NIL)",winning_potential:"Winning Potential",coaching_style:"Coaching Style",academics:"Academics",campus_life:"Campus Life",playing_time:"Playing Time",hometown_proximity:"Hometown Proximity"};
  const COLS=["prospect_id","first_name","last_name","city","state","height","position","weight","star_rating","division","points","assists","rebounds","steals","blocks","overall","org_overall","off_overall","def_overall","physical_overall","motivation_1","motivation_2","motivation_3","trust","happiness"].concat(ATTRS);

  function mulberry(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
  const clamp=(x,lo=0,hi=30)=>Math.max(lo,Math.min(hi,x));
  const avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
  function rhe(x){const f=Math.floor(x),d=x-f;return d<0.5?f:d>0.5?f+1:(f%2===0?f:f+1)}   // Python-style round()
  function pool(items,weights){const cum=new Float64Array(weights.length);let s=0;for(let i=0;i<weights.length;i++){s+=weights[i];cum[i]=s}
    return{items,cum,pick(r){const x=r()*cum[cum.length-1];let lo=0,hi=cum.length-1;while(lo<hi){const m=(lo+hi)>>1;if(cum[m]>x)hi=m;else lo=m+1}return items[lo]}}}
  let DATA=null;
  async function load(){
    if(DATA)return DATA;
    const bin=atob(NAMEDATA_B64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    const txt=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    const parts=txt.split('\n##\n');
    const two=s=>{const it=[],w=[];s.split('\n').forEach(l=>{const k=l.lastIndexOf('\t');if(k>0){it.push(l.slice(0,k));w.push(+l.slice(k+1))}});return pool(it,w)};
    const cit=[],cw=[];parts[2].split('\n').forEach(l=>{const p=l.split('\t');if(p.length===3){cit.push([p[0],p[1]]);cw.push(+p[2])}});
    DATA={first:two(parts[0]),last:two(parts[1]),town:pool(cit,cw)};return DATA}

  function prospect(stars,r,first,last,city,state){
    const uni=(a,b)=>a+(b-a)*r(),randint=(a,b)=>a+Math.floor(r()*(b-a+1));
    const gauss=(m,s)=>{let u=0,v=0;while(!u)u=r();while(!v)v=r();return m+s*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
    const pwt=PW[stars];let pu=r()*100,pi=0;while(pi<4&&pu>=pwt[pi]){pu-=pwt[pi];pi++}
    const position=POSN[pi],lvl=SLV[stars];
    const height=Math.max(63,Math.min(91,Math.round(gauss(PH[lvl][pi]+SSH[stars]-LSH[lvl],1.5))));
    const bmiR=height<=72?[22,26]:height<=76?[21,25]:height<=81?[21,27]:height<=82?[22,28]:[22,29];
    const weight=rhe(uni(bmiR[0],bmiR[1])*height*height/703/5)*5;
    const a={};
    const bmi=weight*703/(height*height),hmod=(height-HM[stars])/12,bmod=(bmi-23)/4,[lo,hi]=TR[stars],base=uni(lo,hi);
    TIER.forEach(k=>{let t=base;if(HPLUS.includes(k))t+=hmod*3;else if(HMINUS.includes(k))t-=hmod*3;if(k==='strength')t+=bmod*5;else if(k==='stamina')t-=bmod*5;a[k]=clamp(Math.trunc(gauss(t,8)))});
    const act=avg(TIER.map(k=>a[k]));
    if(act<lo||act>hi){const sc=uni(lo,hi)/act;TIER.forEach(k=>a[k]=clamp(Math.trunc(a[k]*sc)))}
    ["competitive","coachable","clutch","maturity","studious","vocal","likeable","prestige","homebody","durability"].forEach(k=>a[k]=randint(0,30));
    const overall=avg(TIER.map(k=>a[k]));
    ["confidence","disciplined","ambitious"].forEach(k=>a[k]=clamp(Math.trunc(gauss(overall,5))));
    ["resilient","loyalty","mentor"].forEach(k=>a[k]=clamp(Math.trunc(gauss(30-overall,5))));
    const mental=["competitive","confidence","maturity","disciplined","studious","coachable","vocal","mentor","loyalty","ambitious"];
    [["off_potential",OFF],["def_potential",DEF],["physical_potential",PHY],["mental_potential",mental]].forEach(([k,l])=>a[k]=Math.min(rhe(avg(l.map(x=>a[x]))+randint(1,10)),30));
    const inv=k=>30-a[k];
    const M={pro_potential:avg([overall,a.confidence,a.ambitious,inv("prestige")]),program_stability:avg([inv("resilient"),inv("confidence"),inv("ambitious"),a.coachable])-1.5,program_prestige:avg([a.loyalty,a.disciplined,inv("competitive"),a.maturity]),exposure_nil:avg([a.confidence,inv("maturity"),a.vocal,inv("coachable")])-1,winning_potential:avg([a.competitive,a.vocal,a.prestige,inv("resilient")]),coaching_style:avg([a.coachable,a.resilient,a.disciplined,a.studious]),academics:avg([a.studious,inv("vocal"),inv("confidence"),a.maturity])-1.5,campus_life:avg([inv("studious"),inv("competitive"),Math.max(a.likeable,inv("likeable")),inv("disciplined")])-4,playing_time:avg([(30-overall)+4,a.competitive,a.ambitious,inv("loyalty")])-0.5,hometown_proximity:avg([Math.abs(a.homebody-15)*2,inv("ambitious"),a.loyalty,a.prestige])-2.5};
    const top=Object.keys(M).sort((x,y)=>M[y]-M[x]).slice(0,3).map(k=>MOTN[k]);
    const offO=Math.round(avg(OFF.map(k=>a[k]))*100)/100,defO=Math.round(avg(DEF.map(k=>a[k]))*100)/100,phyO=Math.round(avg(PHY.map(k=>a[k]))*100)/100;
    // division
    const [sys,levels]=SYS[state];let tp,sec;if(sys==='A'){tp=levels;sec=Math.max(1,levels-1)}else{tp=1;sec=2}
    let division=null,dmod=0,level=tp;
    const prep=()=>{division='Prep';dmod=-0.05};
    if(stars===5){if(r()<0.90)prep()}
    else if(stars===4){if(r()<0.70)prep()}
    else if(stars===3){const x=r();if(x<0.20)prep();else if(x>=0.80)level=levels>=4?sec:tp}
    else if(stars===2){if(levels>=4){const third=sys==='A'?Math.max(1,levels-2):3,x=r();level=levels>=6?(x<0.70?tp:(x<0.90?sec:third)):(x<0.80?tp:sec)}}
    else{const P={1:[1],2:[0.90,0.10],3:[0.75,0.20,0.05],4:[0.65,0.25,0.05,0.05],5:[0.625,0.225,0.10,0.025,0.025],6:[0.55,0.25,0.14,0.03,0.02,0.01],7:[0.50,0.25,0.15,0.05,0.03,0.01,0.01],8:[0.50,0.225,0.12,0.06,0.04,0.03,0.015,0.01]}[levels];
      const x=r();let cum=0,step=P.length-1;for(let i=0;i<P.length;i++){cum+=P[i];if(x<cum){step=i;break}}level=sys==='A'?levels-step:1+step}
    if(division===null){division=sys==='A'?level+'A':'D'+level;dmod=0.1*(sys==='A'?tp-level:level-tp)}
    // stats
    const pw=(x,kn)=>{x=Math.max(0,Math.min(x,30));for(let i=0;i<kn.length-1;i++){const[x0,y0]=kn[i],[x1,y1]=kn[i+1];if(x<=x1)return y0+(x-x0)*(y1-y0)/(x1-x0)}return kn[kn.length-1][1]};
    const AR=[[0,0],[15,4],[20,7],[25,10],[30,15]],ST=[[0,0],[15,1.0],[20,1.5],[25,2.0],[30,3.0]],BL=[[0,0],[15,1.5],[20,2.0],[25,2.5],[30,4.0]];
    const hs=height>=86?30:height<=67?1:1+(height-67)*(29/19);
    const shots=Math.max(3,gauss(5+((a.confidence-1)/29)*15,2));
    const rg={finesse_finishing:[0.30,0.60],power_finishing:[0.35,0.65],set_shooting:[0.30,0.55],movement_shooting:[0.25,0.50],deep_shooting:[0.20,0.45]};
    const pct=k=>rg[k][0]+(a[k]-1)*(rg[k][1]-rg[k][0])/29;
    const rim=(a.finesse_finishing+a.power_finishing)/2,mid=(a.set_shooting+a.movement_shooting)/2,three=a.deep_shooting,tot=(rim+mid+three)||1;
    const rm=shots*rim/tot*((pct("finesse_finishing")+pct("power_finishing"))/2),mm=shots*mid/tot*((pct("set_shooting")+pct("movement_shooting"))/2),tm=shots*three/tot*pct("deep_shooting");
    const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100,f=1+dmod;
    const points=r1((2*(rm+mm)+3*tm)*uni(0.9,1.3)*f);
    const assists=r1(pw(((a.passing+0.5*offO+0.5*a.ball_handling)/3)*uni(0.9,1.3),AR)*f);
    const rebounds=r1(pw(((a.rebounding+a.strength+hs)/3)*uni(0.8,1.2),AR)*f);
    const steals=r2(pw(((a.defensive_positioning+a.defensive_awareness+a.perimeter_defense+a.instincts+a.cohesion)/5)*uni(0.8,1.2),ST)*f);
    const blocks=r2(pw(((a.interior_defense+a.defensive_reaction+hs)/3)*uni(0.8,1.2),BL)*f);
    const o={prospect_id:null,first_name:first,last_name:last,city,state,height:Math.floor(height/12)+"'"+(height%12)+'"',position,weight,star_rating:stars,division,points,assists,rebounds,steals,blocks,overall:r2(overall),org_overall:r2(overall),off_overall:offO,def_overall:defO,physical_overall:phyO,motivation_1:top[0],motivation_2:top[1],motivation_3:top[2],trust:50,happiness:50};
    ATTRS.forEach(k=>o[k]=a[k]);return o}


  /* a JUCO year: every skill moves up by the gain, then potentials and the box-score line are recalculated from the new skills */
  function regrow(o,g,r){
    const uni=(a,b)=>a+(b-a)*r(),randint=(a,b)=>a+Math.floor(r()*(b-a+1));
    const gauss=(m,s)=>{let u=0,v=0;while(!u)u=r();while(!v)v=r();return m+s*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
    const a=o,before=+o.overall;ATTRS.forEach(k=>{if(k in a)a[k]=+a[k]});
    const potOf=k=>OFF.includes(k)?+a.off_potential:DEF.includes(k)?+a.def_potential:+a.physical_potential;
    TIER.forEach(k=>{const cur=+a[k],cap=Math.max(cur,potOf(k));a[k]=clamp(Math.min(Math.round(cur+g),cap))});
    const overall=avg(TIER.map(k=>+a[k]));
    const offO=Math.round(avg(OFF.map(k=>+a[k]))*100)/100,defO=Math.round(avg(DEF.map(k=>+a[k]))*100)/100,phyO=Math.round(avg(PHY.map(k=>+a[k]))*100)/100;
    const [sys,levels]=SYS[o.state]||["D",1],tp=sys==='A'?levels:1;let dmod=0;
    if(o.division==='Prep')dmod=-0.05;else{const lv=parseInt(String(o.division).replace(/\D/g,''))||tp;dmod=0.1*(sys==='A'?tp-lv:lv-tp)}
    const hp=String(o.height).match(/(\d+)'(\d+)/),height=hp?(+hp[1])*12+(+hp[2]):76;
    const pw=(x,kn)=>{x=Math.max(0,Math.min(x,30));for(let i=0;i<kn.length-1;i++){const[x0,y0]=kn[i],[x1,y1]=kn[i+1];if(x<=x1)return y0+(x-x0)*(y1-y0)/(x1-x0)}return kn[kn.length-1][1]};
    const AR=[[0,0],[15,4],[20,7],[25,10],[30,15]],ST=[[0,0],[15,1.0],[20,1.5],[25,2.0],[30,3.0]],BL=[[0,0],[15,1.5],[20,2.0],[25,2.5],[30,4.0]];
    const hs=height>=86?30:height<=67?1:1+(height-67)*(29/19);
    const shots=Math.max(3,gauss(5+((a.confidence-1)/29)*15,2));
    const rg={finesse_finishing:[0.30,0.60],power_finishing:[0.35,0.65],set_shooting:[0.30,0.55],movement_shooting:[0.25,0.50],deep_shooting:[0.20,0.45]};
    const pct=k=>rg[k][0]+(a[k]-1)*(rg[k][1]-rg[k][0])/29;
    const rim=(a.finesse_finishing+a.power_finishing)/2,mid=(a.set_shooting+a.movement_shooting)/2,three=a.deep_shooting,tot=(rim+mid+three)||1;
    const rm=shots*rim/tot*((pct("finesse_finishing")+pct("power_finishing"))/2),mm=shots*mid/tot*((pct("set_shooting")+pct("movement_shooting"))/2),tm=shots*three/tot*pct("deep_shooting");
    const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100,f=1+dmod;
    o.points=r1((2*(rm+mm)+3*tm)*uni(0.9,1.3)*f);
    o.assists=r1(pw(((a.passing+0.5*offO+0.5*a.ball_handling)/3)*uni(0.9,1.3),AR)*f);
    o.rebounds=r1(pw(((a.rebounding+a.strength+hs)/3)*uni(0.8,1.2),AR)*f);
    o.steals=r2(pw(((a.defensive_positioning+a.defensive_awareness+a.perimeter_defense+a.instincts+a.cohesion)/5)*uni(0.8,1.2),ST)*f);
    o.blocks=r2(pw(((a.interior_defense+a.defensive_reaction+hs)/3)*uni(0.8,1.2),BL)*f);
    o.overall=r2(overall);o.off_overall=offO;o.def_overall=defO;o.physical_overall=phyO;
    return r2(overall-before)}
  async function make(seed){
    if(seed==null){const b=new Uint32Array(1);crypto.getRandomValues(b);seed=b[0]}
    const d=await load(),r=mulberry(seed),used=new Set(),out=[];
    for(const[stars,count]of CLASS_SIZE)for(let i=0;i<count;i++){
      let first,last;for(let n=0;n<1000;n++){first=d.first.pick(r);last=d.last.pick(r);if(!used.has(first+'|'+last)){used.add(first+'|'+last);break}}
      const[city,state]=d.town.pick(r);out.push(prospect(stars,r,first,last,city,state))}
    for(let i=out.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
    out.forEach((o,n)=>o.prospect_id='P'+String(n+1).padStart(4,'0'));
    return{rows:out,seed}}
  return{make,COLS,regrow};
})();
