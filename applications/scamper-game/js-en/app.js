import {createOnline} from './online.js';
const Core=window.GameCore,Content=window.SCAMPER_CONTENT,CONFIG=window.SCAMPER_APP_CONFIG||{};
const $=q=>document.querySelector(q),root=$('#app');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mission=id=>Content.missions.find(m=>m.id===id)||Content.missions[0];
const card=id=>Content.cards.find(c=>c.id===id)||Content.cards[0];
const toast=(s)=>{const e=$('#toast');e.textContent=s;e.className='show';clearTimeout(toast.id);toast.id=setTimeout(()=>e.className='',4700);};
const S={mode:'home',demo:false,room:null,roomId:null,joinCode:new URLSearchParams(location.search).get('room')||'',service:null,user:null,teacher:false,onlineError:'',busy:false,hint:false,lastCardId:'',presence:{},demoTeams:4,ready:false,sessionIsTeacher:false};
const demoKey='scamperQuest_demo_en_v1';
function persistDemo(){try{localStorage.setItem(demoKey,JSON.stringify({room:S.room,at:Date.now()}));}catch(e){toast('This device cannot save the game. Please export JSON.');}}
function demoExisting(){try{const d=JSON.parse(localStorage.getItem(demoKey)||'null');return d?.room?.game&&Date.now()-d.at<1000*3600*24*30?d.room:null;}catch{return null;}}
const isHost=()=>S.demo||S.sessionIsTeacher;
const isMemberTurn=()=>isHost()||(S.user&&S.room?.members?.[S.user.uid]?.teamId===S.room?.game?.activeTeamId);
function resultName(){return S.room?.title||'SCAMPER QUEST';}
function teamName(id){if(!id)return 'All Teams';return 'Team '+id;}
function makeDemo({teams=4,rounds=3,seconds=60,missionId='zero-waste'}={}){
 const settings={teamCount:Number(teams),maxPlayers:40,rounds:Number(rounds),turnSeconds:Number(seconds),missionId};
 const members=Object.fromEntries(Array.from({length:settings.teamCount},(_,i)=>['local-team-'+(i+1),{nickname:'Team '+(i+1),teamId:String(i+1)}]));
 S.room={title:'SCAMPER QUEST · Demo',hostUid:'local-host',status:'PLAYING',settings,joinCode:'DEMO00',members,game:Core.createGame(settings)};
 S.demo=true;S.sessionIsTeacher=true;S.mode='game';S.roomId='local-demo';S.hint=false;persistDemo();render();
}
async function onlineObserver(user,service){
 S.service=service;S.user=user;S.teacher=false;S.ready=true;
 if(user&&!user.isAnonymous){try{S.teacher=await service.getTeacher(user.uid);}catch(e){S.onlineError='Unable to verify teacher permissions: '+e.message;}}
 if(user&&!S.demo){try{const resumed=await service.call('resumeRoom',{roomId:S.roomId||undefined});if(resumed.found){S.sessionIsTeacher=resumed.role==='teacher';S.joinCode=resumed.joinCode||S.joinCode;subscribe(resumed.roomId);}else if(!S.roomId){S.mode='home';}}catch(e){S.onlineError='Unable to reconnect to previous room: '+e.message;}}
 render();
}
function subscribe(roomId){
 if(!S.service)return;
 S.service.stopRoom();S.roomId=roomId;S.demo=false;S.mode='lobby';
 S.service.listen(roomId,(room,error)=>{
  if(error){S.onlineError='Unable to read room status: '+error.message;render();return;}
  if(!room){S.onlineError='Room not found or access revoked';S.room=null;S.mode='home';render();return;}
  const old=S.room?.game?.current?.cardId;S.room=room;S.mode=room.status==='LOBBY'?'lobby':room.game?.phase==='COMPLETED'?'result':room.game?'game':'lobby';
  if(old!==room.game?.current?.cardId)S.hint=false;
  render();
 });
 S.service.connectPresence(roomId);
 S.service.watchPresence(roomId,p=>{S.presence=p;if(S.mode==='lobby')render();});
}
const btn=(act,text,cls='',disabled=false)=>`<button class="${cls}" data-act="${act}" ${disabled?'disabled':''}>${text}</button>`;
function header(){return `<div class="topnav"><a class="brand" href="#" data-act="home"><span class="brandIcon">💡</span><span>SCAMPER <b>QUEST</b></span></a><div class="navright">${S.demo?'<span class="tag demo">LOCAL DEMO</span>':S.service?'<span class="tag live">FIREBASE ONLINE</span>':'<span class="tag">OFFLINE-READY DEMO</span>'}${S.user?`<span class="tag">${esc(S.user.isAnonymous?'Guest':S.user.displayName||'Teacher')}</span>`:''}${S.user&&!S.demo?btn('logout','Sign Out','small outline',S.busy):''}</div></div>`;}
function footer(){return `<div class="footer">SCAMPER QUEST © Learning prototype · Cooperative play · No AI judging · <a href="./how-to-play-en.html" target="_blank">How to Play</a> · <a href="./privacy-en.html" target="_blank">Privacy</a></div>`;}
function onlineControls(){
 if(!CONFIG.firebase)return '<div class="banner">Firebase is not configured in <code>config.js</code>, so Online mode is disabled. Single-device Demo mode is fully playable.</div>';
 if(!S.service)return '<div class="alert">Loading Firebase services…</div>';
 let teacherPart='';
 if(!S.user){teacherPart=btn('google','Teacher Sign In with Google','',S.busy);}
 else if(S.user.isAnonymous){teacherPart='<p class="subtle">Guest account ready to join a student room</p>';}
 else if(!S.teacher){teacherPart=`<div class="alert">This account does not have Teacher permissions yet. <p class="subtle">UID: ${esc(S.user.uid)}</p></div>${btn('copyuid','Copy UID for Admin','outline small')}`;}
 else teacherPart=`<form id="createForm" class="formstack"><label>Room Title<input name="title" value="SCAMPER QUEST Classroom" maxlength="80" required/></label><div class="formgrid"><label>Teams<select name="teams">${[2,3,4,5,6].map(n=>`<option value="${n}" ${n===4?'selected':''}>${n}</option>`).join('')}</select></label><label>Max Players<select name="max">${[10,20,30,40].map(n=>`<option value="${n}" ${n===40?'selected':''}>${n}</option>`).join('')}</select></label></div><div class="formgrid"><label>Rounds<select name="rounds">${[2,3,4].map(n=>`<option value="${n}" ${n===3?'selected':''}>${n}</option>`).join('')}</select></label><label>Seconds per Turn<select name="seconds">${[30,45,60,90,120].map(n=>`<option value="${n}" ${n===60?'selected':''}>${n} sec</option>`).join('')}</select></label></div><label>Mission<select name="mission">${Content.missions.map(m=>`<option value="${m.id}">${esc(m.title)}</option>`).join('')}</select></label><button type="submit" ${S.busy?'disabled':''}>＋ Create Online Room</button></form>`;
 const join=`<form id="joinForm" class="formstack sectionSpacing"><div class="formgrid"><label>Room Code<input name="code" value="${esc(S.joinCode)}" placeholder="e.g., K7M4Q9" maxlength="6" minlength="6" required/></label><label>Nickname<input name="nickname" placeholder="Thinker01" minlength="2" maxlength="28" required/></label></div><button class="outline" type="submit" ${S.busy?'disabled':''}>Join Teacher’s Room →</button></form>`;
 return teacherPart+join;
}
function home(){const saved=demoExisting();return `<section class="hero"><div><div class="eye">EXPLORE • CREATE • COLLABORATE</div><h1>Adventure on<br><em>Innovation Island</em></h1><p>Solve problems together using all 7 SCAMPER techniques—create and build upon ideas to conquer one shared classroom mission.</p><div class="btnrow">${btn('quick-demo','▶ Quick Demo Play')}${saved?btn('resume-demo','↻ Resume Saved Demo','outline'):''}</div><p class="subtle">Demo mode runs on a single device without a Firebase account. Online mode requires backend setup and deployment.</p></div><img class="heroImage" src="./assets/board/innovation-island.webp" alt="SCAMPER QUEST Innovation Island"/></section>
<div class="panels2"><section class="panel"><div class="introIcon">🎲</div><h2>Single-device Demo</h2><p class="subtle">Experience the full board, cards, idea submission, Collaboration, and Final Innovation on one device with local save and export.</p><form id="demoForm" class="formstack"><div class="formgrid"><label>Teams<select name="teams">${[2,3,4,5,6].map(n=>`<option value="${n}" ${n===4?'selected':''}>${n} Teams</option>`).join('')}</select></label><label>Rounds<select name="rounds">${[2,3,4].map(n=>`<option value="${n}" ${n===3?'selected':''}>${n} Rounds</option>`).join('')}</select></label></div><div class="formgrid"><label>Main Mission<select name="mission">${Content.missions.map(m=>`<option value="${m.id}">${esc(m.emoji+' '+m.title)}</option>`).join('')}</select></label><label>Thinking Time<select name="seconds">${[30,45,60,90,120].map(n=>`<option value="${n}" ${n===60?'selected':''}>${n} sec</option>`).join('')}</select></label></div><button type="submit">Start Full Demo Game →</button></form></section>
<section class="panel"><div class="introIcon">🌐</div><h2>Online Classroom</h2><p class="subtle">Teachers sign in with Google to create a room. Students join with a 6-character code and nickname, synced live via Firebase.</p>${S.onlineError?`<div class="alert bad">${esc(S.onlineError)}</div>`:''}${onlineControls()}</section></div>
<section class="panel sectionSpacing"><h2>All 7 SCAMPER Techniques</h2><div class="cardPreview">${Core.TECHS.map(x=>`<img loading="lazy" src="./assets/cards/${x}.webp" alt="${esc(Content.techniques[x].name)}" title="${esc(Content.techniques[x].name)}"/>`).join('')}</div><p class="subtle sectionSpacing">The game shows the technique name and prompt first, revealing the card artwork only after ideas are submitted to avoid anchoring.</p></section>`;}
function lobby(){const r=S.room;if(!r)return '<div class="panel">Loading room…</div>';return `<div class="panel"><div class="roomtop"><div><h2>${esc(r.title)}</h2><span class="tag live">ONLINE LOBBY · ${esc(r.status)}</span></div><div>${isHost()?`<div>Join Code</div><div class="code">${esc(r.joinCode)}</div><div class="btnrow">${btn('copycode','Copy Code','outline small')}${btn('copylink','Copy Link','outline small')}</div>`:`<span class="tag">Waiting for teacher to start</span>`}</div></div><p class="subtle sectionSpacing">Players ${Object.keys(r.members||{}).length}/${r.settings.maxPlayers} · ${r.settings.teamCount} Teams · ${r.settings.rounds} Rounds · ${mission(r.settings.missionId).title}</p><div class="memberList">${Object.entries(r.members||{}).map(([id,m])=>`<div class="member"><div>👤 ${esc(m.nickname)} ${id===S.user?.uid?'(You)':''} <small class="subtle">${S.presence[id]?.online?'🟢 Online':'○ Offline'}</small></div><div>${isHost()&&r.status==='LOBBY'?`<select data-member="${esc(id)}"><option value="0">Unassigned</option>${Array.from({length:r.settings.teamCount},(_,i)=>`<option value="${i+1}" ${Number(m.teamId)===i+1?'selected':''}>Team ${i+1}</option>`).join('')}</select>`:`<span class="tag">${m.teamId?'Team '+esc(m.teamId):'Awaiting team'}</span>`}</div></div>`).join('')||'<div class="alert">Waiting for players to join</div>'}</div>${isHost()?`<div class="btnrow sectionSpacing">${btn('start','▶ Start Mission','',S.busy)}${btn('close','Close Room','danger',S.busy)}</div>`:'<p class="subtle sectionSpacing">Once the teacher starts the game, the board will appear automatically.</p>'}</div>`;}
function makeBoard(g){const color=Core.COLORS;
 const tiles=Core.TILES.map(tile=>{
  const p=Core.points(tile.id),key=tile.kind==='SCAMPER'?tile.technique:tile.kind,letter=tile.kind==='COLLAB'?'✦':tile.kind==='BOOST'?'★':tile.technique;
  const pawns=Object.entries(g.teamPositions||{}).filter(([id,pos])=>pos===tile.id).map(([id],i)=>{const tid=Number(id)-1,dx=-10+i*12;return `<circle cx="${p.x+dx}" cy="${p.y+26}" r="12" fill="${Core.teamColors[tid]}" stroke="white" stroke-width="3"/><text x="${p.x+dx}" y="${p.y+30}" text-anchor="middle" fill="white" font-weight="bold" font-size="12">${id}</text>`;}).join('');
  return `<g><rect x="${p.x-20}" y="${p.y-18}" rx="12" width="40" height="36" fill="${color[key]}" stroke="#fff" stroke-width="3"/><text x="${p.x}" y="${p.y+6}" text-anchor="middle" font-size="19" font-weight="900" fill="#fff">${letter}</text><text x="${p.x+18}" y="${p.y-12}" text-anchor="middle" font-size="9" fill="#143a58" font-weight="900">${tile.id+1}</text>${pawns}</g>`;
 }).join('');
 return `<div class="boardVisual"><img src="./assets/board/innovation-island.webp" alt="Innovation Island Board"/><svg viewBox="0 0 1000 565" role="img" aria-label="28-tile game board with team positions"><rect width="1000" height="565" fill="#001e3b" fill-opacity=".06"/>${tiles}</svg></div>`;
}
function cardPicture(tech,full=false){return `<img class="cardArt ${full?'full':'hiddenExample'}" src="./assets/cards/${tech}.webp" alt="${esc(Content.techniques[tech]?.name||tech)} card"/>`;}
function gamePanel(g){const m=mission(g.missionId),canPlay=isMemberTurn(),teacher=isHost(),b=S.busy;
 const head=`<div class="challengeTop"><span class="tag">${g.phase.replaceAll('_',' ')}</span>${g.current?`<span class="tag">${teamName(g.activeTeamId)} · Tile ${g.current.position+1}</span>`:''}</div>`;
 if(g.phase==='TURN_READY')return `${head}<h2>🎲 ${teamName(g.activeTeamId)}’s Turn</h2><p class="subtle">Roll 1–3 on the die, then answer the SCAMPER prompt on the tile you land on.</p><div class="missionbox"><b>Mission:</b> ${esc(m.title)}<p class="subtle">${esc(m.problem)}</p></div><div class="sectionSpacing">${canPlay?btn('roll','🎲 Roll Die','wide',b):'<div class="alert">Waiting for the active team to roll</div>'}</div>${teacher?`<div class="sectionSpacing">${btn('skip','Skip Turn','ghost small',b)}</div>`:''}`;
 if(g.phase==='CHALLENGE'){
  const c=card(g.current.cardId),q=Core.formatQuestion(c.question,m);return `${head}<div class="challengeCardRow">${cardPicture(c.technique)}<div><div class="tag" style="margin-bottom:8px">${esc(c.name)}</div><p class="questionPrompt">${esc(q)}</p><small class="subtle">Card artwork unlocks after idea submission to keep thinking open.</small></div></div><div class="challengeTop sectionSpacing"><strong>⏳ Thinking Time</strong><span id="timer" class="timer" data-deadline="${g.current.deadline}">--:--</span></div>${S.hint?`<div class="hintbox">💡 ${esc(c.hint)} <span class="subtle"> · ${esc(m.constraint)}</span></div>`:''}<div class="btnrow">${btn('hint','💡 Get Hint','outline small')}</div>${canPlay?`<form id="ideaForm" class="formstack sectionSpacing"><label>${teamName(g.activeTeamId)}’s Idea<textarea name="text" minlength="8" maxlength="2000" placeholder="We propose... because... which solves the problem by..." required></textarea></label><button type="submit" ${b?'disabled':''}>Submit Idea for Review →</button></form>`:'<div class="alert">Waiting for the active team to submit an idea</div>'}${teacher?btn('skip','Skip Question','ghost small',b):''}`;
 }
 if(g.phase==='ASSESSMENT')return `${head}<h2>🧠 Review Idea</h2><div class="challengeCardRow">${cardPicture(g.current.technique,true)}<div><div class="ideaBox">${esc(g.pending?.text||'')}</div><div class="subtle sectionSpacing">${esc(teamName(g.activeTeamId))} · ${esc(Content.techniques[g.current.technique]?.name)}</div></div></div>${teacher?`<form id="assessForm" class="formstack sectionSpacing"><div class="checks"><label><input type="checkbox" name="relevant" checked/> Relevant to the challenge (1 Energy)</label><label><input type="checkbox" name="scamper" checked/> Applies the SCAMPER technique (1 Energy)</label><label><input type="checkbox" name="reason" checked/> Clear reasoning or benefit (1 Energy)</label></div><label>Teacher Feedback (optional)<input name="feedback" placeholder="e.g., Great idea—check safety constraints next" maxlength="400"/></label><button type="submit" ${b?'disabled':''}>Confirm Score &amp; Continue →</button></form>`:'<div class="alert">Waiting for teacher assessment</div>'}`;
 if(g.phase==='COLLABORATION'){
  const ideas=Object.values(g.ideas).filter(x=>x.approved).reverse();return `${head}<h2>🤝 Collaboration Challenge</h2><div class="challengeCardRow"><img src="./assets/cards/collaboration.webp" class="cardArt full" alt="Collaboration Card"/><div><p class="questionPrompt">Build upon an existing idea together to make it even more useful and practical.</p><p class="subtle">Choose an earlier idea and explain what you would add, change, or combine—and why.</p></div></div>${canPlay?`<form id="fusionForm" class="formstack sectionSpacing"><label>Select Source Idea<select name="parentId" required>${ideas.map(x=>`<option value="${esc(x.id)}">${esc(x.text.slice(0,90))}</option>`).join('')}</select></label><label>Expanded Idea<textarea name="text" minlength="8" maxlength="2000" placeholder="Building on that idea, we..." required></textarea></label><button type="submit" ${b?'disabled':''}>Submit Collaborative Idea →</button></form>`:'<div class="alert">Waiting for a team representative to submit</div>'}${teacher?btn('skip','Skip Collaboration','ghost small'):''}`;
 }
 if(g.phase==='FUSION_REVIEW')return `${head}<h2>🌟 Review Collaboration</h2><div class="ideaBox">${esc(g.pendingFusion?.text||'')}</div><p class="subtle">Source: ${esc(g.ideas[g.pendingFusion?.parentIdeaIds?.[0]]?.text||'')}</p>${teacher?`<form id="fusionAssessForm" class="formstack"><label>Collaboration Score (0–4)<select name="score">${[0,1,2,3,4].map(n=>`<option value="${n}" ${n===3?'selected':''}>${n} pt${n===1?'':'s'}</option>`).join('')}</select></label><button type="submit" ${b?'disabled':''}>Confirm &amp; Next Turn →</button></form>`:'<div class="alert">Waiting for teacher review</div>'}`;
 if(g.phase==='FINAL')return `${head}<h2>🏆 Final Innovation</h2><p class="subtle">All teams collaborate to select the strongest concept and present the final innovation, considering problem fit, users, and feasibility.</p><div class="missionbox"><b>Mission:</b> ${esc(m.title)}<div class="subtle">${esc(m.goal)}</div></div>${teacher?`<form id="finalForm" class="formstack sectionSpacing"><label>Final Innovation Name<input name="name" minlength="3" maxlength="120" placeholder="e.g., Smart Sorting Station" required/></label><label>Description, Benefits &amp; Constraints<textarea name="description" minlength="12" maxlength="4000" placeholder="Our teams co-designed... using SCAMPER techniques... and we will test..." required></textarea></label><h3>Quality Rubric (0–3 points each)</h3>${['Addresses problem & users','Meaningful use of SCAMPER','Feasibility & constraints','Improved via collaboration'].map((x,i)=>`<div class="rubric"><label>${x}</label><select name="rubric${i}">${[0,1,2,3].map(n=>`<option value="${n}" ${n===2?'selected':''}>${n}</option>`).join('')}</select></div>`).join('')}<button type="submit" ${b?'disabled':''}>Complete Mission →</button></form>`:'<div class="alert">Waiting for teacher to finalize the team innovation</div>'}`;
 return `${head}<h2>Mission Completed</h2>`;
}
function game(){const r=S.room,g=r?.game;if(!g)return '<div class="panel">Preparing game…</div>';const m=mission(g.missionId),target=Core.energyTarget(g),cov=Object.keys(g.coverage).length;
 return `<div class="gameHeader"><div class="gameTitlebar"><div><div class="tag">${esc(m.category)} · ${esc(m.emoji)}</div><h2>${esc(m.title)}</h2><span class="subtle">${esc(m.goal)}</span></div><div class="btnrow">${isHost()?btn('export-json','Save JSON','outline small'):''}${isHost()&&!S.demo?btn('close','Close Room','danger small'):''}</div></div><div class="panel progressGrid"><div><strong>⚡ Innovation Energy: ${g.energy} / ${target}</strong><div class="progressFill"><span style="width:${Math.min(100,Math.round(g.energy/target*100))}%"></span></div></div><div class="statsmall"><strong>${g.turnIndex+1}/${g.totalTurns}</strong>Turns</div><div class="statsmall"><strong>${cov}/7</strong>SCAMPER</div><div class="statsmall"><strong>${g.collaborationCount}/2</strong>Collab</div></div></div>
<div class="teamStrip">${Array.from({length:g.teamCount},(_,i)=>`<span class="teamPill ${String(i+1)===g.activeTeamId?'active':''}" style="border-left:5px solid ${Core.teamColors[i]}">● Team ${i+1} ${String(i+1)===g.activeTeamId?'←':''}</span>`).join('')}</div><div class="gameLayout"><div><div class="boardPanel">${makeBoard(g)}<div class="boardLegend">${Core.TECHS.map(x=>`<span>${x} ${esc(Content.techniques[x].name)}</span>`).join('')}<span>✦ Collab</span><span>★ Boost</span></div></div><section class="panel sectionSpacing"><h3>🗂 Idea Bank <span class="tag">${Object.keys(g.ideas||{}).length} items</span></h3>${ideaList(g)}<div class="scamperTags">${Core.TECHS.map(x=>`<span class="${g.coverage[x]?'got':''}">${x} ${g.coverage[x]?'✓':''}</span>`).join('')}</div></section></div><div><section class="questionPanel">${gamePanel(g)}</section></div></div>`;
}
function ideaList(g){const ideas=Object.values(g.ideas||{}).reverse();return `<div class="ideasList">${ideas.length?ideas.map((x,i)=>`<div class="ideaItem"><small>${esc(x.id)} · ${x.technique==='FUSION'?'🤝 Collaboration':esc(x.technique)} · ${teamName(x.teamId)} · ${x.score} pt${x.score===1?'':'s'}</small><div class="text">${esc(x.text)}</div>${x.feedback?`<small>Teacher: ${esc(x.feedback)}</small>`:''}</div>`).join(''):'<p class="subtle">No ideas yet. Submitted cards will appear here.</p>'}</div>`;}
function result(){const r=S.room,g=r.game,out=g.result||{},checks=out.checks||{};
 const labels={energy:'Energy target reached',coverage:'Used at least 4 SCAMPER techniques',ideas:'Enough approved ideas',collaboration:'At least 2 collaborative expansions',quality:'Final innovation quality met threshold',participation:'Every team participated'};
 return `<div class="results panel"><div class="resultHead">${out.success?'🎉':'🌱'}</div><h1 style="text-align:center">${out.success?'Mission Success!':'Mission Reflection'}</h1><p style="text-align:center" class="subtle">${out.success?'All teams collaborated to conquer the mission!':'Many great ideas emerged. Review any unmet goals to level up next time.'}</p><div class="missionbox"><h2>${esc(g.final?.name||'Shared Innovation')}</h2><p>${esc(g.final?.description||'')}</p></div><div class="panels3 sectionSpacing"><div class="statsmall"><strong>${g.energy} / ${out.energyTarget}</strong>Energy</div><div class="statsmall"><strong>${Object.keys(g.coverage).length} / 7</strong>SCAMPER</div><div class="statsmall"><strong>${g.final?.quality||0} / 12</strong>Quality</div></div><h3 class="sectionSpacing">Mission Goals</h3>${Object.entries(labels).map(([k,label])=>`<div class="checkResult ${checks[k]?'resultGood':'resultBad'}"><b>${checks[k]?'✓':'○'}</b> ${label}</div>`).join('')}<h3 class="sectionSpacing">Ideas Generated</h3>${ideaList(g)}<div class="btnrow sectionSpacing">${isHost()?btn('export-json','Download JSON'):''}${isHost()?btn('export-csv','Download CSV','outline'):''}${isHost()?btn('print','Print Report / PDF','outline'):''}${S.demo?btn('new-demo','Start New Game','gold'):''}</div></div>`;
}
function render(){root.innerHTML=`<main class="shell">${header()}${S.mode==='home'?home():S.mode==='lobby'?lobby():S.mode==='result'?result():game()}${footer()}</main>`;syncTimer();}
function syncTimer(){const el=$('#timer');if(!el)return;const d=Number(el.dataset.deadline);const seconds=Math.max(0,Math.ceil((d-Date.now())/1000));el.textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;el.classList.toggle('expired',seconds===0);}
setInterval(syncTimer,1000);
function rand(max){const a=new Uint32Array(1);if(crypto?.getRandomValues){crypto.getRandomValues(a);return a[0]%max;}return Math.floor(Math.random()*max);}
function runDemo(kind,p){const g=S.room.game;const now=Date.now();
 if(kind==='ROLL')Core.roll(g,rand(3)+1,Content.cards,now,rand(10000));
 if(kind==='SUBMIT')Core.submitIdea(g,p.text,'local-host',now);
 if(kind==='ASSESS')Core.assessIdea(g,p,now);
 if(kind==='FUSE')Core.submitFusion(g,p.parentId,p.text,'local-host',now);
 if(kind==='ASSESS_FUSION')Core.assessFusion(g,Number(p.score),now);
 if(kind==='SKIP')Core.skip(g,now);
 if(kind==='FINISH')Core.finish(g,p,now);
 if(g.phase==='COMPLETED'){S.room.status='COMPLETED';S.mode='result';}
 S.hint=false;persistDemo();render();
}
async function gameAction(kind,payload={}){if(S.demo){try{runDemo(kind,payload);}catch(e){toast(e.message);}return;}if(!S.service){toast('Firebase connection not found');return;}await work(async()=>{await S.service.call('gameAction',{roomId:S.roomId,kind,payload,expectedVersion:S.room.game.revision,actionId:crypto.randomUUID()});});}
async function work(fn){if(S.busy)return;S.busy=true;try{await fn();}catch(e){console.warn(e);toast(e.message?.replace('Firebase: ','')||'Action failed');}finally{S.busy=false;render();}}
function download(filename,text,type){const blob=new Blob([text],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function exportRoom(format){if(!S.room)return;const g=S.room.game,slug=(g.missionId||'quest').replace(/[^a-z0-9-]/g,'');if(format==='json'){const safeGame=JSON.parse(JSON.stringify(g));delete safeGame.processedActions;for(const i of Object.values(safeGame.ideas||{})){delete i.uid;delete i.authorUid;}if(safeGame.pending)delete safeGame.pending.uid;if(safeGame.pendingFusion)delete safeGame.pendingFusion.uid;const counts={};for(const m of Object.values(S.room.members||{})){counts[m.teamId]=(counts[m.teamId]||0)+1;}download(`scamper-quest-${slug}.json`,JSON.stringify({exportedAt:new Date().toISOString(),mission:mission(g.missionId),game:safeGame,teamCounts:counts},null,2),'application/json');return;}
 const cell=s=>{let v=String(s??'');if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replaceAll('"','""')+'"';};
 const rows=[['ideaId','team','technique','idea','score','approved','parentIdeaIds','feedback'],...Object.values(g.ideas||{}).map(i=>[i.id,i.teamId,i.technique,i.text,i.score,i.approved,(i.parentIdeaIds||[]).join(';'),i.feedback||''])];download(`scamper-quest-${slug}-ideas.csv`,'\ufeff'+rows.map(row=>row.map(cell).join(',')).join('\r\n'),'text/csv;charset=utf-8');
}
async function handleClick(action,el){
 if(action==='home'){if(S.service&&!S.demo)S.service.stopRoom();S.room=null;S.roomId=null;S.mode='home';S.demo=false;S.sessionIsTeacher=false;render();return;}
 if(action==='quick-demo'){makeDemo();return;}
 if(action==='new-demo'){localStorage.removeItem(demoKey);S.mode='home';S.demo=false;S.room=null;render();return;}
 if(action==='resume-demo'){const r=demoExisting();if(!r){toast('No saved demo game found');return;}S.room=r;S.demo=true;S.sessionIsTeacher=true;S.mode=r.game.phase==='COMPLETED'?'result':'game';render();return;}
 if(action==='google')return work(()=>S.service.loginTeacher());
 if(action==='logout')return work(async()=>{S.service.stopRoom();await S.service.signOut();S.room=null;S.roomId=null;S.mode='home';S.sessionIsTeacher=false;});
 if(action==='copyuid')return navigator.clipboard.writeText(S.user.uid).then(()=>toast('UID copied')).catch(()=>toast(S.user.uid));
 if(action==='copycode')return navigator.clipboard.writeText(S.room.joinCode).then(()=>toast('Room code copied'));
 if(action==='copylink')return navigator.clipboard.writeText(location.origin+location.pathname+'?room='+S.room.joinCode).then(()=>toast('Room link copied'));
 if(action==='close')return work(async()=>{if(!confirm('Close this room?'))return;await S.service.call('closeRoom',{roomId:S.roomId});S.service.stopRoom();S.room=null;S.mode='home';S.roomId=null;});
 if(action==='start')return work(()=>S.service.call('startGame',{roomId:S.roomId}));
 if(action==='roll')return gameAction('ROLL');
 if(action==='skip'){if(confirm('Skip this turn without earning points?'))return gameAction('SKIP');return;}
 if(action==='hint'){S.hint=!S.hint;render();return;}
 if(action==='export-json')return exportRoom('json');
 if(action==='export-csv')return exportRoom('csv');
 if(action==='print')return window.print();
}
root.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;e.preventDefault();handleClick(el.dataset.act,el).catch(x=>toast(x.message));});
root.addEventListener('change',async e=>{const el=e.target.closest('select[data-member]');if(!el)return;await work(()=>S.service.call('assignTeam',{roomId:S.roomId,memberUid:el.dataset.member,teamId:Number(el.value)}));});
root.addEventListener('submit',async e=>{
 const form=e.target;if(!form.id)return;e.preventDefault();const d=new FormData(form),val=n=>d.get(n);
 if(form.id==='demoForm')return makeDemo({teams:Number(val('teams')),rounds:Number(val('rounds')),seconds:Number(val('seconds')),missionId:val('mission')});
 if(form.id==='createForm')return work(async()=>{const r=await S.service.call('createRoom',{title:val('title'),settings:{teamCount:Number(val('teams')),maxPlayers:Number(val('max')),rounds:Number(val('rounds')),turnSeconds:Number(val('seconds')),missionId:val('mission')}});S.joinCode=r.joinCode;S.sessionIsTeacher=true;subscribe(r.roomId);});
 if(form.id==='joinForm')return work(async()=>{await S.service.loginGuest();const r=await S.service.call('joinRoom',{code:String(val('code')).toUpperCase(),nickname:val('nickname')});S.sessionIsTeacher=false;subscribe(r.roomId);});
 if(form.id==='ideaForm')return gameAction('SUBMIT',{text:val('text')});
 if(form.id==='assessForm')return gameAction('ASSESS',{relevant:d.has('relevant'),scamper:d.has('scamper'),reason:d.has('reason'),feedback:val('feedback')});
 if(form.id==='fusionForm')return gameAction('FUSE',{parentId:val('parentId'),text:val('text')});
 if(form.id==='fusionAssessForm')return gameAction('ASSESS_FUSION',{score:Number(val('score'))});
 if(form.id==='finalForm')return gameAction('FINISH',{name:val('name'),description:val('description'),ratings:[0,1,2,3].map(i=>Number(val('rubric'+i)))});
});
async function init(){render();if(CONFIG.firebase){try{await createOnline(CONFIG,onlineObserver);}catch(e){S.onlineError='Failed to connect to Firebase: '+e.message;render();}}}
init();
