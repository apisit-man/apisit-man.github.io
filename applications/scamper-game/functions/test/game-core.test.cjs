'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const core=require('../src/game-core.cjs');const content=require('../src/content.cjs');const v=require('../src/validation.cjs');
test('content completeness',()=>{assert.equal(content.cards.length,70);assert.equal(content.missions.length,20);for(const t of core.TECHS)assert.equal(content.cards.filter(x=>x.technique===t).length,10);});
test('board 28 and 7 technique distributions',()=>{assert.equal(core.TILES.length,28);for(const t of core.TECHS)assert.equal(core.TILES.filter(x=>x.technique===t).length,3);assert.equal(core.TILES.filter(x=>x.kind==='COLLAB').length,4);assert.equal(core.TILES.filter(x=>x.kind==='BOOST').length,3);});
test('create/roll restrictions and updates',()=>{const g=core.createGame({teamCount:2,rounds:3});assert.equal(g.phase,'TURN_READY');core.roll(g,2,content.cards,100,5);assert.equal(g.phase,'CHALLENGE');assert.equal(g.teamPositions['1'],1);assert.throws(()=>core.roll(g,2,content.cards,100,5),/NOT_READY/);});
test('rating and advancing, 2 collaborations scheduled',()=>{
 const g=core.createGame({teamCount:4,rounds:3});let collabs=0;
 for(let i=0;i<12;i++){
  assert.equal(g.phase,'TURN_READY');core.roll(g,1+(i%3),content.cards,Date.now(),i);core.submitIdea(g,'ความคิดใหม่ที่ทดสอบไว้ในระบบ รอบที่ '+i);
  core.assessIdea(g,{relevant:true,scamper:true,reason:true});
  if(g.phase==='COLLABORATION'){
   collabs++;const parent=Object.values(g.ideas).find(x=>x.approved).id;
   core.submitFusion(g,parent,'ปรับปรุงแนวคิดต้นทางให้เหมาะกับผู้ใช้คนอื่น');
   core.assessFusion(g,3);
  }
 }
 assert.equal(g.phase,'FINAL');assert.equal(g.turnIndex,12);assert.equal(collabs,2);assert.equal(g.collaborationCount,2);assert.equal(g.energy,42);
 core.finish(g,{name:'นวัตกรรมของทุกทีม',description:'เราใช้เทคนิค SCAMPER หลายรูปแบบและตรวจสอบข้อจำกัดของผู้ใช้',ratings:[3,2,2,3]});
 assert.equal(g.phase,'COMPLETED');assert.equal(g.final.quality,10);assert.equal(typeof g.result.success,'boolean');
});
test('short 2-team game still gets 2 collaboration triggers',()=>{const g=core.createGame({teamCount:2,rounds:3});let num=0;for(let i=0;i<6;i++){core.roll(g,1+(i%3),content.cards);core.submitIdea(g,'คำตอบที่มีรายละเอียดเพียงพอของตา '+i);core.assessIdea(g,{relevant:true,scamper:true,reason:true});if(g.phase==='COLLABORATION'){num++;const parent=Object.values(g.ideas).find(x=>x.approved).id;core.submitFusion(g,parent,'แก้ไขไอเดียนี้โดยเพิ่มความสะดวกและความปลอดภัย');core.assessFusion(g,2);}}assert.equal(num,2);assert.equal(g.phase,'FINAL');});
test('cannot submit invalid input or final too early',()=>{const g=core.createGame({teamCount:2,rounds:2});assert.throws(()=>core.submitIdea(g,'hello'),/NOT_CHALLENGE/);core.roll(g,1,content.cards);assert.throws(()=>core.submitIdea(g,'short'),/INVALID_IDEA/);});
test('name, room code, settings validation',()=>{assert.equal(v.cleanName(' น้อง นักคิด '),'น้อง นักคิด');assert.match(v.roomCode(),/^[A-HJ-NP-Z2-9]{6}$/);assert.equal(v.validCode('abc234'),'ABC234');assert.throws(()=>v.cleanName('<script>'));assert.equal(v.normalizeSettings({teamCount:4,rounds:3,missionId:'zero-waste'}).teamCount,4);assert.throws(()=>v.normalizeSettings({teamCount:10}));});
test('same game rules browser/backend copies',()=>{const fs=require('node:fs'),path=require('node:path');assert.equal(fs.readFileSync(path.join(__dirname,'../src/game-core.cjs'),'utf8'),fs.readFileSync(path.join(__dirname,'../../js/game-core.js'),'utf8'));});
