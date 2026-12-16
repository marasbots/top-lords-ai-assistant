'use strict';
(function(){
const B=window.TLBoss,E=window.TLEngine,$=id=>document.getElementById(id),KEY='tl-boss-data-v1';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=x=>x==null?'—':Math.round(x).toLocaleString('en-US');
const name=id=>E.catalog.find(h=>h.id===id)?.name??id;
const names=a=>a.map(name).join(' · ');
let data={format:'tl-boss-v1',snapshotDate:'',heroes:[],logs:[],bossNotes:{},bossProfiles:{}},last=[];
try{const saved=localStorage.getItem(KEY);if(saved)data=B.validate(JSON.parse(saved),E.catalog)}catch(e){$('bossStatus').textContent='Saved boss data could not be opened.'}
const number=id=>$(id).value.trim()===''?null:Number($(id).value);
function save(){try{localStorage.setItem(KEY,JSON.stringify(data));return true}catch(e){return false}}
function status(s){$('bossStatus').textContent=s;$('bossLogStatus').textContent=s}
function opts(){return {enemies:number('bossEnemies'),minTank:number('bossTanks'),personal:$('bossPersonal').checked,monster:$('bossMonster').checked,vulnerability:$('bossVulnerability').checked,martial:number('bossMartial'),tactical:number('bossTactical')}}
function applyProfile(){const profile=data.bossProfiles?.[$('bossName').value];$('bossEnemies').value=profile?.enemyCount??1;$('bossProfile').textContent=data.bossNotes?.[$('bossName').value]||'No verified boss profile imported. Set target count from the report.'}
function bestLog(){return data.logs.filter(r=>r.boss===$('bossName').value).sort((a,b)=>b.damage-a.damage)[0]}
function heroOptions(){const old=[...$('bossSlots').querySelectorAll('select')].map(e=>e.value);const ids=[...new Set([...data.heroes.map(h=>h.id),...data.logs.flatMap(r=>r.members)])];
 $('bossSlots').innerHTML=Array.from({length:5},(_,i)=>'<label>'+['Front 1','Front 2','Rear 1','Rear 2','Rear 3'][i]+'<select data-slot="'+i+'"><option value="">Choose hero</option>'+ids.map(id=>'<option value="'+esc(id)+'">'+esc(name(id))+'</option>').join('')+'</select></label>').join('');
 const record=bestLog();setLineup(old.length===5&&old.every(Boolean)?old:record?.members||ids.slice(0,5),false);
}
function setLineup(ids,mark=true){[...$('bossSlots').querySelectorAll('select')].forEach((el,i)=>el.value=ids[i]||'');if(mark)$('bossFormationKnown').checked=false;showDamageInputs()}
function showDamageInputs(){const ids=[...$('bossSlots').querySelectorAll('select')].map(e=>e.value);$('bossDamageInputs').innerHTML=ids.map((id,i)=>'<label>'+esc(id?name(id):'Slot '+(i+1))+' damage<input type="number" min="0" max="1000000000000" step="1" data-damage-slot="'+i+'" placeholder="Unknown"></label>').join('')}
$('bossSlots').addEventListener('change',showDamageInputs);
function calculate(){
 const heroes=data.heroes;const options=opts();
 if(!heroes.length){$('bossRanking').innerHTML='<p>Import your verified boss data JSON to calculate lineups. No credits or API key needed.</p>';return;}
 const result=B.rank(heroes,options);last=result.top;
 const record=bestLog(),byId=new Map(heroes.map(h=>[h.id,h]));const base=record&&record.members.every(id=>byId.has(id))?B.teamScore(record.members.map(id=>byId.get(id)),options):null;
 $('bossRanking').innerHTML='<div class="plan-summary"><div><strong>'+fmt(result.count)+'</strong><small>Lineups evaluated</small></div><div><strong>'+fmt(last[0]?.score)+'</strong><small>Top modeled skill points/sec</small></div><div><strong>'+fmt(record?.damage)+'</strong><small>Best actual damage</small></div></div>'+
 (base?'<p>Record lineup model: <b>'+fmt(base.score)+'</b> points/sec. Actual record is not a prediction calibration.</p>':'')+
 (last.length?last.slice(0,6).map((r,i)=>'<div class="alt"><b>'+String(i+1)+'. '+esc(names(r.members))+'</b><span>'+fmt(r.score)+' pts/s'+(base?' · '+((r.score/base.score-1)*100).toFixed(1)+'% vs record model':'')+'</span><small>Raw: '+fmt(r.raw)+' · combined displayed HP '+fmt(r.health)+' · membership only, positions not optimized.</small><button data-pick="'+i+'">Use lineup in test log</button></div>').join(''):'<p>No complete lineup fits the selected filter.</p>');
 if(base){const trials=[];for(const old of record.members)for(const h of heroes.filter(h=>!record.members.includes(h.id))){const ids=record.members.map(id=>id===old?h.id:id);if(new Set(ids.map(name)).size!==5)continue;const team=ids.map(id=>byId.get(id));if(team.filter(h=>h.role==='Tank').length<options.minTank)continue;const r=B.teamScore(team,options);trials.push({out:old,in:h.id,ids,score:r.score})}trials.sort((a,b)=>b.score-a.score);window.__tlBossTrials=trials.slice(0,5);$('bossTrials').innerHTML='<h3>One-hero tests</h3><p>Change one hero in the actual record lineup. Keep the same position, troops, pet and buffs.</p>'+window.__tlBossTrials.map((t,i)=>'<div class="alt"><b>'+esc(name(t.out))+' → '+esc(name(t.in))+'</b><span>'+((t.score/base.score-1)*100).toFixed(1)+'% model change</span><button data-trial="'+i+'">Log this test</button></div>').join('');}
 else $('bossTrials').innerHTML='';
 const rows=heroes.map(h=>({h,...B.heroScore(h,options)})).sort((a,b)=>b.score-a.score);
 $('bossHeroRows').innerHTML=rows.map(({h,raw,score})=>'<tr><td><b>'+esc(h.name)+'</b><br><span class="note">'+esc(h.rarity)+' · Lv '+fmt(h.level)+' · '+fmt(h.stars)+'★</span></td><td>'+fmt(h.atk)+'</td><td>'+esc(h.basic.name)+'<br>'+h.basic.pct+'% · '+h.basic.cd+'s · '+h.basic.targets+' target(s)</td><td>'+esc(h.active.name)+'<br>'+(h.active.status==='damage'?h.active.pct+'% · '+h.active.cd+'s · '+h.active.targets+(h.active.targetMode==='repeat'?' strikes':' targets'):esc(h.active.status))+'</td><td>'+fmt(raw)+'</td><td>'+fmt(score)+'</td><td class="note">'+esc(h.notes)+'</td></tr>').join('');
}
function renderReports(){
 const record=bestLog(),groups=B.measured(data.logs,$('bossName').value);
 $('bossMeasured').innerHTML=groups.length?groups.map(g=>'<div class="alt"><b>'+esc(names(g.members))+'</b><span>'+fmt(g.median)+' damage · '+g.n+' '+(g.n===1?'attempt':'attempts')+'</span><small>'+(g.conditions?'Condition set: '+esc(g.conditions):'Unknown conditions; individual record only')+' · best '+fmt(g.best)+' · '+(g.formationKnown?'positions recorded':'positions unknown')+'</small></div>').join(''):'<p>No measured battle records for this boss yet.</p>';
 if(!record){$('bossBreakdown').innerHTML='';return}
 const dmg=Object.entries(record.heroDamage||{}).sort((a,b)=>b[1]-a[1]);
 $('bossBreakdown').innerHTML='<div class="boss-record"><div><span class="note">Best recorded attack · '+esc(record.date)+'</span><h2>'+fmt(record.damage)+'</h2><p>'+esc(record.outcome||'Outcome unknown')+' · '+(record.enemyCount?record.enemyCount+' enemies':'enemy count unknown')+' · '+(record.troops?fmt(record.troops)+' soldiers':'troop count unknown')+' · faction bonus '+(record.factionBonusPct==null?'unknown':record.factionBonusPct+'%')+'</p></div>'+
 (record.formationKnown?'<div class="boss-lineup"><div><small>Front</small>'+record.members.slice(0,2).map(id=>'<b>'+esc(name(id))+'</b>').join('')+'</div><div><small>Rear</small>'+record.members.slice(2).map(id=>'<b>'+esc(name(id))+'</b>').join('')+'</div></div>':'<p>'+esc(names(record.members))+' · positions unknown</p>')+'</div>'+
 (dmg.length?'<h3>Actual hero damage</h3>'+dmg.map(([id,v])=>'<div class="boss-bar"><div><b>'+esc(name(id))+'</b><span>≈ '+fmt(v)+' · '+(v/record.damage*100).toFixed(1)+'%</span></div><div class="boss-track"><i style="width:'+Math.min(100,v/Math.max(...dmg.map(x=>x[1]))*100)+'%"></i></div></div>').join('')+'<p class="note">Rounded values from report; percentages use exact round total. Pet effective DPS / damage: '+(record.petEffectiveDamage==null?'unknown':'≈ '+fmt(record.petEffectiveDamage)+' (separate field, NOT added to total)')+'.</p>':'')+
 '<p class="note">'+esc(record.notes)+'</p>';
}
function refresh(newProfile=false){$('bossDataCount').textContent=data.heroes.length+' hero snapshots · '+(data.snapshotDate||'no date')+' · '+data.logs.length+' reports';if(newProfile)applyProfile();heroOptions();renderReports();calculate()}
$('bossImport').addEventListener('change',async e=>{try{const f=e.target.files[0];if(!f)return;const next=B.validate(JSON.parse(await f.text()),E.catalog);if(data.logs.length&&!confirm('Replace existing boss snapshots and battle log? Export first if needed.'))return;data=next;status(save()?'Boss data imported; stored locally.':'Imported for this session; local storage failed.');refresh(true)}catch(err){status('Import failed: '+err.message)}finally{e.target.value=''}});
$('bossExport').onclick=()=>{const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.href=url;a.download='top-lords-boss-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('bossName').onchange=()=>{applyProfile();const r=bestLog();if(r)setLineup(r.members);renderReports();calculate()};
$('bossCalculate').onclick=calculate;
$('bossRanking').onclick=e=>{const btn=e.target.closest('[data-pick]');if(!btn)return;setLineup(last[Number(btn.dataset.pick)].members);$('bossLogForm').scrollIntoView({behavior:'smooth'})};
$('bossTrials').onclick=e=>{const btn=e.target.closest('[data-trial]');if(!btn)return;setLineup(window.__tlBossTrials[Number(btn.dataset.trial)].ids);$('bossLogForm').scrollIntoView({behavior:'smooth'})};
$('bossLogForm').onsubmit=e=>{e.preventDefault();try{
 const members=[...$('bossSlots').querySelectorAll('select')].map(e=>e.value);
 const heroDamage={};[...$('bossDamageInputs').querySelectorAll('input')].forEach((el,i)=>{if(el.value!=='')heroDamage[members[i]]=Number(el.value)});
 const r={id:Date.now()+'-'+Math.random().toString(36).slice(2),boss:$('bossName').value,date:$('bossDate').value,damage:number('bossActual'),members,formationKnown:$('bossFormationKnown').checked,conditions:$('bossConditions').value.trim(),duration:number('bossDuration'),troops:number('bossTroops'),troopLevel:number('bossTroopLevel'),factionBonusPct:number('bossFactionPct'),enemyCount:number('bossEnemies'),notes:$('bossLogNotes').value,outcome:$('bossOutcome').value,heroDamage,petEffectiveDamage:number('bossPet')};
 if(r.damage===null)throw Error('Enter exact round damage');
 data=B.validate({...data,logs:[...data.logs,r]},E.catalog);status(save()?'Battle saved locally.':'Battle added for this session only.');renderReports();calculate();$('bossActual').value='';showDamageInputs();
 }catch(err){status('Could not save: '+err.message)}};
 $('bossDate').value=new Date().toLocaleDateString('en-CA');if(!$('bossDate').value)$('bossDate').value=new Date().toISOString().slice(0,10);
 refresh(true);
})();
