/* Independent observed-input boss model. No private data embedded. */
(function(root){
'use strict';
const BOSSES=['Tusk Butcher','Tusk Boarlord','Tusk Berserker'];
function num(x,lo=0,hi=1e12){return typeof x==='number'&&Number.isFinite(x)&&x>=lo&&x<=hi?x:null}
function hitCount(s,enemies){if(s.status!=='damage')return 0;return s.targetMode==='repeat'?s.targets:Math.min(enemies,s.targets)}
function skill(s,enemies,atk,weights){if(s.status!=='damage')return 0;return atk*s.pct/100*hitCount(s,enemies)/s.cd*(weights[s.type]??1)}
function heroScore(h,o={}){
 const enemies=num(o.enemies,1,5)??1,weights={martial:(num(o.martial,0,500)??100)/100,tactical:(num(o.tactical,0,500)??100)/100};
 const raw=skill(h.basic,enemies,h.atk,{})+skill(h.active,enemies,h.atk,{});
 const base=skill(h.basic,enemies,h.atk,weights)+skill(h.active,enemies,h.atk,weights);
 const personal=o.personal?(1+h.personalDamagePct/100):1,monster=o.monster?(1+h.monsterDamagePct/100):1;
 return {raw,score:base*personal*monster};
}
function teamScore(team,o={}){
 const parts=team.map(h=>({...heroScore(h,o),id:h.id})),raw=parts.reduce((s,h)=>s+h.raw,0),base=parts.reduce((s,h)=>s+h.score,0);
 // Experimental steady-state average, only when user explicitly enables vulnerability.
 const vuln=o.vulnerability?(1+Math.max(0,...team.map(h=>h.active.status==='damage'?h.targetVulnerabilityPct/100*Math.min(1,h.targetVulnerabilitySeconds/h.active.cd):0))):1;
 return {raw,score:base*vuln,parts,health:team.reduce((s,h)=>s+h.hp,0)};
}
function rank(heroes,o={}){
 let count=0,top=[];const minTank=num(o.minTank,0,2)??0,selected=[];
 function visit(start){
  if(selected.length===5){if(new Set(selected.map(h=>h.name)).size!==5||selected.filter(h=>h.role==='Tank').length<minTank)return;
   count++;const entry={members:selected.map(h=>h.id),...teamScore(selected,o)};
   top.push(entry);top.sort((a,b)=>b.score-a.score);if(top.length>12)top.pop();return;
  }
  for(let i=start;i<=heroes.length-(5-selected.length);i++){selected.push(heroes[i]);visit(i+1);selected.pop()}
 }
 visit(0);return {count,top};
}
function median(a){if(!a.length)return null;const arr=[...a].sort((a,b)=>a-b),mid=Math.floor(arr.length/2);return arr.length%2?arr[mid]:(arr[mid-1]+arr[mid])/2}
function measured(logs,boss){
 const groups=new Map();
 for(const r of logs.filter(x=>x.boss===boss)){
  // Unknown conditions stay separate. Confirmed ordered formations are not combined with unknown order.
  const key=r.conditions?JSON.stringify([r.conditions,r.formationKnown,r.formationKnown?r.members:[...r.members].sort(),r.troops,r.troopLevel,r.factionBonusPct,r.duration,r.enemyCount]):'unknown:'+r.id;
  const g=groups.get(key)||{members:r.members,conditions:r.conditions,formationKnown:r.formationKnown,logs:[]};g.logs.push(r);groups.set(key,g);
 }
 return [...groups.values()].map(g=>({...g,median:median(g.logs.map(r=>r.damage)),best:Math.max(...g.logs.map(r=>r.damage)),n:g.logs.length})).sort((a,b)=>b.median-a.median);
}
function validate(data,catalog){
 if(data?.format!=='tl-boss-v1'||!Array.isArray(data.heroes)||data.heroes.length>60||!Array.isArray(data.logs)||data.logs.length>2000)throw Error('Unsupported boss data');
 const valid=new Map(catalog.map(h=>[h.id,h])),seen=new Set();
 const str=(s,max=500)=>typeof s==='string'?s.slice(0,max):'';
 const required=(v,lo,hi)=>{const n=num(v,lo,hi);if(n===null)throw Error('Invalid numeric input');return n};
 function cleanSkill(s){
  if(!s||!['damage','utility','locked'].includes(s.status)||!['martial','tactical'].includes(s.type)||!['distinct','repeat'].includes(s.targetMode))throw Error('Invalid skill');
  const targets=required(s.targets,0,50);if(!Number.isInteger(targets)||(s.status==='damage'&&targets<1))throw Error('Invalid targets');
  return {name:str(s.name,80),pct:required(s.pct,0,10000),cd:required(s.cd,.1,120),targets,targetMode:s.targetMode,type:s.type,status:s.status};
 }
 const heroes=data.heroes.map(h=>{if(!valid.has(h.id)||seen.has(h.id))throw Error('Unknown or duplicate hero');seen.add(h.id);const c=valid.get(h.id);
  return {...c,atk:required(h.atk,1,1e9),hp:required(h.hp,1,1e10),defense:num(h.defense),march:num(h.march),level:num(h.level),stars:num(h.stars,0,5),tier:num(h.tier,0,5),power:num(h.power),
  gear:h.gear&&typeof h.gear==='object'?Object.fromEntries(['weapon','armor','gloves','boots'].map(k=>[k,num(h.gear[k],0,999)])):null,skillLevels:Array.isArray(h.skillLevels)?h.skillLevels.slice(0,4).map(n=>num(n,0,999)):[],
  basic:cleanSkill(h.basic),active:cleanSkill(h.active),personalDamagePct:required(h.personalDamagePct??0,0,1000),monsterDamagePct:required(h.monsterDamagePct??0,0,1000),critRateBonusPct:num(h.critRateBonusPct,0,100),
  targetVulnerabilityPct:required(h.targetVulnerabilityPct??0,0,1000),targetVulnerabilitySeconds:required(h.targetVulnerabilitySeconds??0,0,120),notes:str(h.notes),source:str(h.source)};
 });
 const cleanMap=m=>Object.fromEntries(Object.entries(m&&typeof m==='object'?m:{}).filter(([id,v])=>valid.has(id)&&num(v)!==null));
 const ids=new Set();
 const logs=data.logs.map(r=>{
  if(!r||!BOSSES.includes(r.boss)||!Array.isArray(r.members)||r.members.length!==5||r.members.some(id=>!valid.has(id))||new Set(r.members.map(id=>valid.get(id).name)).size!==5)throw Error('Invalid battle lineup');
  const id=str(r.id,150);if(!id||ids.has(id))throw Error('Duplicate battle record');ids.add(id);
  return {id,boss:r.boss,date:str(r.date,32),damage:required(r.damage,0,1e12),members:r.members,formationKnown:r.formationKnown===true,conditions:str(r.conditions,150),duration:num(r.duration,1,3600),troops:num(r.troops,0,1e8),troopLevel:num(r.troopLevel,1,100),factionBonusPct:num(r.factionBonusPct,0,100),enemyCount:num(r.enemyCount,1,5),enemyLevel:num(r.enemyLevel,1,999),enemyFaction:str(r.enemyFaction,30),outcome:str(r.outcome,80),notes:str(r.notes,1000),heroDamage:cleanMap(r.heroDamage),heroDamageTaken:cleanMap(r.heroDamageTaken),petEffectiveDamage:num(r.petEffectiveDamage),petLevel:num(r.petLevel),};
 });
 const bossNotes=Object.fromEntries(BOSSES.map(b=>[b,str(data.bossNotes?.[b],1000)]));
 const bossProfiles=Object.fromEntries(BOSSES.map(b=>[b,{enemyCount:num(data.bossProfiles?.[b]?.enemyCount,1,5),enemyFaction:str(data.bossProfiles?.[b]?.enemyFaction,30),enemyLevel:num(data.bossProfiles?.[b]?.enemyLevel,1,999)}]));
 return {format:'tl-boss-v1',snapshotDate:str(data.snapshotDate,32),heroes,logs,bossNotes,bossProfiles};
}
const api={BOSSES,hitCount,heroScore,teamScore,rank,median,measured,validate};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TLBoss=api;
})(typeof window!=='undefined'?window:globalThis);
