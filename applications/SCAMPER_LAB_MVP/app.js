'use strict';
(()=>{
const $=id=>document.getElementById(id), T=window.SCAM_TECH, DEFAULT=window.SCAM_DEFAULT_OBJECTS;
const KEYS={objects:'scamper-lab-objects-v2',settings:'scamper-lab-settings-v1',projects:'scamper-lab-projects-v1'};
const safeLoad=(key,fallback)=>{try{const v=JSON.parse(localStorage.getItem(key));return v===null?fallback:v}catch{return fallback}};

// อัปเกรดคลังโจทย์และเพิ่ม scenario / targetUser ถ้ายังไม่มี
let objects=safeLoad(KEYS.objects, null);
if(!Array.isArray(objects)||!objects.length){
  objects=DEFAULT.map(x=>({...x}));
  persist(KEYS.objects, objects);
} else {
  // ตรวจสอบว่าโจทย์เก่ามี field scenario หรือไม่ ถ้าไม่มีให้ sync จาก DEFAULT
  let updated=false;
  const defMap = new Map(DEFAULT.map(d=>[d.name, d]));
  objects = objects.map(o => {
    const match = defMap.get(o.name);
    if(match && (!o.scenario || !o.targetUser)){
      updated = true;
      return {...o, scenario: o.scenario || match.scenario, targetUser: o.targetUser || match.targetUser};
    }
    return o;
  });
  if(updated) persist(KEYS.objects, objects);
}

let settings={seconds:90,rounds:3,repeat:false,skip:true,examples:false,sound:false,teams:2,...safeLoad(KEYS.settings,{})};
let projects=safeLoad(KEYS.projects,[]);if(!Array.isArray(projects))projects=[];
let game={mode:'lab',team:1,object:null,techIndex:null,qIndex:0,rounds:[],used:[],edit:-1,teamResults:[],projectId:null,committed:false};
let remaining=90,timerInterval=null,spinAngle=0,isSpinning=false;

function persist(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{toast('พื้นที่จัดเก็บเต็ม โปรดสำรองข้อมูลแล้วลบบางรายการ');return false}}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').classList.remove('show'),2800)}
function page(name){clearInterval(timerInterval);timerInterval=null;document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id===name));scrollTo({top:0,behavior:'instant'});}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function save(){persist(KEYS.projects,projects)}
function ids(){return (globalThis.crypto?.randomUUID?.()||String(Date.now())+'-'+Math.random().toString(16).slice(2))}
function shuffle(arr){return arr[Math.floor(Math.random()*arr.length)]}

function displayChallenge(){
  const o=game.object;
  if(!o) return;
  $('objectEmoji').textContent=o.emoji||'💡';
  $('objectName').textContent=o.name;
  $('objectCat').textContent=o.category;
  $('objectProblem').textContent=o.problem;
  if($('objectScenario')) $('objectScenario').textContent=o.scenario||o.problem;
  if($('objectTargetUser')) $('objectTargetUser').textContent=o.targetUser||'ผู้ใช้งานทั่วไป';
  $('objectSelect').value=o.id;
}

function refreshChallengeSelect(){
  const cat=$('categorySelect').value;
  const categories=[...new Set(objects.map(o=>o.category))].sort();
  $('categorySelect').innerHTML='<option value="">ทุกหมวดหมู่งาน (สุ่มได้ทั้งหมด)</option>'+categories.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');
  if(categories.includes(cat))$('categorySelect').value=cat;
  $('objectSelect').innerHTML=objects.map(o=>`<option value="${esc(o.id)}">${esc(o.emoji)} ${esc(o.name)} (${esc(o.category)})</option>`).join('');
  if(!objects.some(o=>o.id===game.object?.id))game.object=objects[0];
  displayChallenge();
}

function chooseObject(quiet=false){
  let pool=objects.filter(o=>!$('categorySelect').value||o.category===$('categorySelect').value);
  if(!pool.length)pool=objects;
  const candidates=pool.filter(o=>o.id!==game.object?.id);
  game.object=shuffle(candidates.length?candidates:pool);
  displayChallenge();
  if(!quiet) toast(`สุ่มได้: ${game.object.emoji} ${game.object.name}`);
}

