/* ---------- Team Hub: roster, gauges, tryout games (4-minute segments, live playback, lineups) ---------- */
const TRYOUT_GAMES=3,HUB_MIN_SIDE=5,HUB_MAX_SIDE=10;
let H={tab:'roster',dsel:null,screen:'home',lu:{A:[],B:[]},sel:null,game:null,timer:null,speed:1,feed:[],evq:[],sbA:0,sbB:0,clock:2400};
function hubS(){if(!S.hub)S.hub={g:0,games:[],A:[],B:[]};if(!S.hub.slots)S.hub.slots=Array(10).fill(null);return S.hub}
function benchKeys(){const hs=hubS(),on=new Set(cleanSlots().filter(Boolean));
  if(!hs.bench)hs.bench=R.slice().sort((a,b)=>(+b.overall)-(+a.overall)).map(pkey);
  const have=new Set(hs.bench);R.forEach(o=>{if(!have.has(pkey(o)))hs.bench.push(pkey(o))});
  hs.bench=hs.bench.filter(k=>rowByKey(k));return hs.bench.filter(k=>!on.has(k))}
function hubOrder(){const sl=cleanSlots();return sl.filter(Boolean).concat(benchKeys()).map(k=>rowByKey(k)).filter(Boolean)}
function scrimRows(){return R.map(o=>Object.assign({},o,{prospect_id:String(o.prospect_id!=null&&o.prospect_id!==''?o.prospect_id:'R:'+pkey(o))}))}
function walkRows(){return H.mode==='game'?scrimRows().concat(oppData(H.oppName).rows):H.mode==='scrim'?scrimRows():(S.walkon||[]).map(g=>g.p)}
function tn(t){return H.mode==='game'?(t==='A'?'Big Sioux':H.oppName):'Team '+t}
function gameLabel(){const hs=hubS();return H.mode==='scrim'?'Scrimmage '+((hs.sg||0)+1):'Tryout game '+(hs.g+1)}
const SCRIM_MAX=3;
function inHub(){return S.phase==='hub'}
function showHub(){
  S.phase='hub';saveState();
  document.querySelector('.bar').hidden=true;document.querySelector('.wrap').hidden=true;$('#hub').hidden=false;
  document.title='Team Hub';window.scrollTo(0,0);H.screen='home';renderHub()}
function showDesk(){
  S.phase='';saveState();clearTimeout(H.timer);
  document.querySelector('.bar').hidden=false;document.querySelector('.wrap').hidden=false;$('#hub').hidden=true;
  document.title='Scouting Desk';renderHours();renderTable();renderDetail()}
function gauge(v,label){v=Math.max(0,Math.min(100,+v||0));const c=v>=66?'g':v>=34?'a':'r';return '<div class="gauge" title="'+esc(label)+' '+Math.round(v)+'"><i class="'+c+'" style="width:'+v+'%"></i><b>'+Math.round(v)+'</b></div>'}
function walkById(id){return walkRows().find(r=>String(r.prospect_id)===String(id))}
function nm(r){return r.first_name+' '+r.last_name}
function topSkills(r){const k=['finesse_finishing','power_finishing','set_shooting','movement_shooting','deep_shooting','ball_handling','passing','rebounding','interior_defense','perimeter_defense'];const L={finesse_finishing:'finishing',power_finishing:'post',set_shooting:'set shot',movement_shooting:'pull-up',deep_shooting:'three',ball_handling:'handle',passing:'passing',rebounding:'boards',interior_defense:'rim D',perimeter_defense:'perimeter D'};return k.map(x=>[x,+r[x]]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>L[x[0]]+' '+x[1]).join(', ')}

/* ---------- screens ---------- */
/* ---------- jersey numbers ---------- */
const JNUMS=['0','1','2','3','4','5','00'].concat([10,11,12,13,14,15,20,21,22,23,24,25,30,31,32,33,34,35,40,41,42,43,44,45,50,51,52,53,54,55].map(String));
const JPREF={G:['1','2','3','4','5','0','10','11','12','13','14','15','00','20','21','22','23','24','25'],W:['20','21','22','23','24','25','30','31','32','33','34','35','10','11','12','13','14','15','2','3','4','5'],B:['40','41','42','43','44','45','50','51','52','53','54','55','30','31','32','33','34','35','00','0']};
function jnumMap(){const hs=hubS();if(!hs.nums)hs.nums={};return hs.nums}
function ensureNums(){const m=jnumMap(),used=new Set(),rows=R.slice().sort((a,b)=>pkey(a).localeCompare(pkey(b)));
  rows.forEach(o=>{const k=pkey(o);if(m[k]&&JNUMS.includes(m[k])&&!used.has(m[k]))used.add(m[k]);else delete m[k]});
  rows.forEach(o=>{const k=pkey(o);if(m[k])return;const p=String(o.posS||'SF').split('/')[0],g=(p==='PG'||p==='SG')?'G':p==='SF'?'W':'B',n=JPREF[g].concat(JNUMS).find(x=>!used.has(x));if(n){m[k]=n;used.add(n)}})}
function jnum(o){try{ensureNums()}catch(e){}return (jnumMap()[pkey(o)])||''}
function setJnum(o,n){ensureNums();const m=jnumMap(),k=pkey(o);if(!JNUMS.includes(n))return false;if(Object.keys(m).some(x=>x!==k&&m[x]===n))return false;m[k]=n;saveState();return true}
/* home jersey (from the real design): royal blue, grey numeral, grey side panels and neck trim, white BIG SIOUX across the chest.
   away: the inverse, grey body with blue streaks and a blue numeral. Opponents wear orange with a white numeral. */
function uniform(away,opp){
  if(opp)return{body:'#c2410c',panel:'#ffffff',trim:'#ffffff',num:'#ffffff',edge:'#7c2d12',line:'#ffffff'};
  return away?{body:'#c9ced6',panel:'#1557b0',trim:'#1557b0',num:'#1557b0',edge:'#ffffff',line:'#1557b0'}:{body:'#1557b0',panel:'#c9ced6',trim:'#c9ced6',num:'#ffffff',edge:'#0f3f82',line:'#c9ced6'}}
/* basketball (tank) jersey: body, solid side panels from under the armhole trim to the hem, bold neck/armhole trim, outlined numeral */
const JPATH='M-7,-13 L-3.8,-13 Q-3.4,-6.6 0,-6 Q3.4,-6.6 3.8,-13 L7,-13 Q6,-7 8.2,-3.2 Q9.6,-1.4 10,0 L9.6,13 L-9.6,13 L-10,0 Q-9.6,-1.4 -8.2,-3.2 Q-6,-7 -7,-13 Z';
let JCID=0;
function jerseyInner(u,n,word){
  n=String(n);const id='jc'+(JCID++);
  return '<defs><clipPath id="'+id+'"><path d="'+JPATH+'"/></clipPath></defs>'+
    '<path class="jy" d="'+JPATH+'" fill="'+u.body+'"/>'+
    '<g clip-path="url(#'+id+')"><path stroke="none" d="M-10.5,0 L-7,0 Q-7.9,5.5 -7,14 L-10.5,14Z M10.5,0 L7,0 Q7.9,5.5 7,14 L10.5,14Z" fill="'+u.panel+'"/></g>'+
    '<path d="M-3.8,-13 Q-3.4,-6.6 0,-6 Q3.4,-6.6 3.8,-13" fill="none" stroke="'+u.trim+'" stroke-width="1.5"/>'+
    '<path d="M-7,-13 Q-6,-7 -8.2,-3.2 Q-9.6,-1.4 -10,0 M7,-13 Q6,-7 8.2,-3.2 Q9.6,-1.4 10,0" fill="none" stroke="'+u.trim+'" stroke-width="1.3"/>'+
    '<path d="M-9.6,13 L9.6,13" fill="none" stroke="'+u.trim+'" stroke-width="1"/>'+
    '<text y="'+(n.length>1?'6.6':'7')+'" text-anchor="middle" font-size="'+(n.length>1?'11':'13')+'" font-weight="800" font-family="Arial Black,Arial,sans-serif" fill="'+u.num+'" stroke="'+u.edge+'" stroke-width="1.5" stroke-linejoin="round" paint-order="stroke">'+esc(n)+'</text>'}
function jerseyIcon(o,size,away){const u=uniform(away),n=jnum(o);size=size||20;
  return '<svg class="jico" width="'+size+'" height="'+Math.round(size*1.03)+'" viewBox="-14 -15 28 29" aria-label="Jersey '+esc(n)+'">'+jerseyInner(u,n,size>=34)+'</svg>'}
/* tag for save files: how many regular-season games have been played, e.g. G4 */
function lastGameTag(){try{const sc=(hubS()||{}).sched;if(!sc)return '';const n=sc.games.filter(g=>g.res&&g.type!=='Exhibition').length;return n?'G'+n:''}catch(e){return ''}}
function jnumSelect(o){ensureNums();const m=jnumMap(),k=pkey(o),taken=new Set(Object.keys(m).filter(x=>x!==k).map(x=>m[x]));
  return '<select class="jnumsel" data-rid="'+esc(o.rid)+'">'+JNUMS.filter(n=>!taken.has(n)).map(n=>'<option value="'+n+'"'+(m[k]===n?' selected':'')+'>'+n+'</option>').join('')+'</select>'}
function hubHead(sub,btn){
  return '<div class="hbar"><div><h1>Team Hub</h1><div class="sub">'+esc(SCHOOL.name)+' · '+esc(sub)+'</div></div><div class="hbtns">'+(btn||'')+'</div></div>'}
function renderHub(){
  const el=$('#hub');try{applyDev()}catch(e){}try{applyDl()}catch(e){}try{applyLineup()}catch(e){}
  if(H.screen==='home')el.innerHTML=hubHome();
  else if(H.screen==='teams')el.innerHTML=hubTeams();
  else if(H.screen==='lineup')el.innerHTML=hubLineup();
  else if(H.screen==='play')el.innerHTML=hubPlay();
  else if(H.screen==='final')el.innerHTML=hubFinal();
  else if(H.screen==='camp')el.innerHTML=hubCamp();
  else if(H.screen==='openday')el.innerHTML=hubOpenDay();
  if(H.screen==='home')renderRosterDetail()}
const SLOT_LABELS=['PG','SG','SF','PF','C','PG','SG','SF','PF','C'];
const CLS_ABBR={Senior:'Sr',Junior:'Jr',Sophomore:'So',Freshman:'Fr'};
const MEN_KEYS=['competitive','confidence','maturity','disciplined','studious','coachable','vocal','mentor','loyalty','ambitious'];
const menOvr=o=>MEN_KEYS.reduce((a,k)=>a+(+o[k]||0),0)/MEN_KEYS.length;
const pkey=o=>o.first_name+' '+o.last_name;
function rowByKey(k){return R.find(o=>pkey(o)===k)}
function cleanSlots(){const hs=hubS(),seen=new Set();hs.slots=hs.slots.map(k=>{if(!k||seen.has(k)||!rowByKey(k))return null;seen.add(k);return k});return hs.slots}
function movePlayer(key,target,beforeKey){   /* target: slot index 0-9, or 'bench' (optionally before another bench player) */
  const hs=hubS();benchKeys();const sl=cleanSlots();
  const from=sl.indexOf(key),bi=hs.bench.indexOf(key);
  hs.bench=hs.bench.filter(k=>k!==key);
  if(target==='bench'){
    if(from>=0)sl[from]=null;
    let at=beforeKey?hs.bench.indexOf(beforeKey):-1;if(at<0)at=hs.bench.length;hs.bench.splice(at,0,key)}
  else{const occ=sl[target];sl[target]=key;
    if(from>=0)sl[from]=occ&&occ!==key?occ:null;
    else if(occ&&occ!==key){hs.bench=hs.bench.filter(k=>k!==occ);hs.bench.splice(Math.max(0,Math.min(bi<0?0:bi,hs.bench.length)),0,occ)}}
  H.dsel=null;saveState();renderHub()}
/* ---- opening-day lineup: happiness and trust effects ---- */
function lineupFx(){
  const sl=cleanSlots(),rs=R.slice().sort((a,b)=>(+b.overall)-(+a.overall)||pkey(a).localeCompare(pkey(b))),top5=new Set(rs.slice(0,5).map(pkey)),top10=new Set(rs.slice(0,10).map(pkey)),out={};
  R.forEach(o=>{const k=pkey(o),i=sl.indexOf(k),starter=i>=0&&i<5,named=i>=0,why=[];let h=0,t=0;
    if(starter){h+=5;why.push('Starter +5 happiness')}
    if(top5.has(k)&&!starter){h-=5;why.push('Top-5 player not starting -5 happiness')}
    if(!top5.has(k)&&starter){t+=5;why.push('Starting but not top 5 +5 trust')}
    if(top10.has(k)&&!named){h-=5;why.push('Top-10 player on the bench -5 happiness')}
    if((+o.sch>0)&&!named){h-=10;t-=10;why.push('Scholarship player on the bench -10 happiness, -10 trust')}
    out[k]={h,t,why}});
  return out}
function applyLineup(){const hs=hubS();let adj={};
  if(hs.lineupLocked&&hs.lineupAdj)adj=hs.lineupAdj;
  else if(hs.campDone){const fx=lineupFx();Object.keys(fx).forEach(k=>adj[k]={h:fx[k].h,t:fx[k].t})}
  const ga=hs.gameAdj||{};
  R.forEach(o=>{const k=pkey(o),b=adj[k]||{h:0,t:0},a={h:b.h+(ga[k]||0),t:b.t},had=o._la||{h:0,t:0};
    if(a.h!==had.h||a.t!==had.t){o.happiness=Math.max(0,Math.min(100,(+o.happiness||0)+a.h-had.h));o.trust=Math.max(0,Math.min(100,(+o.trust||0)+a.t-had.t));o._la={h:a.h,t:a.t}}})}
function lineupFull(){const sl=cleanSlots(),need=Math.min(10,eligN());return sl.slice(0,need).every(Boolean)&&sl.every(k=>!k||!outReason(rowByKey(k)))}
function lineupBanner(){
  const hs=hubS();if(!hs.campDone||hs.lineupLocked)return '';
  const fx=lineupFx(),sl=cleanSlots(),sg=n=>n>0?'+'+n:String(n);
  const rows=R.slice().sort((a,b)=>(+b.overall)-(+a.overall)).map(o=>{const k=pkey(o),f=fx[k],i=sl.indexOf(k);
    return '<tr><td>'+(i<0?'Bench':SLOT_LABELS[i]+(i<5?' (starter)':''))+'</td><td>'+esc(k)+'</td><td class="num">'+(+o.overall).toFixed(1)+'</td><td class="num">'+(f.h?'<b class="'+(f.h>0?'gok':'gno')+'">'+sg(f.h)+'</b>':'0')+'</td><td class="num">'+(f.t?'<b class="'+(f.t>0?'gok':'gno')+'">'+sg(f.t)+'</b>':'0')+'</td><td class="sub">'+esc(f.why.join('; '))+'</td></tr>'}).join('');
  return '<div class="hcard"><h2>Set your lineup for opening day</h2><p>Drag players into your starting five and the five backup spots, below. <b>Starters gain +5 happiness.</b> A top-5 player who is not starting loses 5 happiness. A starter who is not top 5 gains 5 trust. A top-10 player left on the bench loses 5 happiness. A scholarship player on the bench loses 10 happiness and 10 trust. The bench means anyone outside the ten named spots.</p><p class="sub">These changes update as you move players. They lock the moment you play game 1.</p>'+
   '<div class="hscroll"><table class="htbl"><thead><tr><th>Spot</th><th>Player</th><th class="num">Ovr</th><th class="num">Happy</th><th class="num">Trust</th><th>Why</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
   (H.screen==='home'?'<div class="tools" style="margin-top:10px"><button class="btn primary" data-hub="openday" type="button">Go to Opening Day</button></div>':'')+'</div>'}
function depthTable(){
  const sl=cleanSlots(),on=new Set(sl.filter(Boolean));
  const cells=o=>'<td>'+esc(o.posS)+'</td><td>'+esc(o.height)+'</td><td>'+jerseyIcon(o,26)+' <span class="nm">'+esc(pkey(o))+'</span>'+(outReason(o)?' <span class="sub">('+esc(outReason(o)==='Injured reserve'?'IR':outReason(o))+')</span>':'')+'</td><td>'+esc(CLS_ABBR[o.cls]||o.cls||'')+'</td><td class="num">'+(+o.overall).toFixed(1)+'</td><td class="num">'+(+o.off_overall).toFixed(1)+'</td><td class="num">'+(+o.def_overall).toFixed(1)+'</td><td class="num">'+(+o.physical_overall).toFixed(1)+'</td><td>'+gauge(o.happiness,'Happiness')+'</td><td>'+gauge(o.trust,'Trust')+'</td>';
  const empty='<td colspan="10" class="emp">Drag a player here</td>';
  let h='<div class="hscroll"><table class="htbl depth"><thead><tr><th>Slot</th><th>Pos</th><th>Ht</th><th>Name</th><th>Class</th><th class="num">Ovr</th><th class="num">Off</th><th class="num">Def</th><th class="num">Phy</th><th>Happiness</th><th>Trust</th></tr></thead><tbody>';
  h+=SLOT_LABELS.map((lb,i)=>{const o=sl[i]?rowByKey(sl[i]):null;
    return '<tr class="dr slot'+(o&&rsOf(o)?' rsred':'')+(i===5?' split':'')+(o?'':' vacant')+(o&&selR===o.rid?' dsel':'')+'" data-slot="'+i+'"'+(o?' draggable="true" data-key="'+esc(sl[i])+'" data-rid="'+o.rid+'"':'')+'><td class="sl"><b>'+lb+'</b></td>'+(o?cells(o):empty)+'</tr>'}).join('');
  const bench=benchKeys().map(rowByKey).filter(Boolean);
  h+=bench.map((o,j)=>'<tr class="dr bench'+(rsOf(o)?' rsred':'')+(j===0?' split':'')+(selR===o.rid?' dsel':'')+'" data-slot="bench" draggable="true" data-key="'+esc(pkey(o))+'" data-rid="'+o.rid+'"><td class="sl bn">Bench</td>'+cells(o)+'</tr>').join('');
  h+='<tr class="dr bench'+(bench.length?'':' split')+' endrow" data-slot="bench"><td class="sl bn"></td><td colspan="10" class="emp">'+(bench.length?'Drop here to move a player to the end of the bench':'Drop a player here to send him to the bench')+'</td></tr>';
  return h+'</tbody></table></div>'}
function hubHome(){
  const hs=hubS(),done=hs.g>=TRYOUT_GAMES,pool=walkRows().length;
  const next=hs.campDone?'<button class="btn primary" data-hub="openday" type="button">'+((hs.sched&&hs.sched.games.some(g=>g.res))?'Next Game':'Opening Day')+'</button>':hs.camp?'<button class="btn primary" data-hub="campview" type="button">Training Camp Goals</button>':!done?'<button class="btn primary" data-hub="next" type="button">Next Game</button>':!hs.fin?'<button class="btn primary" data-hub="finish" type="button">Finish tryouts</button>':'<button class="btn primary" data-hub="camp" type="button">Training Camp Goals</button>';
  const rc=seasonRec();let h=hubHead('Week '+S.week+' · '+weekRange(S.week)+' · '+phaseLabel(S.week)+(rc.w+rc.l?' · Record '+rc.w+'\u2013'+rc.l:''),next);
  const T=(k,l,on)=>'<button type="button" data-hubtab="'+k+'"'+(on?' class="on"':'')+'>'+l+'</button>';
  h+='<div class="views" id="hubtabs">'+T('roster','Roster',!['log','sched','hof','pulse','camp'].includes(H.tab)&&!(H.tab==='walkons'&&hs.fin&&!hs.camp))+(hs.fin&&!hs.camp?T('walkons','Walk-Ons',H.tab==='walkons'):'')+T('pulse','Pulse',H.tab==='pulse')+((hs.sched||allGames().length)?T('sched','Schedule',H.tab==='sched'):'')+T('hof','Hall of Fame',H.tab==='hof')+'</div>';
  if(H.tab==='hof'){h+=hofHTML()}else if(H.tab==='pulse'){h+=pulseHTML()}else if(H.tab==='sched'&&(hs.sched||allGames().length)){h+=schedHTML()}else if(H.tab==='walkons'&&hs.fin&&!hs.camp){h+=walkOnsHTML()}else
  {
    h+=rosterCards();
    h+=lineupBanner();h+='<h3 class="rtitle2">Lineup and rotation</h3><div class="sub" style="margin-bottom:8px">Drag players into your starting five and your backups. Everyone else is on the bench. Click a player to open his info page. Happiness and trust run from 0 to 100.</div>';
    h+=depthTable();
  }
  h+='<div class="hfoot"><button class="btn" data-hub="save" type="button">Save progress</button><button class="btn" data-hub="ratings" type="button">'+(devOn()?'Hide real ratings':'Show real ratings')+'</button><button class="btn" data-hub="desk" type="button">Back to Scouting Desk (testing)</button>'+'<button class="btn" data-hub="tryend" type="button">Go to training camp (testing)</button><button class="btn" data-hub="resettry" type="button">Reset tryouts to game 1 (testing)</button></div>';
  return h}
function walkCands(){
  const hs=hubS(),agg={};
  hs.games.forEach(g=>{if(!g.log)return;['A','B'].forEach(t=>g.log[t].forEach(p=>{const a=agg[p.id]||(agg[p.id]={id:p.id,gp:0,min:0,pts:0,reb:0,ast:0,fgm:0,fga:0});
    if(p.sec>0||p.box.fga>0){a.gp++;a.min+=p.sec/60;a.pts+=p.box.points;a.reb+=p.box.tot_reb;a.ast+=p.box.assists;a.fgm+=p.box.fgm;a.fga+=p.box.fga}}))});
  return Object.keys(agg).map(id=>agg[id]).filter(a=>walkById(a.id)||(hs.walkBak||[]).some(w=>String(w.p.prospect_id)===a.id))}
