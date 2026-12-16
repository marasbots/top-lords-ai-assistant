const assert=require('node:assert/strict');const e=require('./engine.js');const C=e.catalog;
const s=Object.fromEntries(C.map(h=>[h.id,{owned:true,level:60,stars:3,skills:[4,8,2,1],gear:Array.from({length:4},()=>({level:15,quality:2}))}]));const safe=e.roster(s);
assert.equal(C.length,35);assert.equal(safe['Amina-SSR'].owned,false);assert.equal(e.normalize({level:'<script>'}).level,null);assert.equal(e.normalize({stars:99}).stars,5);
const before=e.metrics(C[1],e.normalize({level:50,stars:2}),'boss');const after=e.metrics(C[1],e.normalize({level:50,stars:2,skills:[1,8,4,0],gear:[{level:20,quality:3}]}),'boss');assert(after.score>before.score);
const examples=[{formation:'standard',mode:'general'},{formation:'standard',mode:'boss'},{formation:'standard',mode:'pvp'},{formation:'standard',mode:'monsters'},{formation:'experimental',mode:'boss'}];for(const x of examples){const plan=e.optimize(C,safe,3,x.mode,x.formation);assert.equal(plan.squads.length,3);const names=plan.squads.flatMap(w=>w.members.map(h=>h.name));assert.equal(new Set(names).size,15);for(const w of plan.squads){assert.equal(w.front.length,2);assert.equal(w.back.length,3);assert.equal(w.front.filter(h=>h.role==='Tank').length,x.formation==='standard'?2:1)}console.log(x.mode,x.formation,plan.candidateCount,Math.round(plan.total));}
const m=['Castle Master-UR','Alexander Nevsky-UR','Cleopatra-UR','Attila-UR','Joan of Arc-UR'].map(id=>C.find(h=>h.id===id));assert.equal(e.faction(m).bonus,0);assert(e.faction(m).kingTie);assert.equal(e.optimize(C,{},3).squads.length,0);assert(!e.known['Amina-UR']);console.log('Engine checks passed.');

assert.equal(e.medalCosts.length,29);
assert.equal(e.medalCost(1,30),635300);assert.equal(e.medalCost(20,21),40000);assert.equal(e.medalCost(1,10),19300);assert.equal(e.medalCost(10,10),0);assert.equal(e.medalCost(1,31),null);
assert.deepEqual([0,1,2,3,4,5].map(e.skillCap),[1,1,5,10,20,30]);assert.equal(e.skillCap(3.8),10);assert.equal(e.skillCap(null),null);
const mp=e.medalPlan('Ragnar-UR',{stars:3,heroLevel:31,levels:[1,1,1],target:10,budget:400,mode:'boss'});assert.equal(mp.total,57900);assert.equal(mp.recommended.slot,3);assert.equal(mp.shortfall,57500);
assert.equal(e.medalPlan('Ragnar-UR',{stars:3,heroLevel:4,levels:[1,null,null],target:10}).items[1].locked,true);
assert.equal(e.medalPlan('Ragnar-UR',{stars:3,heroLevel:31,levels:[1,null,1],target:10}),null);
assert.equal(e.medalPlan('Amina-UR',{stars:3,heroLevel:31,levels:[1,1,1],target:10}),null);assert.equal(Object.keys(e.skillReference).length,12);
assert.equal(e.skillReference['Ragnar-UR'].basicInterval,1.6);console.log('Medal planner checks passed.');
