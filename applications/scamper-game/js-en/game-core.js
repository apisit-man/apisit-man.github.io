/* Shared pure-ish game rules: English copy aligned with functions/src/game-core.cjs. */
(function(root){
'use strict';
const TECHS=['S','C','A','M','P','E','R'];
const SPECIAL={3:'COLLAB',7:'BOOST',11:'COLLAB',15:'BOOST',19:'COLLAB',23:'BOOST',27:'COLLAB'};
let t=0;
const TILES=Array.from({length:28},(_,i)=>({id:i,kind:SPECIAL[i]||'SCAMPER',technique:SPECIAL[i]?null:TECHS[(t++)%7]}));
const COLORS={S:'#ee5274',C:'#f79b2f',A:'#f8c12f',M:'#53ae53',P:'#3189e4',E:'#9b6cdf',R:'#7954c6',COLLAB:'#20b4c3',BOOST:'#f4c34b'};
const teamColors=['#fd657d','#33aee4','#54a964','#a073f5','#f0a63b','#ea7fc3'];
const fail=(s)=>{throw new Error(s);};
const points=(i)=>({x:500+443*Math.cos(-Math.PI/2+2*Math.PI*i/28),y:300+238*Math.sin(-Math.PI/2+2*Math.PI*i/28)});
const thresholds=(n)=>[Math.ceil(n/3),Math.ceil(2*n/3)];
const energyTarget=(g)=>Math.ceil(g.totalTurns*1.5);
const ideaTarget=(g)=>Math.max(4,Math.ceil(g.totalTurns/2));
function createGame({teamCount=4,rounds=3,turnSeconds=60,missionId='zero-waste'},now=Date.now()) {
 if(!Number.isInteger(teamCount)||teamCount<2||teamCount>6||!Number.isInteger(rounds)||rounds<2||rounds>4)fail('INVALID_SETTINGS');
 const teams=Array.from({length:teamCount},(_,i)=>String(i+1));
 const pos=Object.fromEntries(teams.map(x=>[x,-1]));
 return {phase:'TURN_READY',missionId,teamCount,rounds,turnSeconds,totalTurns:teamCount*rounds,turnIndex:0,activeTeamId:'1',teamPositions:pos,energy:0,coverage:{},ideaCount:0,ideas:{},collaborationCount:0,participation:{},usedCardIds:[],current:null,pending:null,pendingFusion:null,final:null,result:null,revision:0,createdAt:now,updatedAt:now,processedActions:{}};
}
function touch(g,now){g.revision=(g.revision||0)+1;g.updatedAt=now;return g;}
function pickTechnique(g,tile){if(tile.technique)return tile.technique;const ordered=TECHS.map(c=>({c,v:g.coverage[c]||0})).sort((a,b)=>a.v-b.v||TECHS.indexOf(a.c)-TECHS.indexOf(b.c));return ordered[0].c;}
function roll(g,dice,cards,now=Date.now(),pick=0){
 if(g.phase!=='TURN_READY')fail('NOT_READY');if(![1,2,3].includes(dice))fail('INVALID_DICE');
 const id=g.activeTeamId;
 const to=((g.teamPositions[id]??-1)+dice)%28;
 const tile=TILES[to],tech=pickTechnique(g,tile),choices=cards.filter(x=>x.technique===tech&&!g.usedCardIds.includes(x.id));
 const pool=choices.length?choices:cards.filter(x=>x.technique===tech);
 if(!pool.length)fail('NO_CARDS');
 const card=pool[Math.abs(pick)%pool.length];
 g.teamPositions[id]=to;g.usedCardIds=[...g.usedCardIds.filter(x=>x!==card.id),card.id];
 g.current={turnId:`turn-${g.turnIndex+1}`,teamId:id,dice,position:to,tileKind:tile.kind,technique:tech,cardId:card.id,deadline:now+g.turnSeconds*1000,startedAt:now};
 g.pending=null;g.phase='CHALLENGE';touch(g,now);
 return g;
}
function submitIdea(g,text,uid='demo',now=Date.now()){
 if(g.phase!=='CHALLENGE')fail('NOT_CHALLENGE');
 text=String(text||'').trim();if(text.length<8||text.length>2000)fail('INVALID_IDEA');
 g.pending={id:`idea-${g.turnIndex+1}`,text,uid,createdAt:now,teamId:g.activeTeamId,technique:g.current.technique};g.phase='ASSESSMENT';touch(g,now);return g;
}
function advance(g,now){
 g.turnIndex++;
 g.current=null;g.pending=null;g.pendingFusion=null;
 if(g.turnIndex>=g.totalTurns){g.phase='FINAL';g.activeTeamId=null;}
 else{g.phase='TURN_READY';g.activeTeamId=String(1+(g.turnIndex%g.teamCount));}
 touch(g,now);return g;
}
function assessIdea(g,{relevant=false,scamper=false,reason=false,feedback=''}={},now=Date.now()){
 if(g.phase!=='ASSESSMENT'||!g.pending)fail('NOT_ASSESSMENT');
 const pts=[relevant,scamper,reason].filter(x=>x===true).length;
 const id=g.pending.id;
 g.ideas[id]={...g.pending,score:pts,approved:pts>0,feedback:String(feedback||'').slice(0,400)};
 g.energy+=pts;if(pts>0){g.ideaCount++;g.participation[g.activeTeamId]=(g.participation[g.activeTeamId]||0)+1;}
 if(scamper)g.coverage[g.pending.technique]=(g.coverage[g.pending.technique]||0)+1;
 g.pending=null;
 // Collaboration is scheduled instead of depending on a lucky dice roll.
 const due=thresholds(g.totalTurns);
 if(g.collaborationCount<2 && g.turnIndex+1>=due[g.collaborationCount] && g.ideaCount>0){g.phase='COLLABORATION';g.current=null;touch(g,now);return g;}
 return advance(g,now);
}
function submitFusion(g,parentId,text,uid='demo',now=Date.now()){
 if(g.phase!=='COLLABORATION')fail('NOT_COLLABORATION');
 if(!g.ideas[parentId] || !g.ideas[parentId].approved)fail('PARENT_NOT_FOUND');
 text=String(text||'').trim();if(text.length<8||text.length>2000)fail('INVALID_IDEA');
 g.pendingFusion={id:`fusion-${g.turnIndex+1}`,parentIdeaIds:[parentId],text,teamId:g.activeTeamId,uid,technique:'FUSION',createdAt:now};g.phase='FUSION_REVIEW';touch(g,now);return g;
}
function assessFusion(g,score,now=Date.now()){
 if(g.phase!=='FUSION_REVIEW'||!g.pendingFusion)fail('NOT_FUSION_REVIEW');
 if(!Number.isInteger(score)||score<0||score>4)fail('INVALID_SCORE');
 g.ideas[g.pendingFusion.id]={...g.pendingFusion,score,approved:score>0};g.energy+=score;
 if(score>0){g.collaborationCount++;g.participation[g.activeTeamId]=(g.participation[g.activeTeamId]||0)+1;}
 return advance(g,now);
}
function skip(g,now=Date.now()){
 if(!['TURN_READY','CHALLENGE','ASSESSMENT','COLLABORATION','FUSION_REVIEW'].includes(g.phase))fail('CANNOT_SKIP');
 return advance(g,now);
}
function finish(g,{name,description,ratings},now=Date.now()){
 if(g.phase!=='FINAL')fail('NOT_FINAL');
 name=String(name||'').trim();description=String(description||'').trim();
 if(name.length<3||name.length>120||description.length<12||description.length>4000)fail('INVALID_FINAL');
 if(!Array.isArray(ratings)||ratings.length!==4||ratings.some(n=>!Number.isInteger(n)||n<0||n>3))fail('INVALID_RUBRIC');
 const quality=ratings.reduce((a,b)=>a+b,0);
 const checks={energy:g.energy>=energyTarget(g),coverage:Object.keys(g.coverage).length>=4,ideas:g.ideaCount>=ideaTarget(g),collaboration:g.collaborationCount>=2,quality:quality>=8&&ratings[0]>0,participation:Array.from({length:g.teamCount},(_,i)=>g.participation[String(i+1)]||0).every(x=>x>0)};
 g.final={name,description,ratings,quality,createdAt:now};g.result={success:Object.values(checks).every(Boolean),checks,energyTarget:energyTarget(g),ideaTarget:ideaTarget(g),finishedAt:now};g.phase='COMPLETED';touch(g,now);return g;
}
function formatQuestion(str,mission){return String(str||'').replaceAll('{topic}',mission?.topic||'this item').replaceAll('{user}',mission?.users||'users').replaceAll('{constraint}',mission?.constraint||'constraints');}
const api={TECHS,TILES,COLORS,teamColors,points,energyTarget,ideaTarget,thresholds,createGame,roll,submitIdea,assessIdea,submitFusion,assessFusion,skip,finish,formatQuestion};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
root.GameCore=api;
})(typeof globalThis!=='undefined'?globalThis:this);