function walkOnsHTML(){
  const hs=hubS(),pick=hs.pick||(hs.pick=[]);
  if(hs.camp){const added=(S.signed||[]).filter(g=>g.wo);return '<div class="hcard"><h2>Walk-Ons</h2><p>Walk-ons are settled. '+(added.length?'Added to the roster: <b>'+added.map(g=>esc(g.p.first_name+' '+g.p.last_name)).join(', ')+'</b>.':'Nobody was added to the roster.')+' Everyone else is no longer available. Training camp is the next step.</p></div>'}
  const rows=walkCands().map(a=>Object.assign(a,{r:walkById(a.id)})).filter(a=>a.r);
  const spots=Math.max(0,ROSTER_MAX-rosterCount()),left=spots-pick.length;
  let h='<div class="hcard"><h2>Walk-Ons</h2><p>These are the players who took part in the tryout games. Tick the ones you want and press <b>Training Camp Goals</b>. Nobody is added until you do. Your roster has <b>'+R.length+' of '+ROSTER_MAX+'</b> spots filled, so you can add <b>'+spots+'</b> at most. Selected: <b>'+pick.length+'</b>'+(left>=0?' ('+left+' open)':'')+'.</p></div>';
  h+='<div class="hcard"><div class="hscroll"><table class="htbl"><thead><tr><th></th><th>Pos</th><th>Name</th><th>Size</th><th>Hometown</th><th class="num">GP</th><th class="num">MIN</th><th class="num">PTS</th><th class="num">REB</th><th class="num">AST</th><th class="num">FG%</th></tr></thead><tbody>'+
    rows.map(a=>{const r=a.r,id=a.id,on=pick.includes(id),dis=!on&&left<=0,g=a.gp||1;
      return '<tr class="'+(on?'tA':'')+'"><td><input type="checkbox" data-wopick="'+esc(id)+'"'+(on?' checked':'')+(dis?' disabled':'')+' aria-label="Add '+esc(nm(r))+' to the roster"></td><td>'+esc(r.posS)+'</td><td><span class="nm" data-wrep="'+esc(id)+'">'+esc(nm(r))+((hs.scouted||{})[id]?' <span class="scd">★</span>':'')+'</span></td><td>'+esc(r.height)+', '+esc(r.weight)+'</td><td>'+esc(r.city)+', '+esc(r.state)+'</td><td class="num">'+a.gp+'</td><td class="num">'+(a.min/g).toFixed(1)+'</td><td class="num">'+(a.pts/g).toFixed(1)+'</td><td class="num">'+(a.reb/g).toFixed(1)+'</td><td class="num">'+(a.ast/g).toFixed(1)+'</td><td class="num">'+(a.fga?Math.round(100*a.fgm/a.fga)+'%':'–')+'</td></tr>'}).join('')+'</tbody></table></div><div class="hfoot"><button class="btn primary" data-hub="camp" type="button">Go to training camp</button></div></div>';
  return h}
function confirmCamp(){
  closeConfirm();const m=document.createElement('div');m.id='wkmodal';m.className='wkmodal';
  m.innerHTML='<div class="wkcard" role="dialog" aria-modal="true" aria-labelledby="wkttl"><h3 id="wkttl">Go to training camp?</h3><p>All walk-ons not added to the roster will no longer be available after this week. Are you sure you want to continue?</p><div class="wkbtns"><button class="btn" id="wk-stay" type="button">Stay here</button><button class="btn primary" id="wk-camp" type="button">Go to training camp</button></div></div>';
  document.body.appendChild(m);$('#wk-stay').focus()}
function goCamp(){
  const hs=hubS(),pick=(hs.pick||[]).slice(0,Math.max(0,ROSTER_MAX-rosterCount()));
  hs.walkBak=JSON.parse(JSON.stringify(S.walkon||[]));
  if(!S.signed)S.signed=[];
  pick.forEach(id=>{const g=walkById(id);if(!g)return;const q=Object.assign({},g);q.turned=[];if(q.happiness==null)q.happiness=50;if(q.trust==null)q.trust=50;
    S.signed.push({id:g.prospect_id,sch:0,wk:S.week,wo:1,p:q});know(g.prospect_id).sg=1});
  S.walkon=[];hs.camp=1;hs.A=[];hs.B=[];hs.LA=null;hs.LB=null;S.week=15;hs.sched=buildSchedule();
  hs.goals=null;hs.goalsDone=0;hs.goalOpts=null;hs.goalPick=null;hs.plans={};hs.plansDone=0;hs.devRes=null;hs.scrims=[];hs.sg=0;hs.campDone=0;hs.lineupDone=0;hs.lineupLocked=0;hs.lineupAdj=null;hs.season=[];resetStory(hs);hs.gameAdj=null;
  setRoster(ROSBASE,false);saveState();closeConfirm();H.mode=null;H.screen='camp';renderHub();window.scrollTo(0,0);
  toast(pick.length?pick.length+' walk-on'+(pick.length>1?'s':'')+' added to the roster.':'No walk-ons were added.')}
/* ---------- calendar and schedule ---------- */
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function weekStart(w){return new Date(2026,5,15+7*(w-1))}
function addDays(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)}
function fmtD(d){return MON[d.getMonth()]+' '+d.getDate()}
function weekRange(w){const a=weekStart(w),b=addDays(a,6);return fmtD(a)+(a.getMonth()===b.getMonth()?'–'+b.getDate():' – '+fmtD(b))}
function phaseLabel(w){return w<=13?'Recruiting':w===14?'Walk-on tryouts':w<=16?'Training camp':w<=21?'Preseason and non-conference games':w<=36?'Conference play':'GPAC Tournament'}
const SCH_EXH=['USD Coyotes','SDSU Jackrabbits','Augustana','University of Sioux Falls','Black Hills State','Northern State','South Dakota Mines'];
const SCH_EXH_LV={'USD Coyotes':'D1','SDSU Jackrabbits':'D1'};
const SCH_NC=['Dakota State','Clarke','Graceland','Grand View','Mount Mercy','St. Ambrose','William Penn','Bellevue','Peru State','York University','Bismarck State','Dickinson State','Mayville State','Valley City State'];
const SCH_CONF=['Concordia Bulldogs','Morningside Mustangs','Dordt Defenders','Dakota Wesleyan Tigers','Mount Marty Lancers','Northwestern Red Raiders','Briar Cliff Chargers','Midland Warriors','Doane Tigers','Hastings Broncos','Waldorf Warriors'];
function rng32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function buildSchedule(){
  const seed=Math.floor(Math.random()*2147483647),rnd=rng32(seed);
  const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const games=[];
  const exh=shuf(SCH_EXH).slice(0,2),nc=shuf(SCH_NC).slice(0,6),ncSite=shuf(['H','H','H','A','A','A']),exSite=shuf(['H','A']);
  const pre=exh.map((o,i)=>({opp:o,site:exSite[i],type:'Exhibition',lv:SCH_EXH_LV[o]||'D2'}))
    .concat(nc.map((o,i)=>({opp:o,site:ncSite[i],type:'Non-conference',lv:'NAIA'})));
  const preWk=[[17,1],[18,2],[19,2],[20,2],[21,1]];let k=0;
  preWk.forEach(([w,n])=>{for(let i=0;i<n;i++){const day=n===1?5:(i===0?2:5);games.push(Object.assign({wk:w,date:addDays(weekStart(w),day).getTime()},pre[k++]))}});
  /* conference: a true double round robin of 12 teams (circle method): 22 rounds, every team plays every other team once at home and once away.
     Big Sioux plays one match in each round; the other five matches of each round are simulated when Big Sioux plays that round. */
  let seq=null,league=null;
  const names=[null].concat(SCH_CONF),base=[];
  for(let r=0;r<11;r++){const m=[[11,r]];for(let i=1;i<=5;i++)m.push([(r+i)%11,(r-i+11)%11]);base.push(m)}
  for(let t=0;t<20000&&!seq;t++){
    const flip={},fl=(a,b)=>{const k=a<b?a+'-'+b:b+'-'+a;if(flip[k]==null)flip[k]=rnd()<0.5?0:1;return flip[k]};
    const leg=(order,second)=>order.map(r=>base[r].map(([a,b])=>{let f=fl(a,b);if(second)f=1-f;return f?{h:b,a:a}:{h:a,a:b}}));
    const o=Array.from({length:11},(_,i)=>i),rounds=leg(shuf(o),false).concat(leg(shuf(o),true));
    const sq=rounds.map(rd=>{const m=rd.find(x=>x.h===0||x.a===0);return m.h===0?{opp:names[m.a],site:'H'}:{opp:names[m.h],site:'A'}});
    let ok=true,run=1;for(let i=1;i<sq.length&&ok;i++){if(sq[i].opp===sq[i-1].opp)ok=false;run=sq[i].site===sq[i-1].site?run+1:1;if(run>3)ok=false}
    if(ok){seq=sq;league=rounds.map(rd=>rd.filter(x=>x.h!==0&&x.a!==0).map(x=>({h:names[x.h],a:names[x.a]})))}}
  if(!seq){seq=shuf(SCH_CONF.flatMap(o=>[{opp:o,site:'H'},{opp:o,site:'A'}]));for(let i=1;i<seq.length;i++)if(seq[i].opp===seq[i-1].opp){const j=(i+3)%seq.length;[seq[i],seq[j]]=[seq[j],seq[i]]}}
  const cw=[];for(let w=22;w<=36;w++)cw.push([w,(w-22)%2===0?1:2]);k=0;
  cw.forEach(([w,n])=>{for(let i=0;i<n;i++){const day=n===1?5:(i===0?2:5);games.push(Object.assign({wk:w,date:addDays(weekStart(w),day).getTime()},seq[k++],{type:'Conference',lv:'GPAC'}))}});
  games.forEach((g,i)=>{g.n=i+1;g.res=null});
  const sc={seed,games,league,stand:{},simmed:0};schedFix(sc);return sc}
function seasonRec(){const gs=((hubS().sched||{}).games||[]).filter(g=>g.res),isW=g=>/^W/.test(g.res),cf=gs.filter(g=>g.type==='Conference'),w=gs.filter(isW).length,cw=cf.filter(isW).length;
  return{w,l:gs.length-w,cw,cl:cf.length-cw}}
function coachRec(){const gs=((hubS().sched||{}).games||[]).filter(g=>g.res&&g.type!=='Exhibition'),w=gs.filter(g=>/^W/.test(g.res)).length;return w+'\u2013'+(gs.length-w)}
/* ---------- the rest of the GPAC: results for games Big Sioux is not in ---------- */
const LEAGUE_HOME=0.15,LEAGUE_SCALE=1.18;   /* fitted to 2,640 full-simulator games (with substitutions) between the GPAC teams; rating = average overall of a team's top 8 */
const LEAGUE_R={};
function leagueRating(name){if(LEAGUE_R[name]==null){const T=SCHED_TEAMS[oppTeamKey(name)],k=SCHED_COLS.indexOf('overall'),o=T.players.map(r=>+r[k]).sort((a,b)=>b-a).slice(0,8);LEAGUE_R[name]=o.reduce((x,y)=>x+y,0)/o.length}return LEAGUE_R[name]}
function leagueRec(st,name,win,home){const ab=SCHED_AB[name];if(!ab)return;const z=st[ab]=st[ab]||{cw:0,cl:0,ow:0,ol:0,hw:0,hl:0,aw:0,al:0};
  if(win){z.cw++;z.ow++;if(home)z.hw++;else z.aw++}else{z.cl++;z.ol++;if(home)z.hl++;else z.al++}}
function leagueWin(h,a){const rh=leagueRating(h),ra=leagueRating(a);return Math.random()<1/(1+Math.exp(-(rh-ra+LEAGUE_HOME)/LEAGUE_SCALE))}
function leagueBsu(sc,g){leagueRec(sc.stand,g.opp,!/^W/.test(g.res),g.site==='A')}
function leagueTo(sc,k){while(sc.simmed<k&&sc.simmed<sc.league.length){sc.league[sc.simmed].forEach(m=>{const w=leagueWin(m.h,m.a);leagueRec(sc.stand,m.h,w,true);leagueRec(sc.stand,m.a,!w,false)});sc.simmed++}}
function leagueEnsure(sc){
  if(sc.leagueInit)return;sc.leagueInit=1;sc.stand={};sc.simmed=0;
  const cf=sc.games.filter(g=>g.type==='Conference');
  if(!sc.league){   /* older saved schedule: random pairings among the ten teams Big Sioux is not playing that round */
    sc.league=cf.map(g=>{const t=SCH_CONF.filter(n=>n!==g.opp).slice();for(let i=t.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[t[i],t[j]]=[t[j],t[i]]}
      const out=[];for(let i=0;i<t.length;i+=2)out.push(Math.random()<.5?{h:t[i],a:t[i+1]}:{h:t[i+1],a:t[i]});return out})}
  const done=cf.filter(g=>g.res);done.forEach(g=>leagueBsu(sc,g));leagueTo(sc,done.length)}
function schedFix(sc){
  leagueEnsure(sc);
  sc.games.forEach(g=>{if(!g.ab)g.ab=SCHED_AB[g.opp]||null;
    if(!g.time){const d=new Date(g.date).getDay();g.time=d===6?(rng32(sc.seed+g.n*7919)()<0.5?'3:45 PM':'7:15 PM'):'7:45 PM'}})}
function schedHTML(){
  const hs=hubS(),sc=hs.sched;if(!sc)return logBoxHTML();schedFix(sc);const gs=sc.games;
  const sw='<div class="hcard" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div class="tools"><button class="btn'+(H.sv!=='stand'&&H.sv!=='stats'?' primary':'')+'" data-hub="sview" data-v="sched" type="button">Big Sioux schedule</button><button class="btn'+(H.sv==='stand'?' primary':'')+'" data-hub="sview" data-v="stand" type="button">GPAC standings</button><button class="btn'+(H.sv==='stats'?' primary':'')+'" data-hub="sview" data-v="stats" type="button">Player averages</button></div><div class="sub">Click a team to see its roster and school grades.</div></div>';
  if(H.sv==='stand')return sw+standingsHTML();
  if(H.sv==='stats')return sw+statsHTML();
  const cnt=t=>gs.filter(g=>g.type===t).length;
  let h=sw+'<div class="hcard"><h2>2026–27 schedule</h2><p>'+gs.length+' games: '+cnt('Exhibition')+' exhibitions, '+cnt('Non-conference')+' non-conference and '+cnt('Conference')+' GPAC games. The GPAC Tournament starts February 24.</p><p><b>Record: '+seasonRec().w+'\u2013'+seasonRec().l+'</b> <span class="sub">(all games, exhibitions included)</span> \u00b7 <b>GPAC: '+seasonRec().cw+'\u2013'+seasonRec().cl+'</b></p><p class="sub">Click a game you have played to open its full box score.</p></div>';
  const row=g=>{const d=new Date(g.date);return '<tr class="'+(g.wk===S.week?'tA':'')+(g.logn&&H.logSel===g.logn?' sel':'')+'"'+(g.logn?' data-hub="logopen" data-n="'+g.logn+'" style="cursor:pointer"':'')+'><td class="num">'+g.wk+'</td><td>'+DOW[d.getDay()]+' '+fmtD(d)+'</td><td>'+esc(g.time)+'</td><td><span class="nm" data-team="'+esc(g.ab||'')+'"><b>'+esc(g.opp)+'</b></span> <span class="sub">'+esc(g.lv)+'</span></td><td>'+(g.site==='H'?'Home':'Away')+'</td><td>'+esc(g.type)+'</td><td>'+(g.res?'<b class="'+(/^W/.test(g.res)?'gok':'gno')+'">'+esc(g.res)+'</b>':'–')+'</td><td>'+(g.logn?'<button class="btn'+(H.logSel===g.logn?' primary':'')+'" data-hub="logopen" data-n="'+g.logn+'" type="button">Box score</button>':'')+'</td></tr>'};
  const band=(t,sub)=>'<tr class="band"><td colspan="8"><b>'+t+'</b> <span class="sub">'+sub+'</span></td></tr>';
  let body=band('Weeks 15–16 · Training camp','Sep 21 – Oct 3');
  body+=band('Weeks 17–21 · Exhibitions and non-conference','Oct 4 – Nov 7')+gs.filter(g=>g.wk<=21).map(row).join('');
  body+=band('Weeks 22–36 · GPAC conference play','Starts Nov 14 · 22 games, every team home and away')+gs.filter(g=>g.wk>=22).map(row).join('');
  body+=band('Week 37 · GPAC Tournament','Starts Feb 24 · the top 8 teams are seeded 1–8');
  h+='<div class="hcard"><div class="hscroll"><table class="htbl sched"><thead><tr><th class="num">Wk</th><th>Date</th><th>Tip-off</th><th>Opponent</th><th>Site</th><th>Type</th><th>Result</th><th></th></tr></thead><tbody>'+body+'</tbody></table></div></div>';
  return h+logBoxHTML()}
const STAT_COLS=[['pos','POS',0],['name','Player',0],['gp','GP',1],['mpg','MPG',1],['ppg','PPG',1],['fg','FG',1],['tp','3P',1],['ft','FT',1],['rpg','RPG',1],['apg','APG',1],['spg','SPG',1],['bpg','BPG',1],['tpg','TOPG',1]];
function seasonLine(o){
  const gs=(hubS().season||[]).filter(g=>g.log),q={gp:0,sec:0};let any=0;
  gs.forEach(g=>g.log.A.forEach(p=>{if(p.name!==nm(o))return;const b=p.box;if(!(p.sec>0||b.fga>0))return;any=1;q.gp++;q.sec+=p.sec;['points','fgm','fga','tpm','tpa','ftm','fta','tot_reb','assists','steals','blocks','turnovers'].forEach(k=>q[k]=(q[k]||0)+(+b[k]||0))}));
  if(!any)return '<div class="mot"><b>This season:</b> no games played yet.</div>';
  const a=k=>(q[k]/q.gp).toFixed(1),pc=(m,x)=>q[x]?(100*q[m]/q[x]).toFixed(1)+'%':'\u2013';
  return '<div class="mot"><b>This season:</b> '+q.gp+' GP \u00b7 '+(q.sec/60/q.gp).toFixed(1)+' MPG \u00b7 '+a('points')+' PPG \u00b7 '+a('tot_reb')+' RPG \u00b7 '+a('assists')+' APG \u00b7 '+a('steals')+' SPG \u00b7 '+a('blocks')+' BPG \u00b7 FG '+q.fgm+'-'+q.fga+' ('+pc('fgm','fga')+') \u00b7 3P '+q.tpm+'-'+q.tpa+' ('+pc('tpm','tpa')+') \u00b7 FT '+q.ftm+'-'+q.fta+' ('+pc('ftm','fta')+')</div>'}
function statsHTML(){
  const hs=hubS(),gs=(hs.season||[]).filter(g=>g.log),P={};
  gs.forEach(g=>g.log.A.forEach(p=>{const b=p.box;if(!(p.sec>0||b.fga>0))return;const q=P[p.id]=P[p.id]||{id:p.id,name:p.name,gp:0,sec:0};q.gp++;q.sec+=p.sec;['points','fgm','fga','tpm','tpa','ftm','fta','tot_reb','assists','steals','blocks','turnovers'].forEach(k=>q[k]=(q[k]||0)+(+b[k]||0))}));
  const sl=cleanSlots();
  const rows=Object.values(P).map(q=>{const r=ridOfId(q.id),o=r&&R.find(x=>x.rid===r),i=o?sl.indexOf(pkey(o)):-1,g=q.gp;
    return Object.assign(q,{r,slot:i<0?99:i,posL:i<0?'Bench':SLOT_LABELS[i],v:{pos:i<0?99:i,name:q.name,gp:g,mpg:q.sec/60/g,ppg:q.points/g,fg:q.fgm,tp:q.tpm,ft:q.ftm,rpg:q.tot_reb/g,apg:q.assists/g,spg:q.steals/g,bpg:q.blocks/g,tpg:q.turnovers/g}})});
  const so=H.statSort||{k:'ppg',d:-1};
  rows.sort((a,b)=>{const x=a.v[so.k],y=b.v[so.k];return (typeof x==='string'?x.localeCompare(y):x-y)*so.d||b.v.ppg-a.v.ppg});
  const av=(q,k)=>(q[k]/q.gp).toFixed(1),ma=(q,m,a)=>q[m]+'-'+q[a];
  let h='<div class="hcard"><h2>Player averages</h2><p class="sub">Per game, over every game played this season (exhibitions included). Tryouts and scrimmages are not counted. POS is the player\'s current lineup spot. Everything is a per-game average except FG, 3P and FT, which are season totals (makes-attempts). Click a column to sort, and a name to open the player.</p></div>';
  if(!rows.length)return h+'<div class="hcard"><p class="sub">No games played yet.</p></div>';
  h+='<div class="hcard"><div class="hscroll"><table class="htbl box"><thead><tr>'+STAT_COLS.map(c=>'<th'+(c[2]?' class="num"':'')+' data-hub="statsort" data-k="'+c[0]+'" style="cursor:pointer" title="Sort by '+c[1]+'">'+c[1]+(so.k===c[0]?(so.d<0?' ▼':' ▲'):'')+'</th>').join('')+'</tr></thead><tbody>'+
   rows.map(q=>'<tr><td>'+q.posL+'</td><td>'+(q.r?'<span data-camprid="'+esc(q.r)+'" style="cursor:pointer;text-decoration:underline dotted">'+esc(q.name)+'</span>':esc(q.name))+'</td><td class="num">'+q.gp+'</td><td class="num">'+(q.sec/60/q.gp).toFixed(1)+'</td><td class="num"><b>'+av(q,'points')+'</b></td><td class="num">'+ma(q,'fgm','fga')+'</td><td class="num">'+ma(q,'tpm','tpa')+'</td><td class="num">'+ma(q,'ftm','fta')+'</td><td class="num">'+av(q,'tot_reb')+'</td><td class="num">'+av(q,'assists')+'</td><td class="num">'+av(q,'steals')+'</td><td class="num">'+av(q,'blocks')+'</td><td class="num">'+av(q,'turnovers')+'</td></tr>').join('')+'</tbody></table></div></div>';
  return h}
/* ---------- opponent rosters (from the rival roster sheet) ---------- */
const TGRADES=['Pro Potential','Program Stability','Program Prestige','Exposure (NIL)','Winning Potential','Coaching Style','Academics','Campus Life','Playing Time'];
const TCACHE={};
function teamObj(ab){
  if(TCACHE[ab])return TCACHE[ab];const RP=rivP(),t=RP.teams[ab];if(!t)return null;
  const pl=t.players.map(r=>{const o={};RP.cols.forEach((c,i)=>o[c]=r[i]);return o}).sort((a,b)=>b.overall-a.overall);
  const used=new Set(),start=[];
  ['PG','SG','SF','PF','C'].forEach(p=>{let c=pl.find(x=>x.position===p&&!used.has(x.player_id));if(!c)c=pl.find(x=>!used.has(x.player_id));used.add(c.player_id);start.push({slot:p,p:c})});
  const g=(RIV_DATA.G.find(x=>x[0]===ab)||[]).slice(3,12);
  const top=pl.slice(0,5),avg=k=>top.reduce((n,p)=>n+(+p[k]),0)/top.length;
  return TCACHE[ab]={ab,t,players:pl,start,grades:g,top,rating:avg('overall'),off:avg('off_overall'),def:avg('def_overall'),best:pl[0].player_id}}