function start(mode){
  game={mode,team:1,object:objects[0],techIndex:null,qIndex:0,rounds:[],used:[],edit:-1,teamResults:[],projectId:null,committed:false};
  chooseObject(true);
  refreshChallengeSelect();
  page('challenge');
  toast(mode==='team'?'เริ่มจากทีมที่ 1':mode==='quick'?'Quick Spin: 1 เทคนิค':'Innovation Lab: พัฒนาไอเดียเป็นขั้นตอน');
}

// โหมดเล่นทันที: สุ่มโจทย์แล้วไปหน้าวงล้อทันที
function quickPlayImmediate(){
  game={mode:'lab',team:1,object:null,techIndex:null,qIndex:0,rounds:[],used:[],edit:-1,teamResults:[],projectId:null,committed:false};
  game.object = shuffle(objects);
  refreshChallengeSelect();
  nextWheel();
  toast(`สุ่มโจทย์สำเร็จ: ${game.object.emoji} ${game.object.name} พร้อมลุย!`);
}

function drawWheel(){
  const c=$('wheel'),ctx=c.getContext('2d'),cx=300,cy=300,r=276;
  ctx.clearRect(0,0,600,600);
  T.forEach((t,i)=>{
    const a=spinAngle+i*Math.PI*2/7-Math.PI/2,b=spinAngle+(i+1)*Math.PI*2/7-Math.PI/2;
    ctx.beginPath();
    ctx.moveTo(cx,cy);
    ctx.arc(cx,cy,r,a,b);
    ctx.closePath();
    ctx.fillStyle=t.color;
    ctx.fill();
    ctx.strokeStyle='#fff';
    ctx.lineWidth=5;
    ctx.stroke();
    const m=(a+b)/2;
    ctx.font='bold 67px sans-serif';
    ctx.fillStyle='white';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText(t.k,cx+179*Math.cos(m),cy+179*Math.sin(m));
  });
  ctx.beginPath();
  ctx.arc(cx,cy,83,0,Math.PI*2);
  ctx.fillStyle='#fff';
  ctx.fill();
  ctx.strokeStyle='#d9e7f5';
  ctx.lineWidth=5;
  ctx.stroke();
  ctx.font='bold 26px sans-serif';
  ctx.textAlign='center';
  ctx.fillStyle='#173b75';
  ctx.fillText('SCAMPER',cx,cy-11);
  ctx.fillText('LAB',cx,cy+24);
}

function selectTech(idx){
  game.techIndex=idx;
  game.qIndex=Math.floor(Math.random()*T[idx].qs.length);
  const t=T[idx];
  $('techLetter').textContent=t.k;
  $('techLetter').style.background=t.color;
  $('techName').textContent=t.en;
  $('techThai').textContent=t.th;
  $('techQuestion').textContent=t.qs[game.qIndex];
  $('toLab').disabled=false;
  $('wheelNote').textContent=`กำลังเลือกเทคนิค ${game.rounds.length+1} จาก ${game.mode==='quick'?1:settings.rounds}`;
}

function nextWheel(){
  game.techIndex=null;
  $('techLetter').textContent='?';
  $('techName').textContent='พร้อมหมุนวงล้อ';
  $('techThai').textContent='เลือกเทคนิคเพื่อรับคำถาม';
  $('techQuestion').textContent='หมุนวงล้อแล้วเริ่มคิดสิ่งใหม่';
  $('toLab').disabled=true;
  $('wheelObject').textContent=`${game.object.emoji} ${game.object.name} • ${game.object.problem}`;
  $('wheelNote').textContent=`รอบที่ ${game.rounds.length+1} / ${game.mode==='quick'?1:settings.rounds}`;
  const available=T.map((t,i)=>i).filter(i=>settings.repeat||!game.used.includes(i));
  $('techOptions').innerHTML=available.map(i=>`<button data-tech="${i}" aria-label="เลือก ${T[i].en}">${T[i].k}</button>`).join('');
  $('techOptions').classList.add('hidden');
  drawWheel();
  page('wheelPage');
}