function bsuTeamRating(){const top=R.slice().sort((a,b)=>b.overall-a.overall).slice(0,5);const n=top.length||1;return top.reduce((s,p)=>s+(+p.overall||0),0)/n}
function teamHTML(ab){
  const T=teamObj(ab);if(!T)return '';const t=T.t,hs=hubS();
  const games=(hs.sched?hs.sched.games:[]).filter(g=>g.ab===ab);
  const pips=n=>'<span class="gstars" aria-label="'+n+' of 5">'+'★'.repeat(n)+'<i>'+'★'.repeat(5-n)+'</i></span>';
  let h='<div class="scrim" id="wscrim"></div><aside class="drawer" role="dialog" aria-label="Opponent"><div class="dh"><div><h2>'+esc(t.name)+'</h2><div class="sub">'+esc(t.nick)+' · '+(t.city?esc(t.city)+', ':'')+esc(t.state)+' · '+esc(t.div)+' · '+esc(t.conf)+'</div></div><div class="tools"><button class="btn" id="wclose" type="button">Close</button></div></div>';
  if(games.length)h+='<div class="sub" style="margin:6px 0">On the schedule: '+games.map(g=>{const d=new Date(g.date);return DOW[d.getDay()]+' '+fmtD(d)+' ('+(g.site==='H'?'home':'away')+', '+g.time+')'}).join(' · ')+'</div>';
  h+='<h3>School grades</h3><div class="grades">'+TGRADES.map((m,i)=>'<div class="grow"><span>'+esc(m)+'</span>'+pips(+T.grades[i]||0)+'</div>').join('')+'</div>';
  h+='<h3>Top five players</h3><table class="htbl ttop"><thead><tr><th>Player</th><th>Pos</th><th class="num">Ovr</th><th class="num">Off</th><th class="num">Def</th></tr></thead><tbody>'+
    T.top.map(p=>'<tr><td>'+esc(p.first_name+' '+p.last_name)+'</td><td>'+p.position+'</td><td class="num">'+(+p.overall).toFixed(1)+'</td><td class="num">'+(+p.off_overall).toFixed(1)+'</td><td class="num">'+(+p.def_overall).toFixed(1)+'</td></tr>').join('')+
    '<tr class="tot"><td><b>Average</b></td><td></td><td class="num"><b>'+T.rating.toFixed(1)+'</b></td><td class="num"><b>'+T.off.toFixed(1)+'</b></td><td class="num"><b>'+T.def.toFixed(1)+'</b></td></tr></tbody></table>';
  h+='<h3>Starting lineup</h3><table class="htbl tlin"><thead><tr><th>Slot</th><th>Player</th><th>Class</th><th>Size</th><th class="num">Ovr</th></tr></thead><tbody>'+
    T.start.map(x=>{const p=x.p,star=p.player_id===T.best;return '<tr><td><b>'+x.slot+'</b></td><td>'+(star?'<span class="bstar" title="Best player on the team">★</span> ':'')+esc(p.first_name+' '+p.last_name)+'</td><td>'+esc(p.class_year)+'</td><td>'+esc(p.height)+', '+esc(p.weight)+'</td><td class="num">'+(+p.overall).toFixed(1)+'</td></tr>'}).join('')+'</tbody></table><div class="sub" style="margin-top:6px">★ marks the best player on the roster by overall.</div></aside>';
  return h}
function standingsHTML(){
  const hs=hubS();schedFix(hs.sched);const gs=hs.sched.games,st=hs.sched.stand||{};
  const rec=(w,l)=>w+'–'+l;
  const bsu={name:'Big Sioux University',ab:null,rating:bsuTeamRating(),cw:0,cl:0,ow:0,ol:0,hw:0,hl:0,aw:0,al:0};
  gs.forEach(g=>{if(!g.res||g.type!=='Conference')return;const w=/^W/.test(g.res);const c=true;
    if(w){bsu.ow++;if(g.site==='H')bsu.hw++;else bsu.aw++;if(c)bsu.cw++}else{bsu.ol++;if(g.site==='H')bsu.hl++;else bsu.al++;if(c)bsu.cl++}});
  const teams=[bsu].concat(SCH_CONF.map(n=>{const ab=SCHED_AB[n],T=teamObj(ab),z=st[ab]||{};return Object.assign({name:n,ab,rating:T.rating,cw:0,cl:0,ow:0,ol:0,hw:0,hl:0,aw:0,al:0},z)}));
  teams.sort((a,b)=>{const pa=(a.cw+a.cl)?a.cw/(a.cw+a.cl):0,pb=(b.cw+b.cl)?b.cw/(b.cw+b.cl):0;return pb-pa||b.cw-a.cw||b.rating-a.rating});
  const anyPlayed=teams.some(t=>t.cw+t.cl>0);
  let h='<div class="hcard"><h2>GPAC standings</h2><p>'+(anyPlayed?'Conference records.':'No games have been played yet, so teams are ordered by the strength of their top five players.')+' The top 8 teams are seeded 1–8 for the GPAC Tournament, which starts February 24.</p></div>';
  h+='<div class="hcard"><div class="hscroll"><table class="htbl stand"><thead><tr><th class="num">#</th><th>Team</th><th class="num">Conf</th><th class="num">Overall</th><th class="num">Home</th><th class="num">Away</th><th class="num">Top-5 rating</th></tr></thead><tbody>'+
    teams.map((t,i)=>'<tr class="'+(t.ab===null?'tA':'')+(i===7?' cut':'')+'"><td class="num">'+(i+1)+'</td><td>'+(t.ab?'<span class="nm" data-team="'+esc(t.ab)+'">'+esc(t.name)+'</span>':'<b>'+esc(t.name)+'</b>')+(i<8?'':' <span class="sub">out of the tournament</span>')+'</td><td class="num">'+rec(t.cw,t.cl)+'</td><td class="num">'+rec(t.ow,t.ol)+'</td><td class="num">'+rec(t.hw,t.hl)+'</td><td class="num">'+rec(t.aw,t.al)+'</td><td class="num">'+t.rating.toFixed(1)+'</td></tr>').join('')+'</tbody></table></div></div>';
  return h}

/* ---------- Relationships tab: coach-to-player and player-to-player ---------- */
const CLS_RANK={Freshman:1,Sophomore:2,Junior:3,Senior:4};
function relBase(a){const g=k=>+a[k]||0;return{like:g('likeable'),men:g('mentor'),team:g('cohesion'),mat:g('maturity'),dis:g('disciplined'),comp:g('competitive'),voc:g('vocal'),amb:g('ambitious'),ov:g('overall'),cl:CLS_RANK[a.cls]||1,pos:a.posS||a.pos||''}}
const REL_MATCH=[['mat','Maturity'],['dis','Discipline'],['comp','Competitiveness'],['voc','Vocalness'],['amb','Ambition']];
/* a pair's score starts at 50. Likeability and Teamwork are general modifiers; five matching stats; synergies; rivalries; ambition jealousy; class; mentor */
function pairScore(a,b){   /* a's opinion of b. Likeability and Teamwork are b's own general grade, the same for everyone who looks at him */
  const x=relBase(a),y=relBase(b),parts=[];let v=50,syn=0,riv=0,quiet=0;
  const add=(n,t)=>{if(Math.abs(n)>=0.05){v+=n;parts.push([t,Math.round(n*10)/10])}};
  add((y.like-15)/15*10,'His likeability (-10 to +10)');
  add((y.team-15)/15*5,'His teamwork (-5 to +5)');
  REL_MATCH.forEach(m=>{const d=Math.abs(x[m[0]]-y[m[0]]),n=d>=28?-10:5-15*d/28;add(n,m[1]+' (ratings '+x[m[0]]+' and '+y[m[0]]+')');if(n>=4)syn++;if(n<=-4&&m[0]!=='voc')riv++;if(m[0]==='voc'&&n<=-4&&x.voc<y.voc)quiet=1});
  if(syn>=2)add(10,'Synergy: alike in '+syn+' of the five stats, so they are friends');
  if(riv>=2)add(-10,'Rivalry: opposites in '+riv+' of the five stats, so they are rivals');
  if(quiet)add(-5,'Quieter than him, so he is overshadowed (Vocalness '+x.voc+' vs '+y.voc+')');
  if(x.cl===y.cl&&riv<2)add(5,'Same class');
  if(halfStars(x.amb)>=7&&x.pos&&x.pos===y.pos&&y.ov>x.ov)add(-5,'Jealous: he is ambitious and '+pkey(b)+' is better at '+x.pos);
  if(halfStars(y.amb)>=7&&x.pos&&x.pos===y.pos&&x.ov>y.ov)add(-5,'Feels his jealousy: '+pkey(b)+' resents him as the better '+x.pos);
  let link=null;
  [[a,b,x,y],[b,a,y,x]].forEach(q=>{const m=q[2],t=q[3];if(!link&&halfStars(m.men)>=7&&m.pos&&m.pos===t.pos&&(t.cl<m.cl||t.ov<m.ov)){add(5,'Mentor: '+pkey(q[0])+' can guide '+pkey(q[1])+' at '+m.pos);link=[q[0],q[1]]}});
  v=Math.max(0,Math.min(100,Math.round(v)));
  return{v:v,parts:parts,mentor:link}}
function pairLabel(v){return v>=65?'Close':v>=55?'Friendly':v>=45?'Neutral':v>=35?'Cool':'Tense'}
function moodLabel(v){return v>=80?'Thrilled':v>=60?'Happy':v>=40?'Content':v>=25?'Frustrated':'Disgruntled'}
function relHeat(v){const t=(v-50)/50,c=t>=0?'46,160,90':'210,70,60';return 'background:rgba('+c+','+Math.min(.55,Math.abs(t)*.8).toFixed(2)+')'}
function relatH(){
  const rs=campRoster();if(rs.length<2)return '<div class="hcard"><h2>Relationships</h2><p class="sub">Add players to the roster first.</p></div>';
  const ord=rs.slice().sort((a,b)=>(+b.overall||0)-(+a.overall||0)),nm=o=>esc(pkey(o)),short=o=>esc((o.last_name||pkey(o)).slice(0,6));
  const M={};ord.forEach(a=>{M[pkey(a)]={};ord.forEach(b=>{if(a!==b)M[pkey(a)][pkey(b)]=pairScore(a,b)})});
  const avgC=o=>{const v=ord.filter(b=>b!==o).map(b=>M[pkey(b)][pkey(o)].v);return v.reduce((s,x)=>s+x,0)/v.length};
  const goals=(hubS().goals)||{};
  let h='<div class="hcard"><h2>Coach and players</h2><p class="sub">Happiness and trust start at 50. Scholarships, goals met and missed, playing time and team results will move them once games are played. Ranked by overall (a rough stand-in for expected minutes).</p>'+
   '<div class="hscroll"><table class="htbl"><thead><tr><th class="num">#</th><th>Player</th><th>Pos</th><th>Cls</th><th class="num">Ovr</th><th class="num">Happiness</th><th>Mood</th><th class="num">Trust</th><th>Season goal</th><th class="num">How teammates see him</th></tr></thead><tbody>'+
   ord.map((o,i)=>{const hp=o.happiness==null?50:+o.happiness,tr=o.trust==null?50:+o.trust,g=goals[pkey(o)];
     return '<tr><td class="num">'+(i+1)+'</td><td><span class="nm">'+nm(o)+'</span></td><td>'+esc(o.posS||'')+'</td><td>'+esc(CLS_ABBR[o.cls]||o.cls||'')+'</td><td class="num">'+(+o.overall).toFixed(1)+'</td><td class="num">'+hp+'</td><td>'+moodLabel(hp)+'</td><td class="num">'+tr+'</td><td>'+(g?esc(g.text):'<span class="sub">not set yet</span>')+'</td><td class="num">'+Math.round(avgC(o))+'</td></tr>'}).join('')+'</tbody></table></div></div>';
  h+='<div class="hcard"><h2>Player-to-player chemistry</h2><p class="sub">50 is neutral. Green is friendly, red is tense. Starts at 50. Likeability (±10) and Teamwork (±5) are averaged across the two players; Maturity, Discipline, Competitiveness, Vocalness and Ambition each add +5 for equal ratings down to −10 for opposite ends; two strong matches make friends (+10), two strong mismatches make rivals (−10); an ambitious player is jealous of a better teammate at his position (−5); same class +5; a mentor gets +5 with a younger or lower-rated player at his position. Read across: each row is how that player sees the player in the column. Click a cell for the reasons.</p><div id="relwhy" class="relwhy">Click any number in the grid to see why that pair is rated that way.</div><div class="hscroll"><table class="htbl relgrid"><thead><tr><th></th>'+ord.map(o=>'<th class="num" title="'+nm(o)+'">'+short(o)+'</th>').join('')+'</tr></thead><tbody>'+
   ord.map(a=>'<tr><td><span class="nm">'+nm(a)+'</span></td>'+ord.map(b=>{if(a===b)return '<td class="num" style="opacity:.3">–</td>';const p=M[pkey(a)][pkey(b)];return '<td class="num relc" style="'+relHeat(p.v)+'" data-rel="'+esc(pkey(a)+'|'+pkey(b))+'" data-v="'+p.v+'" data-why="'+esc(p.parts.map(x=>x[0]+' '+(x[1]>0?'+':'')+x[1].toFixed(1)).join('; ')||'No strong factors either way')+'">'+p.v+'</td>'}).join('')+'</tr>').join('')+'</tbody></table></div></div>';
  /* storylines the engine could start from this roster */
  const op=(a,b)=>M[pkey(a)][pkey(b)].v,items=[],pl=(arr,f)=>arr.map(f).join('<br>');
  const leaders=ord.filter(o=>avgC(o)>65),outcasts=ord.filter(o=>avgC(o)<35);
  const friends=[],fric=[],mentors=[];
  ord.forEach((a,i)=>ord.forEach((b,j)=>{if(j<=i)return;const p=op(a,b),q=op(b,a);
    if(p>70&&q>70)friends.push([Math.min(p,q),'<b>'+nm(a)+'</b> and <b>'+nm(b)+'</b> ('+p+' / '+q+')']);
    if(p<30||q<30)fric.push([Math.min(p,q),'<b>'+(p<=q?nm(a)+'</b> toward <b>'+nm(b):nm(b)+'</b> toward <b>'+nm(a))+'</b> ('+Math.min(p,q)+(Math.max(p,q)<30?', and it is mutual: '+Math.max(p,q):', the other side sees it as '+Math.max(p,q))+')']);}));
  ord.forEach(m=>{if(halfStars(+m.mentor||0)<=7)return;const f=ord.filter(o=>o!==m&&o.posS===m.posS&&(CLS_RANK[o.cls]||1)<(CLS_RANK[m.cls]||1)&&op(o,m)>50);if(f.length)mentors.push('<b>'+nm(m)+'</b> (Mentoring '+m.mentor+') can guide '+f.map(o=>nm(o)+' ('+op(o,m)+')').join(', '))});
  const maxBy=k=>{const mx=Math.max(...ord.map(o=>+o[k]||0));return ord.filter(o=>(+o[k]||0)===mx)};
  const star=maxBy('overall'),loud=maxBy('vocal');
  const row=(t,d,body)=>items.push([t,d,body]);
  row('Friends','Both see each other above 70',pl(friends.sort((x,y)=>y[0]-x[0]),x=>x[1]));
  row('Friction','Either sees the other below 30',pl(fric.sort((x,y)=>x[0]-y[0]),x=>x[1]));
  row('Outcast risk','Teammates\' average opinion below 35',outcasts.length?pl(outcasts.sort((x,y)=>avgC(x)-avgC(y)),o=>'<b>'+nm(o)+'</b> ('+Math.round(avgC(o))+')'):'');
  row('Mentor pairs','Mentoring above 3.5 stars; same position, younger class, and the player rates him above 50',pl(mentors,x=>x));
  row('Perceived star','Highest overall',pl(star,o=>'<b>'+nm(o)+'</b> ('+(+o.overall).toFixed(1)+')'));
  row('Team leaders','Teammates\' average opinion above 65',leaders.length?pl(leaders.sort((x,y)=>avgC(y)-avgC(x)),o=>'<b>'+nm(o)+'</b> ('+Math.round(avgC(o))+')'):'');
  row('Loudest voice','Highest Vocalness',pl(loud,o=>'<b>'+nm(o)+'</b> (Vocalness '+o.vocal+')'));
  h+='<div class="hcard"><h2>Storylines to watch</h2><p class="sub">A preview of what this roster could produce. Once games are simulated, these will start, escalate and change performance during the season.</p><table class="htbl"><tbody>'+
   items.map(x=>'<tr><td style="white-space:nowrap;vertical-align:top"><b>'+x[0]+'</b><div class="sub">'+x[1]+'</div></td><td>'+(x[2]||'<span class="sub">None</span>')+'</td></tr>').join('')+'</tbody></table></div>';
  h+='<div class="hcard"><h2>Season storyline feed</h2><p class="sub">Empty until the season starts. Events will be listed here in order, with their effects.</p></div>';
  return h}

/* ---------- Coach tab: pipeline points by state, and the academic report ---------- */
const COACH_WINS_PER_LEVEL=15;
const PIPE_TIERS=[[100,'#ffffff','White','Bronze at 100'],[250,'#cd7f32','Bronze','Silver at 250'],[500,'#aab2bd','Silver','Gold at 500'],[1000,'#e2b007','Gold','Blue at 1000'],[Infinity,'#2f6fdb','Blue','Maxed out']];
const GPA_WARN=2.6,GPA_FAIL=2.0;
function coachHTML(){
  const co=S.coach||{name:COACH_DEFAULT.name,level:COACH_DEFAULT.level};
  const wins=seasonRec().w,lvl=1+Math.floor(wins/COACH_WINS_PER_LEVEL),inLvl=wins%COACH_WINS_PER_LEVEL;
  let h='<div class="hcard"><h2>Coach '+esc(co.name)+'</h2><div class="coachbar" style="margin-top:4px"><b>'+esc(BGS[S.bg]||'')+'</b><span>Year '+DYN.year+'</span><span>Record <b style="color:var(--ink)">'+coachRec()+'</b> <small>(no exhibitions)</small></span></div>'+
    '<div style="margin-top:10px"><b>Level '+lvl+'</b></div><div class="pbar" style="margin-top:4px"><i style="width:'+Math.round(inLvl/COACH_WINS_PER_LEVEL*100)+'%;background:#2f6fdb"></i></div><div class="sub" style="margin-top:4px">'+inLvl+' / '+COACH_WINS_PER_LEVEL+' wins to the next level. The coach gains a level every '+COACH_WINS_PER_LEVEL+' wins, counted from the start of the season.</div></div>';
  /* left: pipeline */
  const ps=Object.keys(S.pipe||{}).map(k=>[k,+S.pipe[k]||0]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,10);
  let L='<div class="hcard"><h2>Pipeline by state</h2><p class="sub">Top 10 states. Colour shows the tier reached: white under 100, bronze under 250, silver under 500, gold under 1000, blue at 1000 or more. The bar shows progress toward the next tier (for example 40 / 100).</p>';
  if(!ps.length)L+='<p class="sub">No pipeline points yet. Points come from scouting players in a state.</p>';
  else L+='<table class="htbl fixt"><colgroup><col style="width:32%"><col><col style="width:18%"></colgroup><tbody>'+ps.map(x=>{const n=x[1],ti=PIPE_TIERS.findIndex(t=>n<t[0]),t=PIPE_TIERS[ti],hi=t[0],pct=hi===Infinity?100:Math.round(n/hi*100);
    return '<tr><td class="ell" title="'+esc(x[0])+'">'+esc(x[0])+'</td><td><div class="pbar"><i style="width:'+pct+'%;background:'+t[1]+'"></i><b>'+n+'</b></div></td><td class="num">'+(hi===Infinity?'maxed':'of '+hi)+'</td></tr>'}).join('')+'</tbody></table>';
  L+='</div>';
  /* right: academic report */
  const rs=campRoster().slice().sort((a,b)=>(+b.studious||0)-(+a.studious||0));
  let Rr='<div class="hcard"><h2>Academic report</h2><p class="sub">Ranked by GPA. Yellow is under '+GPA_WARN.toFixed(1)+'. Red is under '+GPA_FAIL.toFixed(1)+', and those players cannot play in games.</p><table class="htbl fixt"><colgroup><col><col style="width:14%"><col style="width:14%"><col style="width:16%"></colgroup><thead><tr><th>Name</th><th>Pos</th><th>Cls</th><th class="num">GPA</th></tr></thead><tbody>'+
   rs.map(o=>{const g=gpaOf(+o.studious||0),cls=g<GPA_FAIL?'gpared':g<GPA_WARN?'gpayel':'';
     return '<tr class="'+cls+'"><td class="ell" title="'+esc(pkey(o))+'"><span class="nm">'+esc(pkey(o))+'</span></td><td>'+esc(o.posS||'')+'</td><td>'+esc(CLS_ABBR[o.cls]||o.cls||'')+'</td><td class="num"><b>'+g.toFixed(1)+'</b></td></tr>'}).join('')+'</tbody></table></div>';
  return h+'<div class="coachgrid"><div>'+L+'</div><div>'+Rr+'</div></div>'}

function notesHTML(){
  const hs=storyInit(hubS()),rows=R.slice().sort((a,b)=>(+b.overall)-(+a.overall));
  let h='<div class="hcard"><h2>Progression points</h2><p class="sub">Every '+PROG_MIN+' minutes played (exhibitions count; tryouts and scrimmages do not) earns +1 to a skill of your choice, up to that skill\'s ceiling. Off-court ratings and Clutch cannot be raised this way.</p>';
  const ready=rows.filter(o=>progAvail(pkey(o))>0);
  h+=ready.length?'<table class="htbl fixt"><thead><tr><th>Player</th><th class="num">Points</th><th>Raise</th><th></th></tr></thead><tbody>'+ready.map(o=>{const k=pkey(o),opts=progOptions(o);return '<tr><td>'+esc(nm(o))+'</td><td class="num">'+progAvail(k)+'</td><td>'+(opts.length?'<select class="progsel" data-key="'+esc(k)+'">'+opts.map(x=>'<option value="'+x[0]+'">'+esc(ATTR[x[0]][0])+' ('+x[1]+' of '+x[2]+')</option>').join('')+'</select>':'<span class="sub">Every skill is at its ceiling</span>')+'</td><td>'+(opts.length?'<button class="btn" data-hub="progapply" data-key="'+esc(k)+'" type="button">Apply</button>':'')+'</td></tr>'}).join('')+'</tbody></table>':'<p class="sub">Nobody has a point to spend yet.</p>';
  h+='</div><div class="hcard"><h2>Season tracker</h2><div class="hscroll"><table class="htbl"><thead><tr><th>Player</th><th class="num">Games</th><th class="num">Minutes</th><th class="num">To next point</th><th>Status</th></tr></thead><tbody>'+
    rows.map(o=>{const k=pkey(o),st=hs.pst[k]||{gp:0,sec:0,used:0},mins=st.sec/60,left=PROG_MIN-(mins-(st.used||0)*PROG_MIN);const stat=[statusTag(o),rsOf(o)?'Redshirt':''].filter(Boolean).join(' \u00b7 ');
      return '<tr><td>'+esc(nm(o))+'</td><td class="num">'+st.gp+'</td><td class="num">'+mins.toFixed(0)+'</td><td class="num">'+(progAvail(k)>0?'ready':Math.max(0,left).toFixed(0)+' min')+'</td><td>'+esc(stat||'\u2013')+'</td></tr>'}).join('')+'</tbody></table></div><p class="sub">Games counts regular-season appearances (exhibitions, tryouts and scrimmages excluded). A player under '+REDSHIRT_GP+' games when the season ends is redshirted and keeps his class.</p></div>';
  h+='<div class="hcard"><h2>News</h2>'+(hs.notes.length?'<table class="htbl fixt"><tbody>'+hs.notes.slice(0,40).map(x=>'<tr><td style="width:70px" class="sub">Game '+x.n+'</td><td>'+esc(x.t)+'</td></tr>').join('')+'</tbody></table>':'<p class="sub">Nothing yet. Grades, injuries, suspensions and progression show up here as games are played.</p>')+'</div>';
  return h}
function pulseHTML(){const m=H.pulse==='rel'?'rel':H.pulse==='notes'?'notes':'coach';
  return '<div class="views" id="pulsetabs" style="margin-bottom:10px"><button type="button" data-pulse="coach"'+(m==='coach'?' class="on"':'')+'>Coach Summary</button><button type="button" data-pulse="rel"'+(m==='rel'?' class="on"':'')+'>Relationship Summary</button><button type="button" data-pulse="notes"'+(m==='notes'?' class="on"':'')+'>Progress &amp; news</button></div>'+(m==='rel'?relatH():m==='notes'?notesHTML():coachHTML())}
function hofHTML(){
  const al=DYN.alumni||[];
  let h='<div class="hcard"><h2>Hall of Fame</h2>';
  if(!al.length)return h+'<p class="sub">No alumni yet. Seniors who finish their season at Big Sioux University will be recorded here with their stats.</p></div>';
  h+='<div class="sub">Every senior who has finished a season at Big Sioux University.</div><table class="htbl"><thead><tr><th>Season</th><th>Name</th><th>Pos</th><th>Size</th><th>Hometown</th></tr></thead><tbody>'+al.slice().reverse().map(o=>'<tr><td>'+esc(String(o.season))+'</td><td>'+esc((o.first_name||'')+' '+(o.last_name||''))+'</td><td>'+esc(o.pos||o.position||'')+'</td><td>'+esc(o.height||'')+'</td><td>'+esc([o.city,o.state].filter(Boolean).join(', '))+'</td></tr>').join('')+'</tbody></table></div>';
  return h}
function allGames(){const hs=hubS();return hs.games.filter(g=>g.log).map(g=>Object.assign({lab:'Tryout game '+g.n},g)).concat((hs.scrims||[]).filter(g=>g.log).map(g=>Object.assign({lab:'Scrimmage '+(g.n-10)},g))).concat((hs.season||[]).filter(g=>g.log))}
function hapCard(hap,diff,win){if(!hap)return '';const ks=Object.keys(hap),by={};ks.forEach(k=>{(by[hap[k]]=by[hap[k]]||[]).push(k)});
  const lvl=diff>=3?'a stronger opponent':diff<=-3?'a weaker opponent':'an evenly matched opponent';
  return '<div class="hcard"><h2>Happiness after the game</h2><p class="sub">'+(win?'Win':'Loss')+' against '+lvl+' (their starting five is '+(diff>=0?'+':'')+(+diff).toFixed(1)+' overall against yours). Each player reacts by his competitiveness.</p>'+
    (ks.length?Object.keys(by).sort((a,b)=>b-a).map(d=>'<div><b class="'+(d>0?'gok':'gno')+'">'+(d>0?'+':'')+d+'</b> '+by[d].map(esc).join(', ')+'</div>').join(''):'<div class="sub">Nobody\'s happiness changed.</div>')+'</div>'}
function boxDrawerHTML(){
  const sel=allGames().find(g=>g.n===H.logSel);if(!sel)return '';
  return '<div class="scrim" id="wscrim"></div><aside class="drawer" role="dialog" aria-label="Box score" style="width:min(860px,100%)"><div class="dh"><div><h2>'+esc(sel.lab)+'</h2><div class="sub">'+esc(sel.an||'Team A')+' '+sel.a+' \u2013 '+sel.b+' '+esc(sel.bn||'Team B')+(sel.ot?' ('+sel.ot+'OT)':'')+'</div></div><div class="tools"><button class="btn" id="wclose" type="button">Close</button></div></div>'+
    boxCard(sel.log,{A:sel.a,B:sel.b},{A:sel.an||'Team A',B:sel.bn||'Team B'})+(sel.hap?hapCard(sel.hap,sel.hd,sel.a>sel.b):'')+'</aside>'}
function logBoxHTML(){
  const gs=allGames(),sel=gs.find(g=>g.n===H.logSel);let h='';
  const pre=gs.filter(g=>g.n<30);
  if(pre.length)h+='<div class="hcard"><h2>Tryout games and scrimmages</h2><div class="sub">Click one to open its box score.</div><div class="loglist">'+pre.slice().reverse().map(g=>'<button type="button" class="logrow'+(sel&&sel.n===g.n?' on':'')+'" data-hub="logopen" data-n="'+g.n+'"><b>'+esc(g.lab)+'</b><span>Team A '+g.a+' \u2013 '+g.b+' Team B'+(g.ot?' ('+g.ot+'OT)':'')+'</span></button>').join('')+'</div></div>';
  return h}
const TPOS=['PG','SG','SF','PF','C'];
function tL(t){const hs=hubS(),k='L'+t;if(!hs[k]||hs[k].length!==5)hs[k]=[null,null,null,null,null];
  hs[k]=hs[k].map(id=>id&&hs[t].includes(id)&&walkById(id)?id:null);return hs[k]}
function tryPlace(id,team,slot){   /* team 'A'|'B'|'pool'; slot 0-4 | 'bench' */
  const hs=hubS();id=String(id);tL('A');tL('B');
  let src=null;['A','B'].forEach(t=>{const i=hs['L'+t].indexOf(id);if(i>=0)src={t,i}});
  ['A','B'].forEach(t=>{hs[t]=hs[t].filter(x=>x!==id);hs['L'+t]=hs['L'+t].map(x=>x===id?null:x)});
  if(team!=='pool'){
    if(slot==='bench'){if(hs[team].length>=HUB_MAX_SIDE){toast('A side holds at most '+HUB_MAX_SIDE+' players.');renderHub();return}hs[team].push(id)}
    else{const occ=hs['L'+team][slot];
      if(!occ&&hs[team].length>=HUB_MAX_SIDE){toast('A side holds at most '+HUB_MAX_SIDE+' players.');renderHub();return}
      if(occ){if(src){hs['L'+src.t][src.i]=occ;if(src.t!==team){hs[src.t].push(occ);hs[team]=hs[team].filter(x=>x!==occ)}}
        else if(hs[team].length>HUB_MAX_SIDE)hs[team]=hs[team].filter(x=>x!==occ)}
      hs['L'+team][slot]=id;if(!hs[team].includes(id))hs[team].push(id);
      if(occ&&src&&!hs[src.t].includes(occ))hs[src.t].push(occ)}}
  saveState();renderHub()}
const RATE_H='<th class="num">Ovr</th><th class="num">Off</th><th class="num">Def</th><th class="num">Phy</th>';
function rateCells(r){return ['overall','off_overall','def_overall','physical_overall'].map(k=>'<td class="num">'+(+r[k]).toFixed(0)+'</td>').join('')}
function rateTxt(r){return 'Ovr '+(+r.overall).toFixed(0)+' \u00b7 Off '+(+r.off_overall).toFixed(0)+' \u00b7 Def '+(+r.def_overall).toFixed(0)+' \u00b7 Phy '+(+r.physical_overall).toFixed(0)}
function ridOfId(id){const o=R.find(x=>String(x.prospect_id!=null&&x.prospect_id!==''?x.prospect_id:'R:'+pkey(x))===String(id));return o?o.rid:null}
function tryRow(r,t,slotLabel){const id=String(r.prospect_id);
  return '<td>'+esc(r.posS)+'</td><td><span class="nm"'+(H.mode==='scrim'?' data-camprid="'+esc(r.rid)+'" style="cursor:pointer"':' data-wrep="'+esc(r.prospect_id)+'"')+'>'+esc(nm(r))+((H.mode!=='scrim'&&(hubS().scouted||{})[String(r.prospect_id)])?' <span class="scd">\u2605</span>':'')+'</span></td><td>'+esc(r.height)+', '+esc(r.weight)+'</td>'+(H.mode==='scrim'?rateCells(r):'<td>'+esc(r.city)+', '+esc(r.state)+'</td>')+''}
function tryTeam(t){
  const hs=hubS(),L=tL(t),bench=hs[t].filter(id=>!L.includes(id)).map(walkById).filter(Boolean);
  const row=(r,cls,lab,slot)=>'<tr class="tp '+cls+'" data-tteam="'+t+'" data-tslot="'+slot+'"'+(r?' draggable="true" data-tid="'+esc(r.prospect_id)+'"':'')+'><td class="sl'+(lab==='Bench'?' bn':'')+'">'+lab+'</td>'+(r?tryRow(r)+'<td><button class="btn xs" data-tryout="out" data-id="'+esc(r.prospect_id)+'" type="button" title="Back to the pool">&times;</button></td>':'<td colspan="'+(H.mode==='scrim'?7:4)+'" class="emp">Drag a player here</td><td></td>')+'</tr>';
  return '<div class="hcard tpanel t'+t+'"><h2>Team '+t+'</h2><div class="hscroll"><table class="htbl depth"><thead><tr><th>Slot</th><th>Pos</th><th>Name</th><th>Size</th>'+(H.mode==='scrim'?RATE_H:'<th>Hometown</th>')+'<th></th></tr></thead><tbody>'+
    TPOS.map((p,i)=>row(L[i]?walkById(L[i]):null,L[i]?'':'vacant',p,i)).join('')+
    bench.map((r,j)=>row(r,'bench'+(j===0?' split':''),'Bench','bench')).join('')+
    '<tr class="tp bench endrow'+(bench.length?'':' split')+'" data-tteam="'+t+'" data-tslot="bench"><td class="sl bn">'+(bench.length?'':'Bench')+'</td><td colspan="'+(H.mode==='scrim'?8:5)+'" class="emp">Drop here to add to the bench ('+hs[t].length+' of '+HUB_MAX_SIDE+' on this team)</td></tr>'+
    '</tbody></table></div></div>'}
const PORD={PG:0,SG:1,SF:2,PF:3,C:4};
function poolSorted(pool){const ps=H.psort;if(!ps)return pool;const d=ps.d,hh=r=>+r.h||parseHeight(r.height)||0;
  const key={pos:r=>(PORD[(r.posS||'').split('/')[0]]??9)*1000+hh(r),name:r=>(r.last_name+' '+r.first_name).toLowerCase(),size:r=>hh(r)*1000+(+r.weight||0)}[ps.k];
  return pool.slice().sort((a,b)=>{const x=key(a),y=key(b);return (x<y?-1:x>y?1:0)*d})}
function psh(k,l){const ps=H.psort,on=ps&&ps.k===k;return '<th class="sortable" data-psort="'+k+'">'+l+(on?(ps.d>0?' \u25B2':' \u25BC'):'')+'</th>'}
function hubTeams(){
  const hs=hubS(),rows=walkRows();tL('A');tL('B');
  const used=new Set(hs.A.concat(hs.B)),pool=poolSorted(rows.filter(r=>!used.has(String(r.prospect_id))));
  const ok=hs.LA.every(Boolean)&&hs.LB.every(Boolean);
  let h=hubHead(gameLabel()+' · pick both rosters','<button class="btn" data-hub="home" type="button">Back</button><button class="btn primary" data-hub="tolineup" type="button"'+(ok?'':' disabled')+'>Set lineups</button>');
  if(H.mode==='scrim')h+='<div class="hcard"><h2>Training camp scrimmage</h2><p>Scrimmage '+((hs.sg||0)+1)+' of '+SCRIM_MAX+'. Split your roster into two teams, drag players into the five positions and onto the bench, then set the lineups. A scrimmage is 12 minutes, played four minutes at a time. Use the results to decide who starts on opening day.</p>'+((hs.scrims||[]).length?'<div class="hres">'+hs.scrims.map(g=>'<div><b>Scrimmage '+(g.n-10)+'</b> '+esc(g.a)+' \u2013 '+esc(g.b)+'</div>').join('')+'</div>':'')+'</div>';
  else h+='<div class="hcard"><h2>Walk-on tryouts</h2><p>Game '+(hs.g+1)+' of '+TRYOUT_GAMES+'. Pick both rosters from the walk-on pool ('+rows.length+' players), drag them into the five positions and onto the bench, then set the lineups and run the game four minutes at a time. Your own roster does not play in these games.</p><p class="sub">Fill all five positions on both teams to continue. You only know what you can see: position, size and hometown.</p>'+(hs.games.length?'<div class="hres">'+hs.games.map(g=>'<div><b>Game '+g.n+'</b> '+esc(g.a)+' \u2013 '+esc(g.b)+(g.ot?' ('+g.ot+'OT)':'')+'</div>').join('')+'</div>':'')+'</div>';
  h+='<div class="hgrid2">'+tryTeam('A')+tryTeam('B')+'</div>';
  h+='<div class="hcard tpool" data-tteam="pool" data-tslot="pool"><h2>'+(H.mode==='scrim'?'Your roster':'Available walk-ons')+'</h2><div class="sub">Drag a player into a position or onto a bench. '+pool.length+' left.</div>'+
    '<div class="hscroll"><table class="htbl"><thead><tr>'+psh('pos','Pos')+psh('name','Name')+psh('size','Size')+(H.mode==='scrim'?RATE_H:'<th>Hometown</th>')+'<th>Add to bench</th></tr></thead><tbody>'+
    (pool.length?pool.map(r=>{const id=String(r.prospect_id);return '<tr class="tp" draggable="true" data-tid="'+esc(id)+'" data-tteam="pool" data-tslot="pool">'+tryRow(r)+'<td class="pick"><button class="btn" data-tryout="A" data-id="'+esc(id)+'" type="button">A</button><button class="btn" data-tryout="B" data-id="'+esc(id)+'" type="button">B</button></td></tr>'}).join(''):'<tr><td colspan="'+(H.mode==='scrim'?9:5)+'" class="emp" style="text-align:center">Everyone has been picked.</td></tr>')+
    '</tbody></table></div></div>';
  return h}
function slotInit(t){
  const L=tL(t);return L.map((id,i)=>({id:String(id),pos:TPOS[i]}))}
function hubLineup(){
  const hs=hubS(),brk=H.game&&H.game.started&&!H.game.done;
  const G=H.game;
  let h=hubHead(brk?('Break · '+HubSim.clockText(G.timeLeft)+' left'+(G.ot?' (OT)':'')):(gameLabel()+' · lineups'),
    (brk?'':'<button class="btn" data-hub="teams" type="button">Back</button>')+'<button class="btn primary" data-hub="tip" type="button">'+(brk?'Play next '+(G.timeLeft>240&&!G.ot?4:Math.ceil(G.timeLeft/60))+' minutes':'Tip off')+'</button>');
  if(brk&&!G.ot&&Math.round(G.timeLeft)===1200)h+='<div class="hcard"><b>Halftime.</b> <span class="sub">Everyone on both rosters catches their breath and recovers extra energy.</span></div>';
  if(brk)h+='<div class="hscore"><span class="tA">'+esc(tn('A'))+' <b>'+G.score.A+'</b></span><span class="tB"><b>'+G.score.B+'</b> '+esc(tn('B'))+'</span></div>';
  h+='<div class="hgrid2">'+['A','B'].map(t=>lineupPanel(t)).join('')+'</div>';
  if(brk)h+=boxHTML(G);
  return h}
function lineupPanel(t){
  const hs=hubS(),G=H.game,live=G&&G.started;
  const rows=hs[t].map(walkById).filter(Boolean);
  const lu=H.lu[t],onIds=lu.map(s=>s.id);
  const pl=id=>G&&G[t].find(p=>String(p.id)===String(id));
  const opp=H.mode==='game'&&t==='B',own=H.mode==='scrim'||(H.mode==='game'&&t==='A');
  const line=(r,lab)=>{const id=String(r.prospect_id),p=pl(id),fat=p?p.fatigue:100;
    const sel=H.sel&&H.sel.t===t&&H.sel.id===id;
    const st=r.posS+' · '+r.height+(own?' · '+rateTxt(r):'')+(live?' · '+Math.round((p&&p.sec||0)/60)+' min · '+(p?p.box.points:0)+' pts':'');
    return '<div class="lrow'+(lab?' on':'')+(sel?' sel':'')+'" '+(opp?'':'draggable="true" data-slot="'+t+'" data-id="'+esc(id)+'"')+'><div class="ln"><span class="'+(lab?'pl':'bn')+'">'+(lab||'Bench')+'</span> <b'+(own?' data-camprid="'+esc(r.rid)+'" style="cursor:pointer;text-decoration:underline dotted"':'')+'>'+esc(nm(r))+'</b> <small>'+esc(st)+'</small></div><div class="lf" title="Energy '+Math.round(fat)+'"><i class="'+(fat>=70?'g':fat>=40?'a':'r')+'" style="width:'+fat+'%"></i></div></div>'};
  const on=lu.map(s=>{const r=rows.find(x=>String(x.prospect_id)===s.id);return r?line(r,s.pos):''}).join('');
  const bench=rows.filter(r=>!onIds.includes(String(r.prospect_id))).map(r=>line(r,null)).join('');
  return '<div class="hcard lp lp'+t+'"><h2>'+esc(tn(t))+'</h2><div class="sub">On the floor</div>'+on+'<div class="sub" style="margin-top:8px">Bench</div>'+(bench||'<div class="sub">Nobody on the bench.</div>')+(opp?'':'<div class="sub" style="margin-top:6px">Drag a player onto another, or tap one and then the other, to swap them. The five spots are fixed: PG, SG, SF, PF, C.</div>')+'</div>'}
function luSwap(t,a,b){
  const lu=H.lu[t],sa=lu.find(s=>s.id===a),sb=lu.find(s=>s.id===b);
  if(a===b||(!sa&&!sb))return;
  if(sa&&sb){const x=sa.id;sa.id=sb.id;sb.id=x}else if(sa){sa.id=b}else{sb.id=a}
  H.sel=null;renderHub()}
function hubPlay(){
  const G=H.game;
  let h=hubHead('Segment '+G.seg+' of '+(G.ot?'overtime':Math.round(G.total/240)),'<button class="btn" data-hub="speed" type="button">Speed '+H.speed+'x</button><button class="btn primary" data-hub="skip" type="button">Skip to end of segment</button>');
  h+='<div class="hscore live"><span class="tA">'+esc(tn('A'))+' <b id="sbA">'+H.sbA+'</b></span><span class="clk" id="clk">'+HubSim.clockText(H.clock)+'</span><span class="tB"><b id="sbB">'+H.sbB+'</b> '+esc(tn('B'))+'</span></div>';
  h+=courtHTML();
  h+='<div class="hcard"><div class="sub">Play by play</div><div id="feed" class="feed"></div></div>';
  return h}
/* ---------- full-court live view ---------- */
const CRT={A:'#1d56aa',B:'#c2410c'};
const BASE=[[185,0],[135,-95],[135,95],[90,-52],[55,48]];   /* offence spots by slot, as (distance from the basket, lateral) */
const SHOTSPOT={three:[[146,0],[103,-103],[103,103],[40,-132],[40,132]],'catch-and-shoot':[[146,0],[103,-103],[103,103],[40,-132],[40,132]]};
function atk(team,fx,fy){return team==='A'?[558-fx,160+fy]:[42+fx,160-fy]}
function basket(team){return team==='A'?[558,160]:[42,160]}
function courtPeople(){const o=[];['A','B'].forEach(t=>H.lu[t].forEach((s,i)=>{const r=walkById(s.id);o.push({id:String(s.id),t,i,pos:s.pos,last:r?r.last_name:s.id,name:r?nm(r):s.id,num:(H.mode==='game'&&r)?(t==='A'?jnum(r):r.jnum):''})}));return o}
function jersey(p){return '<g class="pj t'+p.t+'" id="pj-'+esc(p.id)+'" style="transform:translate('+(p.t==='A'?300+(p.i-2)*30:300-(p.i-2)*30)+'px,160px)"><line class="mu" id="mu-'+esc(p.id)+'" x1="0" y1="0" x2="0" y2="0"/>'+(p.num?(()=>{const away=((hubS().sched||{games:[]}).games[H.gi]||{}).site==='A',u=uniform(away,p.t==='B');return '<g>'+jerseyInner(u,p.num,false)+'</g>'})():'<path class="jy" d="'+JPATH+'" fill="'+CRT[p.t]+'"/><text class="jp" y="5" text-anchor="middle">'+p.pos+'</text>')+'<text class="jn" y="25" text-anchor="middle">'+esc(p.last)+'</text></g>'}
function courtHTML(){
  H.off='A';H.cp=courtPeople();
  const L='class="cl"';
  return '<div class="hcard court"><svg id="court" viewBox="0 0 600 320" role="img" aria-label="Full court"><rect x="10" y="10" width="580" height="300" rx="6" class="cf"/><rect x="10" y="10" width="580" height="300" '+L+' fill="none"/><line x1="300" y1="10" x2="300" y2="310" '+L+'/><circle cx="300" cy="160" r="36" '+L+' fill="none"/>'+
    '<rect x="473" y="112" width="117" height="96" '+L+' fill="none"/><circle cx="473" cy="160" r="36" '+L+' fill="none"/><path d="M590 28 L495.6 28 A146 146 0 0 0 495.6 292 L590 292" '+L+' fill="none"/><circle cx="558" cy="160" r="7" '+L+' fill="none"/><line x1="565" y1="148" x2="565" y2="172" '+L+'/>'+
    '<rect x="10" y="112" width="117" height="96" '+L+' fill="none"/><circle cx="127" cy="160" r="36" '+L+' fill="none"/><path d="M10 28 L104.4 28 A146 146 0 0 1 104.4 292 L10 292" '+L+' fill="none"/><circle cx="42" cy="160" r="7" '+L+' fill="none"/><line x1="35" y1="148" x2="35" y2="172" '+L+'/>'+
    H.cp.map(jersey).join('')+'<g id="ball" style="transform:translate(300px,160px)"><circle r="6.5" class="ballc"/><path d="M-6.5 0 H6.5 M0 -6.5 V6.5" class="ballp"/></g></svg>'+
    '<div id="mu-cap" class="mucap">Dashed lines show who is guarding whom. The line turns <b class="gq">green</b> when the shooter gets an open look, <b class="aq">amber</b> when it is contested and <b class="rq">red</b> when the defender smothers him.</div></div>'}