function spin(){
  if(isSpinning)return;
  let allowed=T.map((_,i)=>i).filter(i=>settings.repeat||!game.used.includes(i));
  if(!allowed.length)allowed=T.map((_,i)=>i);
  const idx=shuffle(allowed);
  isSpinning=true;
  $('spinBtn').disabled=true;
  $('toLab').disabled=true;
  const start=spinAngle;
  const end=-((idx+.5)*2*Math.PI/7)+2*Math.PI*6;
  const delta=end-start;
  const began=performance.now();
  const duration=1700;
  function frame(now){
    const f=Math.min(1,(now-began)/duration),ease=1-Math.pow(1-f,3);
    spinAngle=start+delta*ease;
    drawWheel();
    if(f<1)requestAnimationFrame(frame);
    else{
      spinAngle%=2*Math.PI;
      isSpinning=false;
      $('spinBtn').disabled=false;
      selectTech(idx);
    }
  }
  requestAnimationFrame(frame);
}

function techDirect(idx){
  if(isSpinning)return;
  const target=-((idx+.5)*2*Math.PI/7);
  spinAngle=target;
  drawWheel();
  selectTech(idx);
  $('techOptions').classList.add('hidden');
}

function formatTime(s){return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`}
function timerDisplay(){
  $('timerText').textContent=formatTime(remaining);
  $('timerStart').textContent=timerInterval?'❚❚':'▶';
  $('timerText').style.color=remaining<=10?'#ffc9a0':'#fff';
}
function resetTimer(){clearInterval(timerInterval);timerInterval=null;remaining=Number(settings.seconds);timerDisplay()}
function tickTimer(){
  if(remaining>0){remaining--;timerDisplay()}
  if(remaining<=0){
    clearInterval(timerInterval);
    timerInterval=null;
    timerDisplay();
    toast('หมดเวลาคิดแล้ว สามารถบันทึกหรือขยายเวลาต่อได้');
    if(settings.sound){
      try{
        const ctx=new (window.AudioContext||window.webkitAudioContext)(),osc=ctx.createOscillator(),gain=ctx.createGain();
        osc.connect(gain);gain.connect(ctx.destination);osc.frequency.value=660;gain.gain.value=.05;osc.start();osc.stop(ctx.currentTime+.25);osc.onended=()=>ctx.close();
      }catch{}
    }
  }
}

function startLab(){
  game.committed=false;
  const t=T[game.techIndex];
  if(!t)return;
  game.edit=-1;
  $('labRoundText').textContent=`${game.mode==='team'?`ทีม ${game.team} • `:''}รอบที่ ${game.rounds.length+1} / ${game.mode==='quick'?1:settings.rounds}`;
  $('labObj').textContent=`${game.object.emoji} ${game.object.name}`;
  $('labProblem').textContent=game.object.problem;
  if($('labScenario')) $('labScenario').textContent=game.object.scenario||game.object.problem;
  $('labTechLetter').textContent=t.k;
  $('labTechName').textContent=`${t.en} — ${t.th}`;
  $('labPrompt').textContent=t.qs[game.qIndex];
  $('ideaTitle').value=game.rounds.at(-1)?.title||'';
  $('ideaText').value='';
  $('benefitText').value='';
  $('hintBox').classList.add('hidden');
  $('labValidation').textContent='';
  $('skipRound').style.display=settings.skip?'':'none';
  $('nextRound').classList.add('hidden');
  renderTimeline();
  resetTimer();
  page('labPage');
}

function renderTimeline(){
  const box=$('timelineItems');
  box.innerHTML=game.rounds.length?game.rounds.map((r,i)=>`<div class="timeline-item"><strong>${i+1}. ${esc(T[r.tech].k)} — ${esc(r.title||'ไม่มีชื่อ')}</strong><p>${esc(r.idea?.slice(0,115)||'(ข้าม)')}</p><button data-edit="${i}">แก้ไข</button></div>`).join(''):'<p class="muted sm">ยังไม่มีไอเดีย ลองคิดและบันทึกเป็นขั้นตอน</p>';
  $('progressText').textContent=`${game.rounds.length} รอบแล้ว`;
}

function roundSave(){
  if(game.committed&&game.edit<0){toast('บันทึกรอบนี้แล้ว ไปขั้นตอนถัดไปได้เลย');return}
  const idea=$('ideaText').value.trim(),title=$('ideaTitle').value.trim(),benefit=$('benefitText').value.trim();
  if(!idea){$('labValidation').textContent='กรุณาอธิบายไอเดียก่อนบันทึก';$('ideaText').focus();return}
  const r={tech:game.techIndex,question:T[game.techIndex].qs[game.qIndex],title,idea,benefit,skipped:false};
  if(game.edit>=0){game.rounds[game.edit]=r;game.edit=-1}else{game.rounds.push(r);game.used.push(game.techIndex)}
  game.committed=true;
  $('labValidation').textContent='✓ บันทึกแล้ว';
  $('nextRound').classList.toggle('hidden',game.rounds.length>=(game.mode==='quick'?1:Number(settings.rounds)));
  renderTimeline();
  toast('บันทึกไอเดียแล้ว');
  if(settings.examples){
    $('hintBox').textContent='ลองเปรียบเทียบกับวิธีแก้ปัญหาอื่น โดยพิจารณาผู้ใช้ วัสดุ และความเป็นไปได้';
    $('hintBox').classList.remove('hidden');
  }
}

function skipRound(){
  if(!settings.skip||game.committed)return;
  game.rounds.push({tech:game.techIndex,question:T[game.techIndex].qs[game.qIndex],title:'',idea:'',benefit:'',skipped:true});
  game.used.push(game.techIndex);
  game.committed=true;
  renderTimeline();
  $('nextRound').classList.toggle('hidden',game.rounds.length>=(game.mode==='quick'?1:Number(settings.rounds)));
  toast('ข้ามเทคนิคแล้ว');
}

function editRound(i){
  game.committed=false;
  const r=game.rounds[i];
  if(!r)return;
  game.edit=i;
  game.techIndex=r.tech;
  game.qIndex=Math.max(0,T[r.tech].qs.indexOf(r.question));
  $('labRoundText').textContent=`แก้ไขไอเดียรอบที่ ${i+1}`;
  $('labTechLetter').textContent=T[r.tech].k;
  $('labTechName').textContent=T[r.tech].en+' — '+T[r.tech].th;
  $('labPrompt').textContent=r.question;
  $('ideaTitle').value=r.title;
  $('ideaText').value=r.idea;
  $('benefitText').value=r.benefit;
  $('labValidation').textContent='กำลังแก้ไขรอบก่อนหน้า';
  $('nextRound').classList.add('hidden');
}

function currentProject(){
  return {
    id:game.projectId||ids(),
    createdAt:new Date().toISOString(),
    mode:game.mode,
    team:game.mode==='team'?game.team:null,
    object:{...game.object},
    rounds:game.rounds.map(r=>({...r})),
    reflection:$('reflection').value.trim()
  };
}

function pitch(){
  if(!game.rounds.length){toast('กรุณาบันทึกไอเดียอย่างน้อยหนึ่งรอบ');return}
  resetTimer();
  const p=currentProject();
  $('pitchCard').innerHTML=projectHTML(p);
  $('reflection').value='';
  page('pitchPage');
}

function projectHTML(p){
  const valid=p.rounds.filter(r=>!r.skipped&&r.idea);
  return `<div class="eyebrow">${p.mode==='team'?'TEAM '+p.team:p.mode==='quick'?'QUICK SPIN':'INNOVATION LAB'}</div>
  <h2>${esc(p.object.emoji)} ${esc(valid.at(-1)?.title||p.object.name)}</h2>
  <p><b>สิ่งของตั้งต้น:</b> ${esc(p.object.name)} — ${esc(p.object.problem)}</p>
  ${p.object.scenario?`<p class="scenario-recap"><b>📍 สถานการณ์:</b> ${esc(p.object.scenario)}</p>`:''}
  <h3>เส้นทางพัฒนาไอเดีย</h3>
  ${p.rounds.map((r,i)=>`<div class="round-recap"><strong>${i+1}. ${esc(T[r.tech]?.k)} — ${esc(T[r.tech]?.th)}</strong><p>${r.skipped?'(ข้ามเทคนิคนี้)':esc(r.idea)}</p>${r.benefit?`<p><b>ประโยชน์:</b> ${esc(r.benefit)}</p>`:''}</div>`).join('')}
  ${p.reflection?`<p><b>สะท้อนผล:</b> ${esc(p.reflection)}</p>`:''}`;
}

function saveProject(){
  const p=currentProject();
  const at=projects.findIndex(x=>x.id===p.id);
  if(at>=0)projects[at]=p;else projects.unshift(p);
  game.projectId=p.id;
  save();
  toast('บันทึกผลงานแล้ว');
  if(game.mode==='team'&&game.team<Number(settings.teams)){
    game.team++;
    game.rounds=[];
    game.used=[];
    game.projectId=null;
    game.techIndex=null;
    game.edit=-1;
    game.object=objects[0];
    refreshChallengeSelect();
    page('challenge');
    toast(`เริ่มภารกิจของทีมที่ ${game.team}`);
  }else{
    gallery();
  }
}

function gallery(){
  const root=$('galleryGrid');
  root.innerHTML=projects.length?projects.map(p=>{
    const valid=p.rounds.filter(r=>!r.skipped&&r.idea);
    return `<article class="gallery-card">
      <div class="gemoji">${esc(p.object.emoji)}</div>
      <h3>${esc(valid.at(-1)?.title||p.object.name)}</h3>
      <p>${esc(p.object.name)} · ${esc(p.mode==='team'?`ทีม ${p.team}`:p.mode)} · ${new Date(p.createdAt).toLocaleDateString('th-TH')}</p>
      <span class="pill">${p.rounds.map(r=>esc(T[r.tech]?.k)).join(' · ')}</span>
      <div class="button-row">
        <button class="btn secondary" data-view="${esc(p.id)}">ดู</button>
        <button class="btn secondary" data-png="${esc(p.id)}">PNG</button>
        <button class="btn secondary" data-pdf="${esc(p.id)}">PDF</button>
        <button class="btn danger" data-delete="${esc(p.id)}">ลบ</button>
      </div>
    </article>`;
  }).join(''):'<div class="panel"><h3>ยังไม่มีผลงาน</h3><p>เริ่มเกมแล้วบันทึกไอเดียเพื่อให้ปรากฏที่นี่</p></div>';
  page('galleryPage');
}

function download(name,blob){
  const a=document.createElement('a'),url=URL.createObjectURL(blob);
  a.href=url;
  a.download=name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

function getProject(id){return projects.find(p=>p.id===id)}
function wrapCanvas(ctx,txt,x,y,width,lineHeight){
  const words=Array.from(txt);
  let line='',yy=y;
  for(const c of words){
    if(ctx.measureText(line+c).width>width&&line){
      ctx.fillText(line,x,yy);
      line=c;
      yy+=lineHeight;
    } else line+=c;
  }
  if(line){ctx.fillText(line,x,yy);yy+=lineHeight}
  return yy;
}

function exportPNG(p){
  if(!p)return;
  const c=document.createElement('canvas');
  c.width=1200;
  c.height=Math.max(750,430+p.rounds.reduce((a,r)=>a+Math.max(125,Math.ceil((r.idea||'').length/44)*43+90),0));
  const ctx=c.getContext('2d');
  ctx.fillStyle='#f7fbff';
  ctx.fillRect(0,0,c.width,c.height);
  ctx.fillStyle='#102b52';
  ctx.fillRect(0,0,1200,155);
  ctx.fillStyle='#fff';
  ctx.font='bold 50px Tahoma,sans-serif';
  ctx.fillText('SCAMPER LAB',65,75);
  ctx.font='30px Tahoma,sans-serif';
  ctx.fillText('Innovation Idea Card',65,122);
  let y=220;
  ctx.fillStyle='#153d67';
  ctx.font='bold 38px Tahoma,sans-serif';
  y=wrapCanvas(ctx,p.rounds.filter(r=>r.idea).at(-1)?.title||p.object.name,65,y,1065,48)+18;
  ctx.font='26px Tahoma,sans-serif';
  y=wrapCanvas(ctx,'โจทย์: '+p.object.name+' — '+p.object.problem,65,y,1065,38)+28;
  p.rounds.forEach((r,i)=>{
    ctx.fillStyle='#1b76be';
    ctx.font='bold 27px Tahoma,sans-serif';
    ctx.fillText(`${i+1}. ${T[r.tech].k} — ${T[r.tech].en}`,65,y);
    y+=43;
    ctx.fillStyle='#243e5c';
    ctx.font='25px Tahoma,sans-serif';
    y=wrapCanvas(ctx,r.idea||'(ข้าม)',65,y,1050,38)+25;
    if(r.benefit)y=wrapCanvas(ctx,'ประโยชน์: '+r.benefit,65,y,1050,38)+15;
    y+=30;
  });
  if(p.reflection){
    ctx.fillStyle='#243e5c';
    ctx.font='25px Tahoma,sans-serif';
    wrapCanvas(ctx,'สะท้อนผล: '+p.reflection,65,y,1050,38);
  }
  ctx.fillStyle='#7792ad';
  ctx.font='20px sans-serif';
  ctx.fillText('SCAMPER LAB • Create · Improve · Reflect',65,c.height-30);
  c.toBlob(b=>b?download('scamper-idea-'+p.id.slice(0,8)+'.png',b):toast('ไม่สามารถสร้างไฟล์ PNG ได้'),'image/png');
}

function exportPDF(p){
  if(!p)return;
  const w=window.open('','_blank');
  if(!w){toast('เบราว์เซอร์บล็อกหน้าต่าง PDF โปรดอนุญาต popup');return}
  w.document.write(`<!doctype html><html lang="th"><head><meta charset="utf-8"><title>SCAMPER LAB — ${esc(p.object.name)}</title><style>body{font-family:Tahoma,Arial,sans-serif;color:#163453;margin:35px;line-height:1.7}h1{color:#1478d4}h2{font-size:24px}.round-recap{padding:14px;border:1px solid #dce6f1;margin:12px 0;border-radius:8px;break-inside:avoid}button{padding:12px 18px;background:#1478d4;color:white;border:0;border-radius:8px;font-weight:bold}@media print{button{display:none}body{margin:15mm}}</style></head><body><button onclick="window.print()">พิมพ์ / Save as PDF</button><h1>SCAMPER LAB</h1>${projectHTML(p)}<p>เลือก Print → Save as PDF เพื่อบันทึกไฟล์</p></body></html>`);
  w.document.close();
  w.focus();
}

function showProject(p){
  if(!p)return;
  const w=window.open('','_blank');
  if(!w){toast('เบราว์เซอร์บล็อกหน้าต่างใหม่');return}
  w.document.write(`<!doctype html><html lang="th"><head><meta charset="utf-8"><title>SCAMPER LAB</title><style>body{font-family:Tahoma,Arial,sans-serif;max-width:800px;padding:30px;margin:auto;color:#193957;line-height:1.7}.round-recap{background:#f2f8ff;padding:14px;border-radius:10px;margin:10px 0}</style></head><body><h1>SCAMPER LAB</h1>${projectHTML(p)}</body></html>`);
  w.document.close();
}

function setupSettings(){
  $('settingTime').value=settings.seconds;
  $('settingRounds').value=settings.rounds;
  $('settingRepeat').checked=settings.repeat;
  $('settingSkip').checked=settings.skip;
  $('settingExamples').checked=settings.examples;
  $('settingSound').checked=settings.sound;
  $('settingTeams').value=settings.teams;
  refreshEditSelect();
  page('settingsPage');
}

function refreshEditSelect(){
  if(!objects.length)return;
  $('challengeCount').textContent=objects.length+' โจทย์';
  $('editSelect').innerHTML=objects.map(o=>`<option value="${esc(o.id)}">${esc(o.emoji)} ${esc(o.name)}</option>`).join('');
  fillEditor(objects[0]);
}

function fillEditor(o){
  if(!o)return;
  $('editSelect').value=o.id;
  $('editName').value=o.name;
  $('editEmoji').value=o.emoji;
  $('editCategory').value=o.category;
  $('editProblem').value=o.problem;
  if($('editScenario')) $('editScenario').value=o.scenario||'';
  if($('editTargetUser')) $('editTargetUser').value=o.targetUser||'';
}

function validObject(o){
  return o&&typeof o.name==='string'&&o.name.trim()&&typeof o.problem==='string'&&o.problem.trim()&&typeof o.category==='string'&&o.category.trim()&&typeof o.emoji==='string';
}

function importData(file,fn){
  if(!file)return;
  const reader=new FileReader();
  reader.onload=()=>{try{fn(JSON.parse(reader.result))}catch(e){toast('นำเข้าไม่ได้: รูปแบบ JSON ไม่ถูกต้อง')}};
  reader.readAsText(file);
}

function initEvents(){
  document.querySelectorAll('[data-mode]').forEach(el=>el.addEventListener('click',()=>start(el.dataset.mode)));
  if($('quickRandomPlay')) $('quickRandomPlay').onclick=quickPlayImmediate;
  if($('quickStartFromChallenge')) $('quickStartFromChallenge').onclick=()=>{
    chooseObject(true);
    nextWheel();
    toast(`เริ่มหมุนวงล้อกับ ${game.object.emoji} ${game.object.name}`);
  };

  $('brand').onclick=e=>{e.preventDefault();page('home')};
  $('galleryHome').onclick=gallery;
  $('helpBtn').onclick=()=>page('helpPage');
  $('settingsBtn').onclick=setupSettings;
  document.querySelectorAll('.homeLink').forEach(b=>b.onclick=()=>page('home'));
  $('homeFromGallery').onclick=()=>page('home');
  $('fullBtn').onclick=()=>{
    if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>toast('Fullscreen ไม่พร้อมใช้งาน'));
    else document.exitFullscreen?.();
  };
  $('objectSelect').onchange=e=>{
    game.object=objects.find(o=>o.id===e.target.value)||objects[0];
    displayChallenge();
  };
  $('categorySelect').onchange=()=>{
    chooseObject(true);
  };
  $('randomObj').onclick=()=>chooseObject(false);
  $('challengeNext').onclick=nextWheel;
  $('spinBtn').onclick=spin;
  $('chooseTechBtn').onclick=()=>$('techOptions').classList.toggle('hidden');
  $('techOptions').onclick=e=>{const b=e.target.closest('[data-tech]');if(b)techDirect(Number(b.dataset.tech))};
  $('newQuestion').onclick=()=>{
    if(game.techIndex===null)return;
    game.qIndex=(game.qIndex+1)%T[game.techIndex].qs.length;
    selectQuestion();
  };
  $('toLab').onclick=startLab;
  $('timerStart').onclick=()=>{
    if(timerInterval){
      clearInterval(timerInterval);
      timerInterval=null;
    }else{
      if(remaining<=0)remaining=Number(settings.seconds);
      timerInterval=setInterval(tickTimer,1000);
    }
    timerDisplay();
  };
  $('timerReset').onclick=resetTimer;
  $('hintBtn').onclick=()=>{
    const t=T[game.techIndex];
    $('hintBox').textContent=t.hint;
    $('hintBox').classList.toggle('hidden');
  };
  $('saveRound').onclick=roundSave;
  $('skipRound').onclick=skipRound;
  $('nextRound').onclick=nextWheel;
  $('goPitch').onclick=pitch;
  $('timelineItems').onclick=e=>{const b=e.target.closest('[data-edit]');if(b)editRound(Number(b.dataset.edit))};
  $('pitchBack').onclick=()=>{renderTimeline();page('labPage')};
  $('saveProject').onclick=saveProject;
  $('galleryGrid').onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const d=b.dataset;
    if(d.view)showProject(getProject(d.view));
    if(d.png)exportPNG(getProject(d.png));
    if(d.pdf)exportPDF(getProject(d.pdf));
    if(d.delete&&confirm('ลบผลงานนี้หรือไม่?')){
      projects=projects.filter(p=>p.id!==d.delete);
      save();
      gallery();
    }
  };

  $('saveSettings').onclick=()=>{
    settings={
      seconds:+$('settingTime').value,
      rounds:+$('settingRounds').value,
      repeat:$('settingRepeat').checked,
      skip:$('settingSkip').checked,
      examples:$('settingExamples').checked,
      sound:$('settingSound').checked,
      teams:+$('settingTeams').value
    };
    persist(KEYS.settings,settings);
    toast('บันทึกการตั้งค่าแล้ว');
  };

  $('editSelect').onchange=e=>fillEditor(objects.find(o=>o.id===e.target.value));
  $('newObject').onclick=()=>{
    $('editSelect').value='';
    $('editName').value='';
    $('editEmoji').value='💡';
    $('editCategory').value='กำหนดเอง';
    $('editProblem').value='';
    if($('editScenario')) $('editScenario').value='';
    if($('editTargetUser')) $('editTargetUser').value='';
    $('editName').focus();
  };
  $('saveObject').onclick=()=>{
    const o={
      id:$('editSelect').value||ids(),
      name:$('editName').value.trim(),
      emoji:$('editEmoji').value.trim()||'💡',
      category:$('editCategory').value.trim(),
      problem:$('editProblem').value.trim(),
      scenario:($('editScenario')?.value||'').trim()||$('editProblem').value.trim(),
      targetUser:($('editTargetUser')?.value||'').trim()||'ผู้ใช้งานทั่วไป'
    };
    if(!validObject(o)){toast('กรุณาระบุชื่อ หมวด และปัญหาให้ครบ');return}
    const idx=objects.findIndex(x=>x.id===o.id);
    if(idx>=0)objects[idx]=o;else objects.push(o);
    persist(KEYS.objects,objects);
    refreshEditSelect();
    fillEditor(o);
    toast('บันทึกโจทย์แล้ว');
  };
  $('deleteObject').onclick=()=>{
    if(objects.length<=1){toast('ต้องเหลือโจทย์อย่างน้อยหนึ่งรายการ');return}
    if(confirm('ลบโจทย์นี้หรือไม่?')){
      objects=objects.filter(o=>o.id!==$('editSelect').value);
      persist(KEYS.objects,objects);
      refreshEditSelect();
      toast('ลบโจทย์แล้ว');
    }
  };
  $('restoreChallenges').onclick=()=>{
    if(confirm('คืนค่าโจทย์เริ่มต้นทั้งหมด? การแก้ไขโจทย์ปัจจุบันจะถูกแทนที่ด้วยชุดโจทย์มาตรฐาน 60 รายการ')){
      objects=DEFAULT.map(x=>({...x}));
      persist(KEYS.objects,objects);
      refreshEditSelect();
      toast('คืนค่าคลังโจทย์ 60 รายการพร้อมสถานการณ์แล้ว');
    }
  };
  $('exportChallenges').onclick=()=>download('scamper-challenges.json',new Blob([JSON.stringify(objects,null,2)],{type:'application/json'}));
  $('importChallenges').onclick=()=>$('challengeFile').click();
  $('challengeFile').onchange=e=>importData(e.target.files[0],v=>{
    if(!Array.isArray(v)||!v.length||v.length>1000||!v.every(validObject))throw Error('Invalid objects');
    const names=new Set();
    objects=v.map(o=>{
      let id=String(o.id||ids());
      while(names.has(id))id=ids();
      names.add(id);
      return {
        id,
        name:o.name.slice(0,75),
        emoji:o.emoji.slice(0,8),
        category:o.category.slice(0,55),
        problem:o.problem.slice(0,500),
        scenario:(o.scenario||o.problem).slice(0,500),
        targetUser:(o.targetUser||'ผู้ใช้งานทั่วไป').slice(0,50)
      };
    });
    persist(KEYS.objects,objects);
    refreshEditSelect();
    toast('นำเข้าคลังโจทย์สำเร็จ');
  });
  $('exportJSON').onclick=()=>download('scamper-projects.json',new Blob([JSON.stringify(projects,null,2)],{type:'application/json'}));
  $('importJSON').onclick=()=>$('importJSONFile').click();
  $('importJSONFile').onchange=e=>importData(e.target.files[0],v=>{
    if(!Array.isArray(v)||v.length>2000||!v.every(p=>p&&p.object&&typeof p.object.name==='string'&&Array.isArray(p.rounds)&&p.rounds.every(r=>Number.isInteger(r.tech)&&r.tech>=0&&r.tech<7)))throw Error('Invalid projects');
    const idsExisting=new Set(projects.map(p=>p.id));
    let count=0;
    for(const p of v){
      if(!idsExisting.has(p.id)){
        projects.push(p);
        idsExisting.add(p.id);
        count++;
      }
    }
    save();
    gallery();
    toast('นำเข้าสำเร็จ '+count+' ผลงาน');
  });
}

function selectQuestion(){
  const t=T[game.techIndex];
  $('techQuestion').textContent=t.qs[game.qIndex];
}

function init(){
  initEvents();
  $('helpTech').innerHTML=T.map(t=>`<div class="help-card"><b style="color:${t.color}">${t.k}</b><h3>${esc(t.en)}</h3><p><strong>${esc(t.th)}</strong></p><p>${esc(t.qs[0])}</p></div>`).join('');
  game.object=objects[0];
  refreshChallengeSelect();
  drawWheel();
  resetTimer();
}

init();
})();