function formation(e){
  const P=H.cp,O=H.off,D=O==='A'?'B':'A',byId={};P.forEach(p=>byId[p.id]=p);
  const offs=P.filter(p=>p.t===O),defs=P.filter(p=>p.t===D),pos={},spot={};
  offs.forEach(p=>{spot[p.id]=BASE[p.i]});
  const actor=byId[String(e.actor)],to=byId[String(e.to)];
  if(actor&&actor.t===O){
    if(e.kind==='bring')spot[actor.id]=[250,actor.i===0?0:BASE[actor.i][1]*0.4];
    if(e.shot==='three'||e.shot==='catch-and-shoot')spot[actor.id]=SHOTSPOT.three[actor.i];
    else if(e.shot==='jumper')spot[actor.id]=[95,(actor.i-2)*30];
    else if(e.shot==='drive')spot[actor.id]=[24,(actor.i-2)*8];
    else if(e.shot==='post')spot[actor.id]=[34,actor.i%2?24:-24];
    if(e.kind==='oreb')spot[actor.id]=[20,(actor.i-2)*10]}
  /* matchups: each defender starts on his own slot's man; the defender the sim picked for this action takes the ball-handler / shooter */
  const guard={};defs.forEach(d=>{guard[d.id]=offs.find(o=>o.i===d.i).id});
  let prim=null,focus=null;
  if((e.kind==='pass')&&to)focus=to.id;else if(actor&&actor.t===O&&e.kind!=='oreb')focus=actor.id;
  const pd=e.def!=null?byId[String(e.def)]:null;
  if(focus&&pd&&pd.t===D){
    if(guard[pd.id]!==focus){const d0=defs.find(d=>guard[d.id]===focus);if(d0)guard[d0.id]=guard[pd.id];guard[pd.id]=focus}
    if(e.kind!=='pass'&&e.kind!=='oreb'&&e.kind!=='dreb')prim={d:pd.id,m:focus}}
  offs.forEach(o=>{pos[o.id]=atk(O,spot[o.id][0],spot[o.id][1])});
  const closeTo={};
  defs.forEach(d=>{const m=guard[d.id],sp=spot[m],tight=prim&&prim.d===d.id;
    const fx=Math.max(14,sp[0]-(tight?20:38)),fy=sp[1]*(tight?0.88:0.76)+(tight?(sp[1]>=0?-9:9)+(sp[1]===0?9:0):0);
    pos[d.id]=atk(O,fx,fy)});
  /* rebounds and steals put the actor under the basket / on the ball */
  if(actor&&e.kind==='dreb'){pos[actor.id]=atk(O,26,(actor.i-2)*8)}
  if(actor&&actor.t===O&&e.kind==='oreb'){pos[actor.id]=atk(O,20,(actor.i-2)*10)}
  if(e.kind==='block'&&pd){const sp=pos[actor.id];pos[pd.id]=[sp[0]+(O==='A'?8:-8),sp[1]-6]}
  /* ball */
  let ball=null;const bk=basket(O);
  if(e.kind==='make'||e.kind==='foul')ball=bk;
  else if(e.kind==='miss')ball=[bk[0]+(O==='A'?-16:16),bk[1]+(Math.random()*16-8)];
  else if(e.kind==='block'&&pd)ball=[pos[pd.id][0]+(O==='A'?-6:6),pos[pd.id][1]-10];
  else if(e.kind==='pass'&&to)ball=pos[to.id];
  else if(e.kind==='turnover'&&pd)ball=pos[pd.id];
  else if(e.kind==='dreb'||e.kind==='oreb')ball=pos[actor.id];
  else if(actor)ball=pos[actor.id];
  return{pos,ball,guard,prim,byId}}
function quality(e){
  if(e.kind==='block')return{k:'rq',t:'Blocked'};
  if(e.cd==null)return null;
  return e.cd>=6?{k:'gq',t:'Open look'}:e.cd<=-6?{k:'rq',t:'Smothered'}:{k:'aq',t:'Contested'}}
function showEvent(e){
  H.sbA=e.a;H.sbB=e.b;H.clock=e.t;
  if(e.kind==='bring')H.off=e.team;
  const a=$('#sbA'),b=$('#sbB'),c=$('#clk');if(a)a.textContent=e.a;if(b)b.textContent=e.b;if(c)c.textContent=HubSim.clockText(e.t);
  const q=quality(e),f=$('#feed');
  if(f){const d=document.createElement('div');d.className='fe t'+e.team+((e.kind==='make'||e.kind==='foul')?' sc':'')+(e.kind==='turnover'||e.kind==='block'?' to':'');
    const dp=H.cp&&e.def!=null?H.cp.find(p=>p.id===String(e.def)):null;
    d.innerHTML='<small>'+HubSim.clockText(e.t)+'</small> '+esc(e.text)+(e.pts?' <b>+'+e.pts+'</b>':'')+(q&&dp&&e.kind!=='block'?' <span class="qt '+q.k+'">'+q.t+' by '+esc(dp.last)+'</span>':'');f.prepend(d);while(f.children.length>60)f.lastChild.remove()}
  if(!H.cp||!$('#court'))return;
  const F=formation(e),dur=Math.max(.18,Math.min(.5,(({pass:380,bring:520}[e.kind]||600)/1000)*.8/H.speed));
  H.cp.forEach(p=>{const g=document.getElementById('pj-'+p.id);if(!g)return;g.style.setProperty('--dur',dur+'s');const xy=F.pos[p.id];g.style.transform='translate('+xy[0]+'px,'+xy[1]+'px)';
    g.classList.toggle('act',String(p.id)===String(e.actor));g.classList.toggle('dfp',!!(F.prim&&F.prim.d===p.id));
    const ln=document.getElementById('mu-'+p.id);if(ln){ln.style.opacity=0;ln.setAttribute('class','mu')}});
  const bl=$('#ball');if(bl&&F.ball){bl.style.setProperty('--dur',dur+'s');bl.style.transform='translate('+F.ball[0]+'px,'+F.ball[1]+'px)'}
  clearTimeout(H.mut);
  H.mut=setTimeout(()=>{if(!$('#court'))return;
    H.cp.forEach(p=>{if(p.t===H.off)return;const m=F.guard[p.id],ln=document.getElementById('mu-'+p.id);if(!ln||!m)return;
      const d=F.pos[p.id],o=F.pos[m];ln.setAttribute('x2',o[0]-d[0]);ln.setAttribute('y2',o[1]-d[1]);
      const hot=F.prim&&F.prim.d===p.id;ln.setAttribute('class','mu'+(hot?' hot '+(q?q.k:''):''));ln.style.opacity=hot?1:.8});
    const cap=$('#mu-cap');
    if(cap&&F.prim){const d=F.byId[F.prim.d],m=F.byId[F.prim.m];cap.innerHTML='<b>'+esc(d.last)+'</b> ('+d.pos+') is guarding <b>'+esc(m.last)+'</b> ('+m.pos+')'+(q?' — <span class="qt '+q.k+'">'+q.t+'</span>':'')}
    else if(cap&&e.kind==='pass'){const m=F.byId[String(e.to)];const d=m&&F.byId[Object.keys(F.guard).find(k=>F.guard[k]===m.id)];if(m&&d)cap.innerHTML='<b>'+esc(d.last)+'</b> ('+d.pos+') picks up <b>'+esc(m.last)+'</b> ('+m.pos+')'}},dur*1000+30)}
function hubPlaySegment(){
  const G=H.game;
  H.evq=HubSim.playSegment();H.feed=[];
  H.screen='play';renderHub();
  if(H.evq.length)H.clock=H.evq[0].t;
  let i=0;
  const delay=e=>({pass:380,bring:520,make:950,miss:750,block:950,turnover:850,oreb:650,dreb:600,foul:950}[e.kind]||500)/H.speed;
  const safe=e=>{try{showEvent(e)}catch(x){console.error(x)}};
  const step=()=>{if(H.screen!=='play')return;if(i>=H.evq.length){segEnd();return}const e=H.evq[i++];safe(e);let d=delay(e);if(!isFinite(d)||d<=0)d=500;H.timer=setTimeout(step,Math.min(d,2000))};
  H.skip=()=>{clearTimeout(H.timer);while(i<H.evq.length)safe(H.evq[i++]);segEnd()};
  step()}
function segEnd(){
  clearTimeout(H.timer);const G=H.game;
  if(G.done){finishGame();return}
  H.screen='lineup';H.sel=null;renderHub();window.scrollTo(0,0)}
function snapTeams(G){const f=p=>({id:String(p.id),name:p.name,pos:p.pos,sec:p.sec,box:Object.assign({},p.box)});return{A:G.A.map(f),B:G.B.map(f)}}
function boxHTML(G){return boxCard(snapTeams(G),G.score)}
function nmLink(p){const r=H.mode==='scrim'||H.mode==='game'||String(p.id).indexOf('R:')===0?ridOfId(p.id):null;return r?'<span data-camprid="'+esc(r)+'" style="cursor:pointer;text-decoration:underline dotted">'+esc(p.name)+'</span>':esc(p.name)}
function boxCard(T,score,names){
  const t=H.boxT||'A';
  const rows=T[t].slice().sort((a,b)=>(b.sec>0)-(a.sec>0)||b.box.points-a.box.points||b.sec-a.sec);
  const tot=k=>rows.reduce((n,p)=>n+(+p.box[k]||0),0);
  const pct=(m,a)=>a?(100*m/a).toFixed(1)+'%':'\u2013';
  const tabs=['A','B'].map(x=>'<button class="btn'+(x===t?' primary':'')+'" data-hub="boxt" data-t="'+x+'" type="button">'+esc(names?names[x]:tn(x))+' · '+score[x]+'</button>').join('');
  return '<div class="hcard boxcard"><div class="boxhead"><h2>Box score</h2><div class="boxtabs">'+tabs+'</div></div><table class="htbl box"><thead><tr><th>Player</th><th class="num">MIN</th><th class="num">PTS</th><th class="num">FG</th><th class="num">3P</th><th class="num">FT</th><th class="num">REB</th><th class="num">AST</th><th class="num">STL</th><th class="num">BLK</th><th class="num">TO</th></tr></thead><tbody>'+
    rows.map(p=>{const b=p.box;if(!(p.sec>0||b.fga>0))return '<tr class="dnp"><td>'+esc(p.pos+' ')+nmLink(p)+'</td><td colspan="10">DNP</td></tr>';return '<tr><td>'+esc(p.pos+' ')+nmLink(p)+'</td><td class="num">'+Math.round(p.sec/60)+'</td><td class="num"><b>'+b.points+'</b></td><td class="num">'+b.fgm+'-'+b.fga+'</td><td class="num">'+b.tpm+'-'+b.tpa+'</td><td class="num">'+b.ftm+'-'+b.fta+'</td><td class="num">'+b.tot_reb+'</td><td class="num">'+b.assists+'</td><td class="num">'+b.steals+'</td><td class="num">'+b.blocks+'</td><td class="num">'+b.turnovers+'</td></tr>'}).join('')+
    '<tr class="tot"><td>Team</td><td class="num"></td><td class="num"><b>'+tot('points')+'</b></td><td class="num">'+pct(tot('fgm'),tot('fga'))+'</td><td class="num">'+pct(tot('tpm'),tot('tpa'))+'</td><td class="num">'+pct(tot('ftm'),tot('fta'))+'</td><td class="num">'+tot('tot_reb')+'</td><td class="num">'+tot('assists')+'</td><td class="num">'+tot('steals')+'</td><td class="num">'+tot('blocks')+'</td><td class="num">'+tot('turnovers')+'</td></tr></tbody></table></div>'}
function scoutCap(n){return [2,2,4][Math.max(0,Math.min(2,n-1))]}
function scoutCard(G){
  const hs=hubS(),n=hs.g,done=(hs.scout&&hs.scout[n])||[],seen=hs.scouted||{};
  const cap=scoutCap(n),left=cap-done.length;
  const row=(p,t)=>{const r=walkById(p.id);if(!r)return '';const was=!!seen[p.id],mine=done.includes(p.id);
    return '<tr><td>Team '+t+'</td><td>'+esc(r.posS)+'</td><td><span class="nm" data-wrep="'+esc(p.id)+'">'+esc(nm(r))+'</span>'+(was?' <span class="scd">Scouted</span>':'')+'</td><td>'+esc(r.height)+', '+esc(r.weight)+'</td><td>'+Math.round(p.sec/60)+' min · '+p.box.points+' pts</td><td>'+(was?(mine?'Scouted just now':'Already scouted'):'<button class="btn'+(left>0?' primary':'')+'" data-hub="scout" data-id="'+esc(p.id)+'" type="button"'+(left>0?'':' disabled')+'>Scout him</button>')+'</td></tr>'};
  const T=snapTeams(G),rows=['A','B'].map(t=>T[t].filter(p=>p.sec>0).map(p=>row(p,t)).join('')).join('');
  return '<div class="hcard"><h2>Scout '+cap+' players</h2><div class="sub">Pick up to '+cap+' players from this game to scout as if you had watched him play a full game live. '+(left>0?'<b>'+left+' left</b> for this game.':'<b>You have used all '+cap+' scouting looks for this game.</b>')+' Click a name to open his report.</div><div class="hscroll"><table class="htbl"><thead><tr><th>Team</th><th>Pos</th><th>Name</th><th>Size</th><th>Game</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div></div>'}
function scoutPlayer(id){
  const hs=hubS(),n=hs.g;hs.scout=hs.scout||{};hs.scouted=hs.scouted||{};const done=hs.scout[n]=hs.scout[n]||[];
  if(done.length>=scoutCap(n)||hs.scouted[id])return;
  const r=walkById(id);if(!r)return;
  hs.snap=hs.snap||{};{const k0=know(id);hs.snap[id]=JSON.stringify({r:k0.r,a:k0.a})}
  applyReveal(r,ACT_BY.live);hs.scouted[id]=1;done.push(id);saveState();renderHub();toast('Scouted '+nm(r)+'. Click his name to read the report.')}
function wrepHTML(id){
  const r=walkById(id);if(!r)return '';const k=know(id),seen=!!(hubS().scouted||{})[id];
  let h='<div class="scrim" id="wscrim"></div><aside class="drawer" role="dialog" aria-label="Walk-on report"><div class="dh"><div><h2>'+esc(nm(r))+'</h2><div class="sub">'+[r.posS,r.height,r.weight+' lb',r.city+', '+r.state].map(esc).join(' · ')+'</div></div><div class="tools"><button class="btn" id="wclose" type="button">Close</button></div></div>';
  const dev=devOn();
  if(dev)h+='<div class="facts" style="grid-template-columns:repeat(4,minmax(0,1fr))">'+[['Overall',r.overall],['Offense',r.off_overall],['Defense',r.def_overall],['Physical',r.physical_overall]].map(f=>'<div class="fact"><b>'+(+f[1]).toFixed(1)+'</b><span>'+f[0]+'</span></div>').join('')+'</div>';
  if(!seen)h+='<p class="sub" style="margin-top:12px">Not scouted yet. After a tryout game you can scout two players who took part, as if you had watched him play a live game.</p>';
  else{h+='<div class="sub" style="margin:8px 0">Scouted from a live game. Ranges show how well you could read each skill.</div>';
    GROUPS.forEach(g=>{const keys=groupKeys(g).filter(a=>ATTR[a]&&k.r[a]);if(keys.length)h+='<h3>'+g+'</h3>'+keys.map(a=>attrRow(r,a,k,dev)).join('')})}
  if(dev){h+='<h3>Real ratings (testing)</h3>';GROUPS.forEach(g=>{const keys=Object.keys(ATTR).filter(a=>ATTR[a][1]===g);h+='<div class="sub" style="margin-top:6px"><b>'+g+'</b></div>'+keys.map(a=>'<div class="attr"><div class="lb">'+esc(ATTR[a][0])+'</div><div class="tx">'+stars(+r[a],+r[a])+'<span class="num-dev">['+esc(String(r[a]))+']</span></div></div>').join('')})}
  return h+'</aside>'}
/* ================= storylines: season tracker, grades, suspension, progression, injuries, redshirts ================= */
const GRADE_ANCH=[[0,[5,10,15,30,40]],[.5,[20,20,20,20,20]],[1,[40,30,15,10,5]]];   /* chance (%) of +2, +1, 0, -1, -2 Academics points, by (Maturity + Coachability) / 60 */
const GRADE_D=[2,1,0,-1,-2],PROG_MIN=120,INJ_GAMES=5,REDSHIRT_GP=4;
function gradeOdds(o){const t=Math.max(0,Math.min(1,((+o.maturity||0)+(+o.coachable||0))/60)),i=t<=.5?0:1,a=GRADE_ANCH[i],b=GRADE_ANCH[i+1],u=(t-a[0])/(b[0]-a[0]);return a[1].map((x,k)=>x+(b[1][k]-x)*u)}
function gradeRoll(o){const p=gradeOdds(o);let u=Math.random()*100;for(let k=0;k<5;k++){u-=p[k];if(u<0)return GRADE_D[k]}return 0}
/* chance of an injury after a game: Durability 0/15/30 = 8%/4%/1% (interpolated), times 1 at 0 stamina, .5 at 50, .1 at 100; 100 stamina and under 4 minutes = never */
function injChance(o,fat,sec){if(fat>=100&&sec<240)return 0;const d=Math.max(0,Math.min(30,+o.durability||0)),base=d<=15?8-4*d/15:4-3*(d-15)/15,f=Math.max(0,Math.min(100,fat)),m=f<=50?1-.5*f/50:.5-.4*(f-50)/50;return base*m/100}
function storyInit(hs){hs.pst=hs.pst||{};hs.susp=hs.susp||{};hs.inj=hs.inj||{};hs.dl=hs.dl||{};hs.notes=hs.notes||[];hs.rs=hs.rs||{};hs.ir=hs.ir||{};return hs}
function resetStory(hs){hs.pst={};hs.susp={};hs.inj={};hs.dl={};hs.notes=[];hs.rs={};hs.ir={};try{applyDl()}catch(e){}}
function applyDl(){const dl=hubS().dl||{};R.forEach(o=>{const want=dl[pkey(o)]||{},had=o._sd||{};let ch=0;
  Object.keys(had).forEach(k=>{if(want[k]!==had[k]){o[k]=(+o[k]||0)-had[k]+(want[k]||0);ch=1}});
  Object.keys(want).forEach(k=>{if(!(k in had)){o[k]=(+o[k]||0)+want[k];ch=1}});
  if(ch){o._sd=Object.assign({},want);devRecalc(o)}});try{if(R.length)RS=rosterStats()}catch(e){}}
function addDl(o,stat,delta){const hs=storyInit(hubS()),k=pkey(o),cur=+o[stat]||0,nv=Math.max(0,Math.min(30,cur+delta)),act=nv-cur;if(!act)return 0;
  const d=hs.dl[k]=hs.dl[k]||{};d[stat]=(d[stat]||0)+act;o[stat]=nv;o._sd=Object.assign({},d);devRecalc(o);try{if(R.length)RS=rosterStats()}catch(e){}return act}
const IR_MIN=15;
/* end-of-season redshirt: fewer than REDSHIRT_GP regular-season games played (tournament games will count once built). Used only when the year rolls over; nobody is marked automatically */
function rsAuto(o){const hs=hubS();if(o.cls!=='Freshman'&&o.cls!=='Sophomore')return false;if(!hs.sched||!hs.sched.games.length||hs.sched.games.some(g=>!g.res))return false;return (((hs.pst||{})[pkey(o)]||{}).gp||0)<REDSHIRT_GP}
function rsOf(o){return !!(((S.hub||{}).rs||{})[pkey(o)])}
function outReason(o){const hs=hubS(),k=pkey(o);if((hs.susp||{})[k]!=null||gpaOf(+o.studious||0)<GPA_FAIL)return 'Suspended';if((hs.ir||{})[k])return 'Injured reserve';if(((hs.inj||{})[k]||0)>0)return 'Injured';return ''}
function onIR(o){return !!((hubS().ir||{})[pkey(o)])}
function eligN(){return R.filter(o=>!outReason(o)).length}
function statusTag(o){const hs=hubS(),k=pkey(o),r=outReason(o);return r==='Injured reserve'?'Injured reserve':r==='Suspended'?'Academically suspended':r==='Injured'?'Injured ('+hs.inj[k]+' game'+(hs.inj[k]===1?'':'s')+' left)':''}
function storyNote(t){const hs=storyInit(hubS());hs.notes.unshift({n:hs.sched?hs.sched.games.filter(g=>g.res).length:0,t:t});if(hs.notes.length>200)hs.notes.length=200}
function evalSuspensions(){const hs=storyInit(hubS());R.forEach(o=>{const k=pkey(o),low=gpaOf(+o.studious||0)<GPA_FAIL;
  if(low&&hs.susp[k]==null){hs.susp[k]=0;storyNote(nm(o)+' is academically suspended (GPA '+gpaOf(+o.studious||0).toFixed(1)+').')}
  else if(!low&&hs.susp[k]!=null){delete hs.susp[k];storyNote(nm(o)+' is academically eligible again (GPA '+gpaOf(+o.studious||0).toFixed(1)+').')}})}
/* injured or suspended players cannot start or play: the best healthy bench player (same position first) takes the spot */
function autoFixLineup(){const hs=hubS();let any=0;benchKeys();
  const why=o=>outReason(o)==='Suspended'?'suspended':outReason(o)==='Injured reserve'?'on injured reserve':'injured';
  for(let i=0;i<10;i++){const k=cleanSlots()[i],o=k&&rowByKey(k);if(!o||!outReason(o))continue;
    hs.slots[i]=null;hs.bench=hs.bench.filter(x=>x!==k);hs.bench.push(k);any=1;
    const pool=benchKeys().map(rowByKey).filter(x=>x&&!outReason(x)).sort((a,b)=>(+b.overall)-(+a.overall));let rep=pool.find(x=>x.posS===o.posS)||pool[0],from=null;
    if(!rep){const sl=cleanSlots();for(let j=9;j>i;j--){const r2=sl[j]&&rowByKey(sl[j]);if(r2&&!outReason(r2)){rep=r2;from=j;break}}}
    if(!rep){storyNote(nm(o)+' is '+why(o)+' and cannot play, and nobody is left to take his spot.');continue}
    const rk=pkey(rep);if(from!=null)hs.slots[from]=null;else hs.bench=hs.bench.filter(x=>x!==rk);hs.slots[i]=rk;
    storyNote(nm(rep)+' takes '+(i<5?'the starting':'a backup')+' '+SLOT_LABELS[i]+' spot while '+nm(o)+' is '+why(o)+'.')}
  return any}
function progAvail(k){const s=((hubS().pst||{})[k])||{sec:0,used:0};return Math.max(0,Math.floor(s.sec/60/PROG_MIN)-(s.used||0))}
function progOptions(o){const out=[];['Offense','Defense','Physical','Mental'].forEach(g=>Object.keys(ATTR).forEach(a=>{if(ATTR[a][1]!==g)return;const cur=+o[a]||0,cap=Math.min(30,Math.max(cur,+o[devPotKey(a)]||0));if(cap>cur)out.push([a,cur,cap])}));return out}
function computeRedshirts(){const hs=storyInit(hubS());if(!hs.sched||hs.sched.games.some(g=>!g.res))return;
  R.forEach(o=>{const k=pkey(o);if(hs.rs[k]!=null)return;if(((hs.pst[k]||{}).gp||0)<REDSHIRT_GP){hs.rs[k]=1;storyNote(nm(o)+' played in fewer than '+REDSHIRT_GP+' regular-season games and earns a redshirt: he keeps his class standing.')}})}
function storyAfterGame(G,gm){
  const hs=storyInit(hubS()),reg=gm.type!=='Exhibition',idk={};scrimRows().forEach(r=>{idk[String(r.prospect_id)]=pkey(r)});
  const played=hs.sched.games.filter(g=>g.res).length,hurt=[];
  Object.keys(hs.inj).forEach(k=>{hs.inj[k]--;if(hs.inj[k]<=0){delete hs.inj[k];const o=rowByKey(k);storyNote((o?nm(o):k)+' is healthy again.')}});
  (G?G.A:[]).forEach(p=>{const k=idk[String(p.id)],o=k&&rowByKey(k);if(!o)return;const st=hs.pst[k]=hs.pst[k]||{gp:0,ga:0,sec:0,used:0,ntf:0};
    const before=progAvail(k);if(p.sec>0){st.ga++;if(reg)st.gp++;st.sec+=p.sec}
    if(hs.rs[k]&&st.gp>=REDSHIRT_GP){delete hs.rs[k];storyNote(nm(o)+' has played '+st.gp+' games and can no longer be redshirted; the marker was removed.')}
    if(progAvail(k)>before)storyNote(nm(o)+' has earned a progression point (every '+PROG_MIN+' minutes played). Choose a stat in Pulse > Notes.');
    if(Math.random()<injChance(o,+p.fatigue,+p.sec)){hs.inj[k]=INJ_GAMES;hurt.push(nm(o));storyNote(nm(o)+' is injured and will miss the next '+INJ_GAMES+' games.')}});
  Object.keys(hs.susp).forEach(k=>{hs.susp[k]++;const o=rowByKey(k);if(o&&hs.susp[k]%3===0&&addDl(o,'studious',1))storyNote(nm(o)+' works his way back: +1 Academics after '+hs.susp[k]+' games suspended.')});
  if(played%6===0){const ch=[];R.forEach(o=>{const d=gradeRoll(o);if(d)ch.push([nm(o),d,addDl(o,'studious',d)])});
    const mv=ch.filter(x=>x[2]);storyNote('Grades are in ('+played+' games played): '+(mv.length?mv.map(x=>x[0]+' '+(x[2]>0?'+':'')+x[2]).join(', '):'no changes')+' (Academics points; 10 points = 1.0 GPA).')}
  evalSuspensions();autoFixLineup()}
function finishGame(){
  const hs=hubS(),G=H.game;
  if(H.mode==='scrim'){hs.sg=(hs.sg||0)+1;hs.scrims=hs.scrims||[];hs.scrims.push({n:10+hs.sg,a:G.score.A,b:G.score.B,ot:0,seed:G.seed,log:snapTeams(G),A:hs.A.map(id=>{const r=walkById(id);return r?nm(r):id}),B:hs.B.map(id=>{const r=walkById(id);return r?nm(r):id})});saveState();H.screen='final';renderHub();window.scrollTo(0,0);return}
  if(H.mode==='game'){const gm=hs.sched.games[H.gi];hs.season=hs.season||[];const ln=30+hs.season.length+1;const win=G.score.A>G.score.B,O2=oppData(H.oppName),sl2=cleanSlots(),mine=sl2.slice(0,5).map(k=>k&&rowByKey(k)).filter(Boolean),avg5=a=>a.reduce((x,o)=>x+(+o.overall||0),0)/Math.max(1,a.length),diff=avg5(O2.start.map(id=>O2.rows.find(r=>r.prospect_id===id)))-avg5(mine);
    hs.gameAdj=hs.gameAdj||{};const hap={};R.forEach(o=>{const k=pkey(o),d=resultFx(win,diff,+o.competitive||0);if(d){hs.gameAdj[k]=(hs.gameAdj[k]||0)+d;hap[k]=d}});H.lastHap={hap,diff,win};
    leagueEnsure(hs.sched);
    gm.res=(G.score.A>G.score.B?'W ':'L ')+G.score.A+'-'+G.score.B+(G.ot?' ('+G.ot+'OT)':'');gm.logn=ln;H.lastLog=ln;if(gm.type==='Conference'){leagueBsu(hs.sched,gm);leagueTo(hs.sched,hs.sched.games.filter(x=>x.type==='Conference').indexOf(gm)+1)}
    try{storyAfterGame(G,gm)}catch(e){console.error(e)}
    hs.season.push({hap:H.lastHap.hap,hd:+H.lastHap.diff.toFixed(1),n:ln,lab:'Game '+(H.gi+1)+' vs '+gm.opp,an:'Big Sioux',bn:gm.opp,a:G.score.A,b:G.score.B,ot:G.ot,seed:G.seed,log:snapTeams(G)});
    saveState();H.screen='final';renderHub();window.scrollTo(0,0);return}
  hs.g++;hs.games.push({n:hs.g,a:G.score.A,b:G.score.B,ot:G.ot,seed:G.seed,log:snapTeams(G),A:hs.A.map(id=>{const r=walkById(id);return r?nm(r):id}),B:hs.B.map(id=>{const r=walkById(id);return r?nm(r):id})});
  saveState();H.screen='final';renderHub();window.scrollTo(0,0)}
function hubFinal(){
  const G=H.game,w=G.score.A>G.score.B?'A':'B';
  const sc=H.mode==='scrim',gm=H.mode==='game';let h=hubHead(gm?'Game '+(H.gi+1)+' final':sc?'Scrimmage '+(hubS().sg)+' final':'Tryout game '+(hubS().g)+' final','<button class="btn primary" data-hub="home" type="button">'+(sc?'Back to training camp':'Back to the hub')+'</button>');
  h+='<div class="hscore"><span class="tA">'+esc(tn('A'))+' <b>'+G.score.A+'</b></span><span class="clk">Final'+(G.ot?' / '+G.ot+'OT':'')+'</span><span class="tB"><b>'+G.score.B+'</b> '+esc(tn('B'))+'</span></div>';
  h+=(gm?hapCard(H.lastHap&&H.lastHap.hap,H.lastHap&&H.lastHap.diff,w==='A'):'')+'<div class="hcard"><b>'+esc(tn(w))+' wins.</b> <span class="sub">Seed '+G.seed+'</span></div>'+boxHTML(G)+(sc||gm?'':scoutCard(G));
  return h}
/* opponent substitutions: the best player aims for about 32 minutes, each other starter for 24 or 28.
   A starter comes out when his energy drops below his "out" number and goes back in once he recovers past his "in" number. */
const OPP_OUT={32:15,28:25,24:35},OPP_OUT_NOW={32:30,28:40,24:50},OPP_IN={32:60,28:65,24:75},OPP_SUB_OUT=45,OPP_BENCH_MIN=60,OPP_SLACK=5,OPP_BLOWOUT=25,OPP_LOOK=1,OPP_HALF=6,OPP_KEEP=30,OPP_IN_EARLY=50,OPP_PLAY_END=5,OPP_REST_END=7,OPP_TOPN=3,OPP_REST_TOP=70,OPP_REST=55,OPP_REST_BACK=90,OPP_IN_LATE=45;   /* segments 1-8: subs are judged on the stamina a player will have at the end of the next 4-minute stretch (OPP_OUT). Segments 9-10 and overtime: starters are never pulled for stamina or minutes, and a resting starter returns once he is above OPP_IN_LATE */
/* result happiness: by his competitiveness, the margin of difficulty (opponent's starting five against yours) and win or loss */
const RES_FX={even:{W:[3,2,1,0],L:[-3,-2,-1,0]},strong:{W:[6,4,2,1],L:[-2,-1,0,0]},weak:{W:[2,1,0,0],L:[-6,-4,-2,0]}};
function resultFx(win,diff,comp){const k=diff>=3?'strong':diff<=-3?'weak':'even',tier=comp>=25?0:comp>=16?1:comp>=6?2:3;return RES_FX[k][win?'W':'L'][tier]}
function makePlan(O){const st=O.start.map(id=>O.rows.find(r=>r.prospect_id===id)),best=st.reduce((m,r)=>(+r.overall)>(+m.overall)?r:m),tg={};
  st.forEach(r=>{tg[r.prospect_id]=r===best?32:(Math.random()<.5?24:28)});return{tg,startOf:O.start.slice()}}
function oppPlanInit(O){H.oppPlan=makePlan(O)}
function autoSubOpp(){const P=H.oppPlan;if(!P)return;autoSubTeam('B',H.lu.B,P,oppData(H.oppName))}
function autoSubTeam(t,lu,P,O){
  const G=H.game,per=G.seg||0;
  /* phases: play = segments 1-6 (stay above 50 early so the second half is fresh), rest = segments 7-8 (starters rest, the best most of all),
     back = segment 9 (most starters on the floor), finish = segment 10 and overtime (the best players are in) */
  const phase=per<=OPP_PLAY_END?'play':per<=OPP_REST_END?'rest':per===OPP_REST_END+1?'back':'finish';
  const rate=q=>phase==='play'||phase==='rest'?OPP_LOOK*(10+(30-(q.raw?q.raw.stamina:15))*20/30):0;
  const pl=id=>G[t].find(x=>String(x.id)===String(id)),PI={PG:0,SG:1,SF:2,PF:3,C:4};
  const posOf=id=>{const r=O.rows.find(x=>x.prospect_id===String(id));return PI[String((r&&r.position)||'SF').split('/')[0]]??2};
  const tops=new Set(P.startOf.map(pl).filter(Boolean).sort((a,b)=>b.overall-a.overall).slice(0,OPP_TOPN).map(x=>String(x.id)));
  const onSet=()=>new Set(lu.map(x=>x.id)),allow=(q,tg)=>tg*(4*per+4)/40+OPP_SLACK;   /* minutes he may have played by the end of the next segment */
  const pickSub=(slot)=>{const on=onSet(),pool=G[t].filter(x=>!on.has(String(x.id))&&P.tg[String(x.id)]==null&&x.fatigue>=OPP_BENCH_MIN);
    pool.sort((a,b)=>(b.overall-2*Math.abs(posOf(b.id)-slot))-(a.overall-2*Math.abs(posOf(a.id)-slot)));return pool[0]||null};
  const blow=Math.abs(G.score.A-G.score.B)>=OPP_BLOWOUT;   /* up or down by 25 or more: rest every starter */
  lu.forEach((s,i)=>{const p=pl(s.id),st=pl(P.startOf[i]);if(!p||!st)return;
    const isStarter=P.tg[s.id]!=null,tg=P.tg[P.startOf[i]],on=onSet();
    const swap=()=>{const c=pickSub(i);if(c)s.id=String(c.id)};
    if(blow){if(isStarter)swap();return}
    if(isStarter){
      if(phase==='play'){if(p.fatigue-rate(p)<(per<OPP_HALF?OPP_KEEP:OPP_OUT[tg])||p.sec/60+4>allow(p,tg))swap()}
      else if(phase==='rest'){if(p.fatigue-rate(p)<(tops.has(String(p.id))?OPP_REST_TOP:OPP_REST))swap()}
      return}
    /* a bench player holds this slot */
    if(phase==='play'){if(!on.has(String(st.id))&&st.fatigue>=(per<OPP_HALF?OPP_IN_EARLY:OPP_IN[tg])&&st.sec/60+4<=allow(st,tg))s.id=String(st.id);else if(p.fatigue-rate(p)<(per<OPP_HALF?OPP_KEEP:OPP_SUB_OUT))swap()}
    else if(phase==='rest'){if(!on.has(String(st.id))&&st.fatigue>=OPP_REST_BACK)s.id=String(st.id);else if(p.fatigue-rate(p)<OPP_SUB_OUT)swap()}
    else if(phase==='back'){if(!on.has(String(st.id))&&st.fatigue>=OPP_IN_LATE)s.id=String(st.id);else if(p.fatigue<OPP_SUB_OUT)swap()}
    else{if(!on.has(String(st.id))&&(tops.has(String(st.id))||st.fatigue>=OPP_IN_LATE))s.id=String(st.id);else if(p.fatigue<OPP_SUB_OUT)swap()}})}
function startTip(){
  const hs=hubS();
  if(!H.game){
    const rowsA=hs.A.map(walkById).filter(Boolean),rowsB=hs.B.map(walkById).filter(Boolean);
    const sc=H.mode==='scrim';H.game=sc?HubSim.newGame(rowsA,rowsB,null,720,true):HubSim.newGame(rowsA,rowsB);H.sbA=0;H.sbB=0;H.clock=sc?720:2400}
  if(H.mode==='game'){const gm0=hs.sched.games[H.gi];H.game.home=gm0.site==='H'?'A':gm0.site==='A'?'B':null}
  if(H.mode==='game'&&H.game.started)autoSubOpp();
  HubSim.setLineups({A:H.lu.A.map(s=>[s.id,s.pos]),B:H.lu.B.map(s=>[s.id,s.pos])});
  hubPlaySegment()}

/* ---------- events ---------- */
document.addEventListener('click',ev=>{
  if(inHub()){const cn=ev.target.closest('[data-camprid]');if(cn){selR=cn.dataset.camprid;renderRosterDetail();return}}
  if(!inHub())return;const t=ev.target.closest('[data-hub],[data-pick],.lrow');if(!t)return;
  const hs=hubS();
  if(t.dataset.pick){const id=t.dataset.id,k=t.dataset.pick,o=k==='A'?'B':'A';hs[o]=hs[o].filter(x=>x!==id);
    if(hs[k].includes(id))hs[k]=hs[k].filter(x=>x!==id);else if(hs[k].length<HUB_MAX_SIDE)hs[k].push(id);else toast('A side holds at most '+HUB_MAX_SIDE+' players.');
    saveState();renderHub();return}
  if(t.classList.contains('lrow')){
    if(ev.target.closest('select')||!t.dataset.slot)return;
    const tm=t.dataset.slot,id=t.dataset.id,lu=H.lu[tm],onSlot=lu.find(s=>s.id===id);
    if(H.sel&&H.sel.t===tm){
      if(H.sel.id===id){H.sel=null;renderHub();return}
      luSwap(tm,H.sel.id,id);return
    }else H.sel={t:tm,id};
    renderHub();return}
  const a=t.dataset.hub;
  if(a==='next'){const need=HUB_MIN_SIDE*2-walkRows().length;if(need>0){fillWalkOns(need)}
    hs.A=hs.A.filter(id=>walkById(id));hs.B=hs.B.filter(id=>walkById(id));H.game=null;H.screen='teams';renderHub();window.scrollTo(0,0)}
  else if(a==='home'){if(H.mode==='game'){H.mode=null;H.game=null;hs.A=[];hs.B=[];hs.LA=null;hs.LB=null;saveState();H.tab='sched';H.sv='sched';H.logSel=H.lastLog||null;H.screen='home'}else if(H.mode==='scrim'){H.mode=null;H.game=null;hs.A=[];hs.B=[];hs.LA=null;hs.LB=null;saveState();H.screen='camp'}else H.screen='home';renderHub();window.scrollTo(0,0)}
  else if(a==='teams'){H.screen='teams';renderHub()}
  else if(a==='tolineup'){H.lu.A=slotInit('A');H.lu.B=slotInit('B');H.sel=null;H.game=null;H.screen='lineup';renderHub();window.scrollTo(0,0)}
  else if(a==='boxt'){H.boxT=t.dataset.t;if(H.wrep==='box'){const o=$('#overlay'),sc=o.querySelector('.drawer')?o.querySelector('.drawer').scrollTop:0;o.innerHTML=boxDrawerHTML();const d=o.querySelector('.drawer');if(d)d.scrollTop=sc}else renderHub()}
  else if(a==='resettry'){
    Object.keys(hs.snap||{}).forEach(id=>{try{const o=JSON.parse(hs.snap[id]),k0=know(id);k0.r=o.r;k0.a=o.a}catch(e){}});
    if(hs.camp){S.signed=(S.signed||[]).filter(g=>{if(g.wo){know(g.id).sg=0;return false}return true});S.walkon=hs.walkBak||S.walkon;setRoster(ROSBASE,false)}
    hs.g=0;hs.games=[];hs.A=[];hs.B=[];hs.LA=null;hs.LB=null;hs.scout={};hs.scouted={};hs.snap={};hs.fin=0;hs.camp=0;hs.pick=[];hs.walkBak=null;hs.sched=null;hs.goals=null;hs.goalsDone=0;hs.goalOpts=null;hs.goalPick=null;hs.plans={};hs.plansDone=0;hs.devRes=null;hs.scrims=[];hs.sg=0;hs.campDone=0;hs.lineupDone=0;hs.lineupLocked=0;hs.lineupAdj=null;hs.season=[];resetStory(hs);hs.gameAdj=null;S.week=14;
    H.game=null;H.tab='roster';H.logSel=null;H.screen='home';saveState();renderHub();toast('Tryouts reset to game 1.')}
  else if(a==='tryend'){
    /* testing: jump to the end of tryouts (walk-ons ready to pick, "Go to training camp" button on that page). Any missing tryout games are played automatically. */
    if(hs.camp){S.signed=(S.signed||[]).filter(g=>{if(g.wo){know(g.id).sg=0;return false}return true});S.walkon=hs.walkBak||S.walkon;setRoster(ROSBASE,false)}
    hs.camp=0;hs.sched=null;hs.pick=[];hs.walkBak=null;hs.goals=null;hs.goalsDone=0;hs.goalOpts=null;hs.goalPick=null;hs.plans={};hs.plansDone=0;hs.devRes=null;hs.scrims=[];hs.sg=0;hs.campDone=0;hs.lineupDone=0;hs.lineupLocked=0;hs.lineupAdj=null;hs.season=[];resetStory(hs);hs.gameAdj=null;S.week=14;
    hs.games=hs.games||[];hs.scout=hs.scout||{};hs.scouted=hs.scouted||{};hs.snap=hs.snap||{};
    while(hs.g<TRYOUT_GAMES){
      const rows=walkRows().slice().sort((x,y)=>hash(String(x.prospect_id)+'tg'+hs.g)-hash(String(y.prospect_id)+'tg'+hs.g)),ids=rows.map(r=>String(r.prospect_id));
      if(ids.length<10)break;
      const side=a=>a.slice().sort((x,y)=>(PORD[posOne(walkById(x))]||0)-(PORD[posOne(walkById(y))]||0));
      hs.A=ids.slice(0,8);hs.B=ids.slice(8,16);hs.LA=side(hs.A.slice(0,5));hs.LB=side(hs.B.slice(0,5));
      H.lu=H.lu||{};H.lu.A=slotInit('A');H.lu.B=slotInit('B');H.game=HubSim.newGame(hs.A.map(walkById),hs.B.map(walkById));
      HubSim.setLineups({A:H.lu.A.map(x=>[x.id,x.pos]),B:H.lu.B.map(x=>[x.id,x.pos])});let n=0;while(!H.game.done&&n++<30)HubSim.playSegment();
      const gs=hs.games.length;finishGame();if(hs.games.length===gs)break}
    hs.fin=1;hs.A=[];hs.B=[];hs.LA=null;hs.LB=null;H.game=null;H.tab='walkons';H.logSel=null;H.screen='home';saveState();renderHub();window.scrollTo(0,0);
    toast('Tryouts are over. Pick your walk-ons, then click Go to training camp.')}
  else if(a==='resettry3'){
    /* back to the start of tryout game 3: games 1 and 2 stay in the Game Log, everything after them is undone */
    if(hs.camp){S.signed=(S.signed||[]).filter(g=>{if(g.wo){know(g.id).sg=0;return false}return true});S.walkon=hs.walkBak||S.walkon;setRoster(ROSBASE,false)}
    (hs.scout&&hs.scout[3]||[]).forEach(id=>{try{const o=JSON.parse(hs.snap[id]),k0=know(id);k0.r=o.r;k0.a=o.a}catch(e){}delete hs.scouted[id];delete hs.snap[id]});
    if(hs.scout)delete hs.scout[3];
    hs.games=(hs.games||[]).filter(g=>g.n<=2);hs.g=Math.min(hs.g,2);
    hs.A=[];hs.B=[];hs.LA=null;hs.LB=null;hs.fin=0;hs.camp=0;hs.pick=[];hs.walkBak=null;hs.sched=null;S.week=14;
    H.game=null;H.tab='roster';H.logSel=null;H.screen='home';saveState();renderHub();toast('Tryouts reset to game '+(hs.g+1)+'.')}
  else if(a==='setgoals'){hs.goalOpts=makeGoalOptions();hs.goalPick={};hs.goalsDone=0;saveState();renderHub()}
  else if(a==='confirmgoals'){const pk=hs.goalPick||{};if(campRoster().every(o=>pk[pkey(o)]!=null)){hs.goals={};campRoster().forEach(o=>{const k=pkey(o);hs.goals[k]=Object.assign({},hs.goalOpts[k][pk[k]])});hs.goalsDone=1;saveState();renderHub();toast('Season goals are set.')}}
  else if(a==='editgoals'){hs.goalsDone=0;saveState();renderHub()}
  else if(a==='confirmplans'){if(campRoster().every(o=>(hs.plans||{})[pkey(o)])){const dr={};campRoster().forEach(o=>{const k=pkey(o),pl=PLAN_BY[hs.plans[k]];if(!pl)return;const d={};pl.stats.forEach(a=>{const g=devRoll(o.coachable),cap=Math.min(30,Math.max(+o[a]||0,+o[devPotKey(a)]||0)),room=cap-(+o[a]||0);if(g&&room>0)d[a]=Math.min(g,room)});dr[k]=d});hs.devRes=dr;hs.plansDone=1;applyDev();saveState();renderHub();toast('Development plans are set. Camp results are in.')}}
  else if(a==='ratings'){const c=$('#devnum');c.checked=!c.checked;c.dispatchEvent(new Event('change'));renderHub();if(H.wrep&&H.wrep!=='team'&&H.wrep!=='box')$('#overlay').innerHTML=wrepHTML(H.wrep)}
  else if(a==='finish'){hs.fin=1;H.tab='roster';H.screen='home';saveState();renderHub();window.scrollTo(0,0);toast('Tryouts are finished. The new Walk-Ons tab is ready.')}
  else if(a==='camp'){confirmCamp()}
  else if(a==='campview'){H.mode=null;H.screen='camp';renderHub();window.scrollTo(0,0)}
  else if(a==='scrimstart'){if((hs.sg||0)<SCRIM_MAX){H.mode='scrim';hs.A=[];hs.B=[];hs.LA=null;hs.LB=null;H.game=null;H.screen='teams';renderHub();window.scrollTo(0,0)}}
  else if(a==='endcamp'){if(hs.plansDone){hs.campDone=1;S.week=17;saveState();H.mode=null;H.tab='roster';H.screen='home';renderHub();window.scrollTo(0,0);toast('Training camp is over. Set your lineup for opening day.')}}
  else if(a==='lineupgo'){H.tab='roster';H.screen='home';renderHub();window.scrollTo(0,0)}
  else if(a==='progapply'){const k=t.dataset.key,o=rowByKey(k),sel=Array.from(document.querySelectorAll('.progsel')).find(x=>x.dataset.key===k);
    if(o&&sel&&progAvail(k)>0){const opt=progOptions(o).find(x=>x[0]===sel.value);if(opt&&addDl(o,opt[0],1)){const st=storyInit(hs).pst[k];st.used=(st.used||0)+1;storyNote(nm(o)+' trains '+ATTR[opt[0]][0]+': '+opt[1]+' to '+(opt[1]+1)+'.');saveState();renderHub();renderRosterDetail()}}}
  else if(a==='forfeit'){const gi=nextGameIdx();if(gi>=0){evalSuspensions();if(eligN()<5){const gm=hs.sched.games[gi];leagueEnsure(hs.sched);gm.res='L Forfeit';gm.forfeit=1;if(gm.type==='Conference'){leagueBsu(hs.sched,gm);leagueTo(hs.sched,hs.sched.games.filter(x=>x.type==='Conference').indexOf(gm)+1)}
    try{storyAfterGame(null,gm)}catch(e){console.error(e)}storyNote('Big Sioux forfeited game '+(gi+1)+' against '+gm.opp+': fewer than 5 eligible players.');saveState();H.screen='home';renderHub();window.scrollTo(0,0);toast('Game '+(gi+1)+' forfeited: a loss.')}}}
  else if(a==='playgame'){const gi=nextGameIdx();if(gi>=0){evalSuspensions();autoFixLineup()}if(gi>=0&&eligN()>=5&&lineupFull()){
    if(!hs.lineupLocked){const fx=lineupFx(),adj={};Object.keys(fx).forEach(k=>adj[k]={h:fx[k].h,t:fx[k].t});hs.lineupAdj=adj;hs.lineupLocked=1}
    const g=hs.sched.games[gi],O=oppData(g.opp),sl=cleanSlots(),idOf=k=>{const r=scrimRows().find(x=>pkey(x)===k);return String(r.prospect_id)};
    H.mode='game';H.oppName=g.opp;H.gi=gi;H.game=null;oppPlanInit(O);
    hs.A=sl.concat(benchKeys()).filter(k=>k&&rowByKey(k)&&!outReason(rowByKey(k))).map(idOf);   /* nobody injured, suspended or on injured reserve may play */hs.B=O.rows.map(r=>r.prospect_id);hs.LA=sl.slice(0,5).map(idOf);hs.LB=O.start.slice();
    H.lu.A=slotInit('A');H.lu.B=slotInit('B');H.sel=null;saveState();startTip();window.scrollTo(0,0)}}
  else if(a==='openday'){H.screen='openday';renderHub();window.scrollTo(0,0)}
  else if(a==='campfix'){if(!hs.camp){hs.fin=1;goCamp()}else{S.week=15;hs.fin=1;hs.sched=hs.sched||buildSchedule();H.screen='camp';saveState();renderHub();toast('Moved to Week 15 and built the schedule.')}}
  else if(a==='statsort'){const k=t.dataset.k,c=H.statSort||{k:'ppg',d:-1};H.statSort=c.k===k?{k,d:-c.d}:{k,d:(k==='name'||k==='pos')?1:-1};renderHub()}
  else if(a==='sview'){H.sv=t.dataset.v;renderHub()}
  else if(a==='logopen'){H.logSel=+t.dataset.n;renderHub();H.wrep='box';$('#overlay').innerHTML=boxDrawerHTML()}
  else if(a==='scout'){scoutPlayer(t.dataset.id)}
  else if(a==='tip'){startTip()}
  else if(a==='speed'){H.speed=H.speed===1?2:H.speed===2?4:1;t.textContent='Speed '+H.speed+'x'}
  else if(a==='skip'){if(H.skip)H.skip()}
  else if(a==='save'){saveProgress()}
  else if(a==='desk'){showDesk()}
});
document.addEventListener('click',ev=>{
  if(!inHub()||H.screen!=='teams')return;const th=ev.target.closest('[data-psort]');if(th){const k=th.dataset.psort;H.psort=H.psort&&H.psort.k===k?{k,d:-H.psort.d}:{k,d:1};renderHub();return}const b=ev.target.closest('[data-tryout]');if(!b)return;
  const k=b.dataset.tryout;tryPlace(b.dataset.id,k==='out'?'pool':k,k==='out'?'pool':'bench')});
document.addEventListener('dragstart',ev=>{const tr=ev.target.closest&&ev.target.closest('tr.tp');if(!tr||!tr.dataset.tid||!inHub())return;ev.dataTransfer.setData('text/plain',tr.dataset.tid);ev.dataTransfer.effectAllowed='move';H.tdrag=tr.dataset.tid});
document.addEventListener('dragover',ev=>{const z=ev.target.closest&&ev.target.closest('tr.tp,.tpool');if(!z||!inHub()||!H.tdrag)return;ev.preventDefault();document.querySelectorAll('.tp.over,.tpool.over').forEach(x=>x.classList.remove('over'));z.classList.add('over')});
document.addEventListener('dragend',()=>{H.tdrag=null;document.querySelectorAll('.tp.over,.tpool.over').forEach(x=>x.classList.remove('over'))});
document.addEventListener('drop',ev=>{const z=ev.target.closest&&ev.target.closest('tr.tp,.tpool');if(!z||!inHub()||!H.tdrag)return;ev.preventDefault();const id=H.tdrag;H.tdrag=null;
  const tm=z.dataset.tteam,sl=z.dataset.tslot;tryPlace(id,tm==='pool'?'pool':tm,sl==='bench'?'bench':sl==='pool'?'pool':+sl)});
document.addEventListener('dragstart',ev=>{const r=ev.target.closest&&ev.target.closest('.lrow');if(!r||!inHub())return;ev.dataTransfer.setData('text/plain',r.dataset.id);ev.dataTransfer.effectAllowed='move';H.ldrag={t:r.dataset.slot,id:r.dataset.id}});
document.addEventListener('dragover',ev=>{const r=ev.target.closest&&ev.target.closest('.lrow');if(!r||!inHub()||!H.ldrag||H.ldrag.t!==r.dataset.slot)return;ev.preventDefault();document.querySelectorAll('.lrow.over').forEach(x=>x.classList.remove('over'));r.classList.add('over')});
document.addEventListener('dragend',()=>{H.ldrag=null;document.querySelectorAll('.lrow.over').forEach(x=>x.classList.remove('over'))});
document.addEventListener('drop',ev=>{const r=ev.target.closest&&ev.target.closest('.lrow');if(!r||!inHub()||!H.ldrag||H.ldrag.t!==r.dataset.slot)return;ev.preventDefault();const d=H.ldrag;H.ldrag=null;luSwap(d.t,d.id,r.dataset.id)});
/* a short pool is topped up with brand-new players built by the 0-star rules */
function fillWalkOns(n,quiet){
  const base=P.find(p=>p.star_rating===0&&!p._ret)||P[0],have=(S.walkon||[]).length,out=[];
  for(let i=0;i<n;i++){const t=P.filter(p=>p.star_rating===0&&!p._ret)[Math.floor(hash('wo'+have+i)*1000)%Math.max(1,P.filter(p=>p.star_rating===0&&!p._ret).length)]||base;
    const g=makeMate(t,800+have+i,{city:t.city});g.gen=0;g.walkgen=1;derive(g);const q={};Object.keys(g).forEach(k=>{if(typeof g[k]!=='function')q[k]=g[k]});out.push({id:q.prospect_id,bsu:0,p:q})}
  S.walkon=(S.walkon||[]).concat(out);saveState();if(!quiet)toast(n+' new walk-on'+(n>1?'s were':' was')+' generated to fill the tryout pool.')}

document.addEventListener('click',ev=>{
  if(!inHub()||H.screen!=='home')return;
  const rc=ev.target.closest('td.relc');if(rc){const w=document.getElementById('relwhy'),pr=rc.dataset.rel.split('|'),v=+rc.dataset.v;document.querySelectorAll('td.relc.sel').forEach(x=>x.classList.remove('sel'));rc.classList.add('sel');
    if(w)w.innerHTML='<b>'+esc(pr[0])+'</b> toward <b>'+esc(pr[1])+'</b>: <b>'+v+' ('+pairLabel(v)+')</b><br>Starts at 50. '+esc(rc.dataset.why)+'.';return}
  const pt=ev.target.closest('[data-pulse]');if(pt){H.pulse=pt.dataset.pulse;renderHub();return}
  const tab=ev.target.closest('[data-hubtab]');if(tab){H.tab=tab.dataset.hubtab;H.dsel=null;renderHub();return}
  const tr=ev.target.closest('tr.dr');if(tr&&tr.dataset.rid){selR=tr.dataset.rid;renderRosterDetail()}
});
document.addEventListener('dragstart',ev=>{const tr=ev.target.closest&&ev.target.closest('tr.dr');if(!tr||!tr.dataset.key||!inHub())return;ev.dataTransfer.setData('text/plain',tr.dataset.key);ev.dataTransfer.effectAllowed='move';H.drag=tr.dataset.key});
document.addEventListener('dragover',ev=>{const tr=ev.target.closest&&ev.target.closest('tr.dr');if(!tr||!inHub()||!H.drag)return;ev.preventDefault();document.querySelectorAll('tr.dr.over').forEach(x=>x.classList.remove('over'));tr.classList.add('over')});
document.addEventListener('dragend',()=>{H.drag=null;document.querySelectorAll('tr.dr.over').forEach(x=>x.classList.remove('over'))});
document.addEventListener('drop',ev=>{const tr=ev.target.closest&&ev.target.closest('tr.dr');if(!tr||!inHub()||!H.drag)return;ev.preventDefault();const k=H.drag;H.drag=null;movePlayer(k,tr.dataset.slot==='bench'?'bench':+tr.dataset.slot,tr.dataset.slot==='bench'?tr.dataset.key:undefined)});

function hubSlotPicker(o){
  const sl=cleanSlots(),k=pkey(o),cur=sl.indexOf(k);
  const opts=['<option value="bench"'+(cur<0?' selected':'')+'>Bench</option>'].concat(SLOT_LABELS.map((lb,i)=>'<option value="'+i+'"'+(cur===i?' selected':'')+'>'+(i<5?'Starter ':'Backup ')+lb+(sl[i]&&sl[i]!==k?' (now '+esc(sl[i])+')':'')+'</option>'));
  return irCards(o)+'<div class="hcard" style="margin:10px 0"><label>Lineup spot <select id="hubslotpick" data-key="'+esc(k)+'">'+opts.join('')+'</select></label></div>'}
function irCards(o){
  const hs=storyInit(hubS()),k=pkey(o);let c='<div class="hcard" style="margin:10px 0">';
  const gp=((hs.pst||{})[k]||{}).gp||0,can=gp<REDSHIRT_GP;
  c+='<div class="tools" style="align-items:center"><button type="button" class="btn'+(hs.rs[k]?' primary':'')+'" data-ir="rs" data-key="'+esc(k)+'"'+(!can&&!hs.rs[k]?' disabled':'')+'>'+(hs.rs[k]?'Redshirt: on':'Mark as redshirt')+'</button><span class="sub">'+(can?'Games played this season: '+gp+' of '+REDSHIRT_GP+' allowed (exhibitions, tryouts and scrimmages do not count). ':'He has played '+gp+' games and can no longer be redshirted. ')+'Only a marker (red on the roster). It changes nothing in the game; you keep track.</span></div>';
  if(hs.ir[k])c+='<div class="tools" style="align-items:center;margin-top:8px"><b>On injured reserve</b><button type="button" class="btn" data-ir="activate" data-key="'+esc(k)+'"'+(rosterCount()>=ROSTER_MAX?' disabled':'')+'>Return to roster</button><span class="sub">'+(rosterCount()>=ROSTER_MAX?'The active roster is full ('+rosterCount()+' of '+ROSTER_MAX+').':'He needs an active roster spot to return.')+'</span></div>';
  else if((hs.inj[k]||0)<=IR_MIN&&(hs.inj[k]||0)>0)c+='<div class="sub" style="margin-top:8px">Injured reserve is only for players out more than '+IR_MIN+' games ('+hs.inj[k]+' left).</div>';
  else if((hs.inj[k]||0)>IR_MIN&&hs.campDone){
    if(H.irPick===k){const pool=irPool();c+='<div style="margin-top:8px"><b>Pick one walk-on to replace '+esc(nm(o))+'</b><table class="htbl fixt"><tbody>'+pool.map(g=>{const p=g.p;return '<tr><td>'+esc(String(p.position||'').split('/')[0])+'</td><td>'+esc(p.first_name+' '+p.last_name)+'</td><td>'+esc(p.height||'')+'</td><td class="num">'+(+p.overall||0).toFixed(1)+'</td><td><button type="button" class="btn primary" data-ir="place" data-key="'+esc(k)+'" data-wo="'+esc(g.id)+'">Add</button></td></tr>'}).join('')+'</tbody></table><div class="tools" style="margin-top:6px"><button type="button" class="btn" data-ir="place" data-key="'+esc(k)+'" data-wo="">Place on IR without a replacement</button><button type="button" class="btn" data-ir="cancel">Cancel</button></div></div>'}
    else c+='<div class="tools" style="align-items:center;margin-top:8px"><button type="button" class="btn" data-ir="ask" data-key="'+esc(k)+'">Place on injured reserve</button><span class="sub">He leaves the active roster, and you may add one walk-on.</span></div>'}
  return c+'</div>'}
function irPool(){if(!(S.walkon||[]).length){const taken=new Set((S.signed||[]).map(g=>String(g.id)));S.walkon=(hubS().walkBak||[]).filter(w=>!taken.has(String(w.id)))}
  if(S.walkon.length<4)fillWalkOns(4-S.walkon.length,true);return S.walkon.slice(0,6)}
document.addEventListener('click',ev=>{
  const t=ev.target.closest&&ev.target.closest('[data-ir]');if(!t||!inHub())return;const hs=storyInit(hubS()),k=t.dataset.key,o=k&&rowByKey(k),a=t.dataset.ir;
  if(a==='rs'&&o){if(hs.rs[k])delete hs.rs[k];else if((((hs.pst||{})[k]||{}).gp||0)<REDSHIRT_GP)hs.rs[k]=1}
  else if(a==='ask'){H.irPick=k}
  else if(a==='cancel'){H.irPick=null}
  else if(a==='activate'&&o&&rosterCount()<ROSTER_MAX){delete hs.ir[k];storyNote(nm(o)+' returns from injured reserve.')}
  else if(a==='place'&&o&&(hs.inj[k]||0)>IR_MIN&&!hs.ir[k]){
    hs.ir[k]=1;H.irPick=null;storyNote(nm(o)+' is placed on injured reserve.');
    const id=t.dataset.wo,g=id&&(S.walkon||[]).find(w=>String(w.id)===String(id));
    if(g&&rosterCount()<ROSTER_MAX){const q=Object.assign({},g.p);q.turned=[];if(q.happiness==null)q.happiness=50;if(q.trust==null)q.trust=50;
      if(!S.signed)S.signed=[];S.signed.push({id:g.id,sch:0,wk:S.week,wo:1,p:q});know(g.id).sg=1;S.walkon=S.walkon.filter(w=>w!==g);setRoster(ROSBASE,false);applyDl();
      storyNote(q.first_name+' '+q.last_name+' joins the roster as a walk-on.')}
    autoFixLineup()}
  else return;
  saveState();renderHub();renderRosterDetail();if(typeof renderRoster==='function'&&typeof view!=='undefined'&&view==='roster')renderRoster()});
document.addEventListener('change',ev=>{
  const jn=ev.target.closest&&ev.target.closest('.jnumsel');
  if(jn&&inHub()){const o=R.find(x=>x.rid===jn.dataset.rid);if(o&&!setJnum(o,jn.value))toast('That number is taken.');renderHub();renderRosterDetail();return}
  const gs=ev.target.closest&&ev.target.closest('.goalsel');
  if(gs&&inHub()){const hs=hubS();hs.goalPick=hs.goalPick||{};const k=gs.dataset.key;if(gs.value!==''){hs.goalPick[k]=+gs.value;const op=((hs.goalOpts||{})[k]||[])[+gs.value];if(op){hs.goals=hs.goals||{};hs.goals[k]=Object.assign({},op)}}saveState();
    const tr=gs.closest('tr'),c=tr&&tr.querySelector('.goalrew'),o=((hs.goalOpts||{})[k]||[])[hs.goalPick[k]];if(c)c.innerHTML=o?goalRewText(o):'';return}
  const ps=ev.target.closest&&ev.target.closest('.plansel');
  if(ps&&inHub()){const hs=hubS();hs.plans=hs.plans||{};if(ps.value)hs.plans[ps.dataset.key]=ps.value;else delete hs.plans[ps.dataset.key];saveState();const b=document.querySelector('[data-hub=confirmplans]');if(b)b.disabled=!campRoster().every(o=>hs.plans[pkey(o)]);return}
  const s=ev.target.closest&&ev.target.closest('#hubslotpick');if(!s||!inHub())return;
  movePlayer(s.dataset.key,s.value==='bench'?'bench':+s.value);renderRosterDetail()});

document.addEventListener('keydown',e=>{
  if(!inHub()||H.screen!=='home'||!selR||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|SELECT|TEXTAREA)$/.test((e.target&&e.target.tagName)||''))return;
  const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;
  e.preventDefault();const L=hubOrder(),i=L.findIndex(o=>o.rid===selR);if(i<0)return;
  const n=L[Math.max(0,Math.min(L.length-1,i+d))];selR=n.rid;renderRosterDetail();
  document.querySelectorAll('tr.dr').forEach(r=>r.classList.toggle('dsel',r.dataset.rid===selR));
  const dr=document.querySelector('.drawer');if(dr)dr.scrollTop=0});

document.addEventListener('click',ev=>{
  if(!inHub())return;
  const tm=ev.target.closest('[data-team]');if(tm&&tm.dataset.team){$('#overlay').innerHTML=teamHTML(tm.dataset.team);H.wrep='team';return}
  const w=ev.target.closest('[data-wrep]');
  if(w){H.wrep=w.dataset.wrep;$('#overlay').innerHTML=wrepHTML(H.wrep);return}
  if(ev.target.closest('#wclose,#wscrim')){H.wrep=null;$('#overlay').innerHTML=''}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&inHub()&&H.wrep){H.wrep=null;$('#overlay').innerHTML=''}});

document.addEventListener('click',ev=>{
  if(!inHub())return;
  if(ev.target.closest('#wk-camp')){goCamp();return}
  const c=ev.target.closest('[data-wopick]');if(!c)return;
  const hs=hubS(),id=c.dataset.wopick,pick=hs.pick||(hs.pick=[]);
  if(c.checked){if(!pick.includes(id)&&pick.length<Math.max(0,ROSTER_MAX-rosterCount()))pick.push(id)}else hs.pick=pick.filter(x=>x!==id);
  saveState();renderHub()});

/* ---------- training camp: season goals and development plans ---------- */
const GOAL_REW={1:{h:15,t:15,mh:-10,mt:-10},2:{h:10,t:10,mh:-5,mt:-5},3:{h:5,t:5,mh:0,mt:0}};   /* tier 1 = hardest */
const GOAL_STATS=[['points','off_overall'],['assists','passing'],['rebounds','rebounding'],['steals','instincts'],['blocks','interior_defense']];
const PLANS=[
 {id:'perimeter',name:'Perimeter Player',stats:['finesse_finishing','ball_handling','passing','perimeter_defense','defensive_reaction']},
 {id:'wing',name:'Wing Player',stats:['movement_shooting','deep_shooting','defensive_awareness','instincts','defensive_positioning']},
 {id:'post',name:'Post Player',stats:['set_shooting','power_finishing','interior_defense','disciplined','rebounding']},
 {id:'conditioning',name:'Conditioning',stats:['strength','athleticism','durability','stamina','competitive']},
 {id:'academics',name:'Academics',stats:['studious','resilient','maturity','cohesion','vocal']}];
const PLAN_BY=Object.fromEntries(PLANS.map(x=>[x.id,x]));
/* chance of gaining at least +1, +2, +3 on each plan skill, by Coachability (0 / 15 / 30), interpolated in between */
const DEV_ODDS=[[0,[.20,.10,0]],[15,[.40,.25,.10]],[30,[.60,.40,.20]]];
function devOdds(c){c=Math.max(0,Math.min(30,+c||0));const i=c<=15?0:1,a=DEV_ODDS[i],b=DEV_ODDS[i+1],t=(c-a[0])/(b[0]-a[0]);return a[1].map((x,k)=>x+(b[1][k]-x)*t)}
function devRoll(c){const o=devOdds(c),u=Math.random();return u<o[2]?3:u<o[1]?2:u<o[0]?1:0}
const DEV_OFF=['finesse_finishing','power_finishing','set_shooting','movement_shooting','deep_shooting','ball_handling','passing'],DEV_DEF=['interior_defense','defensive_positioning','defensive_reaction','perimeter_defense','defensive_awareness','instincts','cohesion'],DEV_PHY=['rebounding','athleticism','strength','stamina'];
/* each skill is capped by the ceiling of its own category (like the rest of the game's progression) */
function devPotKey(a){return DEV_OFF.includes(a)?'off_potential':DEV_DEF.includes(a)?'def_potential':(DEV_PHY.includes(a)||a==='durability')?'physical_potential':'mental_potential'}
function devRecalc(o){const av=l=>l.reduce((s,k)=>s+(+o[k]||0),0)/l.length;o.overall=Math.round(av(DEV_OFF.concat(DEV_DEF,DEV_PHY))*100)/100;o.off_overall=Math.round(av(DEV_OFF)*100)/100;o.def_overall=Math.round(av(DEV_DEF)*100)/100;o.physical_overall=Math.round(av(DEV_PHY)*100)/100}
/* training-camp gains live in hs.devRes and are applied to the roster players (and can be reverted if camp is reset) */
function applyDev(){const res=(hubS().devRes)||{};R.forEach(o=>{const want=res[pkey(o)]||{},had=o._dv||{};let ch=0;
  Object.keys(had).forEach(k=>{if(!(k in want)||want[k]!==had[k]){o[k]=(+o[k]||0)-had[k];ch=1}});
  Object.keys(want).forEach(k=>{if(had[k]!==want[k]){o[k]=Math.min(30,(+o[k]||0)+want[k]-(had[k]||0));ch=1}});
  if(ch||(Object.keys(want).length!==Object.keys(had).length)){o._dv=Object.assign({},want);devRecalc(o)}});if(R.length)RS=rosterStats()}
function planLabel(a){return PLAN_BY[a]?PLAN_BY[a].name:a==='clutch'?'Clutch':ATTR[a][0]}
function campRoster(){return R.slice()}
function goalTier(amb){return amb>=21?1:amb>=11?2:3}   /* ambition sets how hard the goal is: 21-30 hardest, 11-20 middle, 0-10 easiest */
const SHOOT_KEYS=['finesse_finishing','power_finishing','set_shooting','movement_shooting','deep_shooting'];
/* the number behind each stat goal: points follow his best shooting skill */
function goalMetric(o,stat){return stat==='points'?Math.max(...SHOOT_KEYS.map(k=>+o[k]||0)):(+o[GOAL_STATS.find(x=>x[0]===stat)[1]]||0)}
function makeGoalOptions(){
  const rs=campRoster(),n=rs.length,ov=o=>+o.overall||0,out={};
  const byOv=rs.slice().sort((a,b)=>ov(b)-ov(a)),top5=byOv.slice(0,5),top5avg=top5.reduce((s,o)=>s+ov(o),0)/top5.length;
  const mean={};GOAL_STATS.forEach(g=>mean[g[0]]=rs.reduce((s,o)=>s+goalMetric(o,g[0]),0)/n);
  const ranked=o=>GOAL_STATS.map(g=>[g[0],goalMetric(o,g[0])-mean[g[0]]]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  const taken={};                                                                                     /* stats already claimed as "lead the team" */
  const statOpts=o=>{const order=ranked(o);let st=order.find(x=>!taken[x]),ranks=[1,2,3];if(!st){st=order[0];ranks=[2,3,4]}else taken[st]=1;
    return ranks.map((r,i)=>({tier:i+1,kind:'stat',stat:st,rank:r,text:r===1?'Lead the team in '+st:'Finish top '+r+' on the team in '+st}))};
  byOv.forEach((o,idx)=>{
    const amb=+o.ambitious||0,comp=+o.competitive||0,team=+o.cohesion||0;let opts;
    if(idx===0)opts=statOpts(o);
    else if(ov(o)<=top5avg-5)opts=[18,15,12].map((m,i)=>({tier:i+1,kind:'minutes',n:m,text:'Average '+m+' minutes a game'}));
    else{const c=[['stat',ov(o)],['wins',comp],['rank',team]].reduce((m,x)=>x[1]>m[1]?x:m);
      if(c[0]==='stat')opts=statOpts(o);
      else if(c[0]==='wins')opts=[20,15,10].map((w,i)=>({tier:i+1,kind:'wins',n:w,text:'Win '+w+' games (all games count)'}));
      else opts=[['top4','Finish in the top 4 of the conference'],['playoff','Make the conference playoffs'],['notlast','Avoid last place in the conference']].map((x,i)=>({tier:i+1,kind:'rank',place:x[0],text:x[1]}))}
    const pt=goalTier(amb);opts.forEach(g=>{g.rating=amb;g.rew=GOAL_REW[g.tier];g.pref=g.tier===pt});out[pkey(o)]=opts});
  return out}
function goalRewText(g){const r=g.rew;return '<span class="gok">+'+r.h+' happiness, +'+r.t+' trust if met</span> · '+(r.mh?'<span class="gno">'+r.mh+' / '+r.mt+' if not</span>':'no penalty if not')}
/* goals start on each player's own preference (set by his Ambition); the user can change any of them */
function ensureGoals(){const hs=hubS();if(!hs.camp)return;const rs=campRoster();
  if(!hs.goalOpts||rs.some(o=>!hs.goalOpts[pkey(o)]))hs.goalOpts=makeGoalOptions();
  hs.goalPick=hs.goalPick||{};hs.goals=hs.goals||{};
  rs.forEach(o=>{const k=pkey(o),op=hs.goalOpts[k];if(!op)return;
    if(hs.goalPick[k]==null){const i=op.findIndex(g=>g.pref);hs.goalPick[k]=i>=0?i:0}
    hs.goals[k]=Object.assign({},op[hs.goalPick[k]])});
  hs.goalsDone=1}
function planInfo(o,pl){let sum=0,room=0;pl.stats.forEach(a=>{const v=+o[a]||0,cap=Math.min(30,Math.max(v,+o[devPotKey(a)]||0));sum+=v;room+=cap-v});return{avg:sum/pl.stats.length,room:room}}
function hubCamp(){
  const hs=hubS(),rs=campRoster().slice().sort((a,b)=>(+b.overall||0)-(+a.overall||0)),nm=o=>pkey(o),sg=hs.sg||0;ensureGoals();
  const done=hs.campDone;
  const step=(n,t,d,ok)=>'<div class="cstep'+(ok?' ok':'')+'"><span class="cnum">'+(ok?'✓':n)+'</span><div><b>'+t+'</b><div class="sub">'+d+'</div></div></div>';
  let h=hubHead('Training camp',(done?'':'<button class="btn" data-hub="home" type="button">Back to the hub</button>')+(done?'<button class="btn primary" data-hub="home" type="button">Back to the hub</button>':'<button class="btn primary" data-hub="endcamp" type="button"'+(hs.plansDone?'':' disabled')+'>End training camp</button>'));
  h+='<div class="hcard"><h2>What to do in camp</h2><div class="csteps">'+step(1,'Season goals','Already set to each player\'s preference. Change any you like.',1)+step(2,'Development plans','Choose a plan for every player, then confirm. Gains are rolled once and cannot be changed.',!!hs.plansDone)+step(3,'Scrimmages (optional)','Up to '+SCRIM_MAX+' twelve-minute games to help decide your opening-day lineup. Played: '+sg+' of '+SCRIM_MAX+'.',sg>0)+step(4,'End training camp','When your plans are confirmed. The next game is opening day.',!!done)+'</div></div>';
  /* 1. goals */
  h+='<div class="hcard"><h2>1. Season goals <span class="chk">set</span></h2><p class="sub">Each player offers three goals. Harder goals pay more if he hits them and cost more if he misses. The one marked as his preference is chosen for you.</p><table class="htbl"><thead><tr><th>Player</th><th>Goal</th><th>Reward</th></tr></thead><tbody>'+rs.map(o=>{const k=pkey(o),opts=(hs.goalOpts||{})[k]||[],cur=hs.goalPick[k];
    return '<tr data-gk="'+esc(k)+'"><td>'+esc(nm(o))+'</td><td><select class="goalsel" data-key="'+esc(k)+'">'+opts.map((g,i)=>'<option value="'+i+'"'+(cur===i?' selected':'')+'>'+esc(g.text)+(g.pref?' (his preference)':'')+'</option>').join('')+'</select></td><td class="goalrew">'+(opts[cur]?goalRewText(opts[cur]):'')+'</td></tr>'}).join('')+'</tbody></table></div>';
  /* 2. development plans */
  h+='<div class="hcard"><h2>2. Development plans'+(hs.plansDone?' <span class="chk">done</span>':'')+'</h2>';
  const legend='<table class="htbl fixt" style="margin-bottom:12px"><thead><tr><th style="width:26%">Plan</th><th>Skills it trains</th></tr></thead><tbody>'+PLANS.map(x=>'<tr><td><b>'+esc(x.name)+'</b></td><td>'+x.stats.map(a=>esc(planLabel2(a))).join(', ')+'</td></tr>').join('')+'</tbody></table>';
  if(!hs.plansDone){
    h+='<p>He tries to improve all five skills in his plan. His Coachability sets how likely and how large the gains are, and luck decides the rest. A skill can never rise above his ceiling for that category.</p>'+legend+
     '<p class="sub">Click a player\'s name to open his overview. The suggestion is the plan with the most room left before his ceilings stop him. It is only a hint, so decide for yourself. Players are listed best overall first.</p>'+
     '<div class="hscroll"><table class="htbl"><thead><tr><th>Pos</th><th>Player</th><th class="num">Ovr</th><th class="num">GPA</th><th>Suggested</th><th>Plan</th></tr></thead><tbody>'+rs.map(o=>{const k=pkey(o),cur=(hs.plans||{})[k]||'',best=PLANS.map(x=>[x,planInfo(o,x).room]).reduce((m,x)=>x[1]>m[1]?x:m);
      return '<tr><td>'+esc(o.posS)+'</td><td><span class="nm campname" data-camprid="'+esc(o.rid)+'" style="cursor:pointer">'+esc(nm(o))+'</span></td><td class="num">'+(+o.overall).toFixed(1)+'</td><td class="num">'+gpaOf(+o.studious||0).toFixed(1)+'</td><td>'+(best[1]>0?esc(best[0].name):'<span class="sub">At his ceilings</span>')+'</td><td><select class="plansel" data-key="'+esc(k)+'"><option value="">Choose a plan</option>'+PLANS.map(x=>'<option value="'+x.id+'"'+(cur===x.id?' selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></td></tr>'}).join('')+'</tbody></table></div>'+
     '<div class="tools" style="margin-top:10px"><button class="btn primary" data-hub="confirmplans" type="button"'+(rs.every(o=>(hs.plans||{})[pkey(o)])?'':' disabled')+'>Confirm plans and run camp</button></div>'}
  else{const dr=hs.devRes||{};
    h+='<p class="sub">Plans are locked in. These are the results of camp.</p><table class="htbl"><thead><tr><th>Player</th><th>Plan</th><th class="num">Coach.</th><th>Gains</th></tr></thead><tbody>'+rs.map(o=>{const k=pkey(o),d=dr[k]||{},g=Object.keys(d);
      return '<tr><td>'+esc(nm(o))+'</td><td>'+esc(planLabel((hs.plans||{})[k]))+'</td><td class="num">'+(+o.coachable||0)+'</td><td>'+(g.length?g.map(a=>esc(planLabel2(a))+' <b>+'+d[a]+'</b>').join(', '):'<span class="sub">No gains</span>')+'</td></tr>'}).join('')+'</tbody></table>'}
  h+='</div>';
  /* 3. scrimmages */
  h+='<div class="hcard"><h2>3. Scrimmages'+(sg>0?' <span class="chk">'+sg+' played</span>':'')+'</h2><p>Split your roster into two teams and play a 12-minute scrimmage. Everyone can play, so this is your chance to see who earns a starting spot on opening day. You can run up to '+SCRIM_MAX+'. Full box scores are saved in the Game Log.</p>'+
    ((hs.scrims||[]).length?'<div class="hres">'+hs.scrims.map(g=>'<div><b>Scrimmage '+(g.n-10)+'</b> Team A '+esc(g.a)+' – '+esc(g.b)+' Team B</div>').join('')+'</div>':'')+
    '<div class="tools" style="margin-top:10px"><button class="btn primary" data-hub="scrimstart" type="button"'+(sg>=SCRIM_MAX?' disabled':'')+'>'+(sg>=SCRIM_MAX?'All '+SCRIM_MAX+' scrimmages played':'Run scrimmage '+(sg+1)+' of '+SCRIM_MAX)+'</button></div></div>';
  /* 4. end */
  h+='<div class="hcard"><h2>4. End training camp'+(done?' <span class="chk">done</span>':'')+'</h2><p>'+(done?'Camp is over. Your next game is opening day.':'Set your starting lineup on the Roster tab after your scrimmages, then end camp. The next game after this is opening day.')+'</p>'+(done?'':'<div class="tools"><button class="btn primary" data-hub="endcamp" type="button"'+(hs.plansDone?'':' disabled')+'>End training camp</button></div>'+(hs.plansDone?'':'<p class="sub">Confirm your development plans first.</p>'))+'</div>';
  return h}
const OPP_OVR={'USD Coyotes':'USD','SDSU Jackrabbits':'SDS','Dakota State':'DAKST','Northern State':'NORS','South Dakota Mines':'SDMT','York University':'YORKU'};
function oppTeamKey(name){if(OPP_OVR[name]&&SCHED_TEAMS[OPP_OVR[name]])return OPP_OVR[name];
  const w=name.toLowerCase().split(' '),ks=Object.keys(SCHED_TEAMS);
  return ks.find(k=>{const t=SCHED_TEAMS[k],a=(t.name+' '+t.nick).toLowerCase();return w.every(x=>a.includes(x))})||ks[0]}
function oppData(name){
  if(H.oppC&&H.oppC.name===name)return H.oppC;
  const T=SCHED_TEAMS[oppTeamKey(name)],rows=T.players.map((r,i)=>{const o={};SCHED_COLS.forEach((c,j)=>o[c]=r[j]);o.prospect_id='O:'+o.player_id;o.rid='O'+i;o.posS=o.position;o.star_rating=0;return o});
  {let h=0;for(const c of name)h=(h*31+c.charCodeAt(0))>>>0;const rnd=()=>{h=(h*1664525+1013904223)>>>0;return h/4294967296},pool=JNUMS.slice();
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}rows.forEach((r,i)=>r.jnum=pool[i])}
  const top=rows.slice().sort((a,b)=>(+b.overall)-(+a.overall)).slice(0,5),PI={PG:0,SG:1,SF:2,PF:3,C:4},pi=o=>PI[String(o.position).split('/')[0]]??2;
  let best=null,bc=1e9;const perm=(a,r)=>{if(!a.length){const c=r.reduce((s,o,i)=>s+Math.abs(pi(o)-i),0);if(c<bc){bc=c;best=r.slice()}return}a.forEach((x,i)=>perm(a.filter((_,j)=>j!==i),r.concat([x])))};perm(top,[]);
  const start=best.map(o=>o.prospect_id),bench=rows.filter(o=>!start.includes(o.prospect_id)).sort((a,b)=>(+b.overall)-(+a.overall));
  return H.oppC={name,full:T.name,nick:T.nick,div:T.div,rows,start,bench}}
function nextGameIdx(){const sc=hubS().sched;return sc?sc.games.findIndex(g=>!g.res):-1}
function meetingHTML(g){
  const hs=hubS(),sc=hs.sched,ms=(hs.season||[]).filter(e=>e.log&&e.bn===g.opp).sort((a,b)=>a.n-b.n);
  if(!ms.length)return '';
  const info=e=>{const sg=sc.games.find(x=>x.logn===e.n)||{},d=sg.date?new Date(sg.date):null,top=t=>e.log[t].filter(p=>p.sec>0||p.box.fga>0).sort((a,b)=>b.box.points-a.box.points)[0];
    return{e,win:e.a>e.b,sg,d,ta:top('A'),tb:top('B')}};
  const L=info(ms[ms.length-1]),w=ms.filter(e=>e.a>e.b).length,l=ms.length-w,nm2=g.opp;
  let h='<p class="sub" style="margin-top:6px"><b>Last meeting'+(L.d?' ('+DOW[L.d.getDay()]+' '+fmtD(L.d)+(L.sg.type==='Exhibition'?', exhibition':'')+')':'')+':</b> the Sturgeons '+(L.win?'won ':'lost ')+Math.max(L.e.a,L.e.b)+'–'+Math.min(L.e.a,L.e.b)+(L.sg.site?(L.sg.site==='H'?' at home':' on the road'):'')+(L.e.ot?' in '+(L.e.ot>1?L.e.ot:'')+'OT':'')+'.'+
    (L.ta?' Big Sioux’s leading scorer was '+esc(L.ta.name)+' with '+L.ta.box.points+'.':'')+(L.tb?' For '+esc(nm2)+': '+esc(L.tb.name)+' with '+L.tb.box.points+'.':'')+'</p>';
  const facts=[];
  if(ms.length>1)facts.push('Series this season: '+(w===l?'tied ':w>l?'Big Sioux leads ':nm2+' leads ')+Math.max(w,l)+'–'+Math.min(w,l)+(w===l?'':'')+'.');
  let st=0,sw=ms[ms.length-1].a>ms[ms.length-1].b;for(let i=ms.length-1;i>=0&&(ms[i].a>ms[i].b)===sw;i--)st++;
  if(st>=2)facts.push('The Sturgeons have '+(sw?'won':'lost')+' their last '+st+' games against '+esc(nm2)+'.');
  if(ms.length>1){const P={};ms.forEach(e=>['A','B'].forEach(t=>e.log[t].forEach(p=>{if(p.sec>0||p.box.fga>0){const q=P[t+p.id]=P[t+p.id]||{n:p.name,t,g:0,pts:0};q.g++;q.pts+=p.box.points}})));
    const b=Object.values(P).filter(q=>q.g>=2).sort((a,c)=>c.pts/c.g-a.pts/a.g)[0];
    if(b)facts.push(b.t==='A'?esc(b.n)+' has averaged '+(b.pts/b.g).toFixed(1)+' ppg against '+esc(nm2)+'.':esc(nm2)+'\u2019s '+esc(b.n)+' has averaged '+(b.pts/b.g).toFixed(1)+' ppg against the Sturgeons.')}
  if(facts.length)h+='<p class="sub">'+facts.join(' ')+'</p>';
  return h}
function hubOpenDay(){
  const hs=hubS(),sc=hs.sched;if(!sc||!sc.games.length)return hubHead('Opening day','<button class="btn" data-hub="home" type="button">Back to the hub</button>')+'<div class="hcard"><p>No schedule yet.</p></div>';
  schedFix(sc);const gi=nextGameIdx();
  if(gi<0)return hubHead('Season','<button class="btn" data-hub="home" type="button">Back to the hub</button>')+'<div class="hcard"><p>Every scheduled game has been played.</p></div>';
  const g=sc.games[gi],d=new Date(g.date),sl=cleanSlots(),O=oppData(g.opp),fof=eligN()<5,ok=lineupFull()&&!fof;
  let h=hubHead(gi===0?'Opening day':'Game '+(gi+1),'<button class="btn" data-hub="home" type="button">Back to the hub</button>'+(fof?'<button class="btn primary" data-hub="forfeit" type="button">Forfeit game '+(gi+1)+'</button>':'<button class="btn primary" data-hub="playgame" type="button"'+(ok?'':' disabled')+'>Play game '+(gi+1)+'</button>'));
  h+='<div class="hcard"><h2>'+esc(g.opp)+'</h2><p>'+esc(g.type)+' \u00b7 '+(g.site==='H'?'Home':'Away')+' \u00b7 '+DOW[d.getDay()]+' '+fmtD(d)+' \u00b7 '+esc(g.time)+'</p>'+meetingHTML(g)+(fof?'<p><b>Big Sioux has only '+eligN()+' eligible player'+(eligN()===1?'':'s')+'.</b> A team needs 5 to take the floor, so this game must be forfeited (a loss). Injured, suspended and injured-reserve players cannot play. Put an injured player on injured reserve to add a walk-on, or wait for players to return.</p>':ok?'':'<p class="sub">Fill the lineup spots to play.</p>')+'</div>';
  const away=g.site==='A',mine=sl.slice(0,5).map(k=>k&&rowByKey(k)),benchMine=sl.slice(5).concat(benchKeys()).filter(Boolean).map(rowByKey).filter(Boolean);
  const oj=(r,sz)=>'<svg class="jico" width="'+sz+'" height="'+Math.round(sz*1.03)+'" viewBox="-14 -15 28 29">'+jerseyInner(uniform(false,true),String(r.jnum),false)+'</svg>';
  const link=r=>'<span class="nm" data-camprid="'+esc(r.rid)+'" style="cursor:pointer;text-decoration:underline dotted">'+esc(nm(r))+'</span>';
  const mrow=(r,lab)=>'<tr><td>'+lab+'</td>'+(r?'<td>'+jerseyIcon(r,26,away)+' '+link(r)+'</td><td class="num">'+(+r.overall).toFixed(1)+'</td>':'<td colspan="2" class="sub">Empty</td>')+'</tr>';
  const mhead='<thead><tr><th>Pos</th><th>Player</th><th class="num">Ovr</th></tr></thead>';
  const mt='<div class="hcard"><h2>BIG SIOUX STURGEONS</h2><div class="sub">Starting five</div><table class="htbl fixt">'+mhead+'<tbody>'+mine.map((r,i)=>mrow(r,SLOT_LABELS[i])).join('')+'</tbody></table>'+
    '<div class="sub" style="margin-top:8px">Bench</div>'+(benchMine.length?'<table class="htbl fixt">'+mhead+'<tbody>'+benchMine.map(r=>mrow(r,esc(r.posS||''))).join('')+'</tbody></table>':'<div class="sub">Nobody on the bench.</div>')+'</div>';
  const ot='<div class="hcard"><h2>'+esc(g.opp).toUpperCase()+' '+esc(O.nick).toUpperCase()+'</h2><div class="sub">Starting five · you can only see their overall rating</div><table class="htbl fixt"><thead><tr><th>Pos</th><th>Player</th><th class="num">Ovr</th></tr></thead><tbody>'+
    O.start.map((id,i)=>{const r=O.rows.find(x=>x.prospect_id===id);return '<tr><td>'+TPOS[i]+'</td><td>'+oj(r,26)+' '+esc(nm(r))+'</td><td class="num">'+(+r.overall).toFixed(1)+'</td></tr>'}).join('')+'</tbody></table>'+
    '<div class="sub" style="margin-top:8px">Bench</div><table class="htbl fixt"><thead><tr><th>Pos</th><th>Player</th><th class="num">Ovr</th></tr></thead><tbody>'+O.bench.map(r=>'<tr><td>'+esc(String(r.position||'').split('/')[0])+'</td><td>'+oj(r,26)+' '+esc(nm(r))+'</td><td class="num sub">–</td></tr>').join('')+'</tbody></table></div>';
  const outs=R.filter(outReason);if(outs.length)h+='<div class="hcard"><h2>Unavailable</h2><p class="sub">These players cannot play, no matter what. If one is in your lineup, the best eligible bench player takes his spot when you play.</p><table class="htbl fixt"><tbody>'+outs.map(o=>'<tr><td>'+esc(o.posS)+'</td><td>'+link(o)+'</td><td>'+esc(statusTag(o))+'</td></tr>').join('')+'</tbody></table></div>';
  h+='<div class="hgrid2">'+mt+ot+'</div>';
  h+='<div class="hcard"><h2>Your lineup</h2><div class="sub" style="margin-bottom:8px">Drag players to change your starting five, backups and bench. You can keep changing it until you play the game.</div>'+depthTable()+'</div>';
  return h}
function oldOpenDay(){
  const hs=hubS(),sc=hs.sched;if(!sc||!sc.games.length)return hubHead('Opening day','<button class="btn" data-hub="home" type="button">Back to the hub</button>')+'<div class="hcard"><p>No schedule yet.</p></div>';
  schedFix(sc);const g=sc.games[0],d=new Date(g.date),sl=cleanSlots();
  let h=hubHead('Opening day','<button class="btn primary" data-hub="home" type="button">Back to the hub</button>');
  h+='<div class="hcard"><h2>'+esc(g.opp)+'</h2><p>'+esc(g.type)+' · '+(g.site==='H'?'Home':'Away')+' · '+DOW[d.getDay()]+' '+fmtD(d)+' · '+esc(g.time)+'</p></div>';
  h+='<div class="hcard"><h2>Your starting five</h2><table class="htbl"><thead><tr><th>Spot</th><th>Player</th><th class="num">Ovr</th></tr></thead><tbody>'+SLOT_LABELS.slice(0,5).map((lab,i)=>{const r=sl[i]&&rowByKey(sl[i]);return '<tr><td>'+lab+'</td><td>'+(r?esc(pkey(r)):'<span class="sub">Empty - set it on the Roster tab</span>')+'</td><td class="num">'+(r?(+r.overall).toFixed(1):'')+'</td></tr>'}).join('')+'</tbody></table></div>';
  h+='<div class="hcard"><b>Season games are the next thing to build.</b> <span class="sub">Camp is finished and the schedule is set, but games against opponents cannot be played yet.</span></div>';
  return h}
function planLabel2(a){return ATTR[a]?ATTR[a][0]:a}