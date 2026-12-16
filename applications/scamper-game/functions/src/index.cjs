'use strict';
const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {setGlobalOptions}=require('firebase-functions/v2');
const admin=require('firebase-admin');
const crypto=require('node:crypto');
const Core=require('./game-core.cjs');
const CONTENT=require('./content.cjs');
const {roomCode,cleanName,validCode,normalizeSettings,isAuthorizedTeacher,membershipCount}=require('./validation.cjs');
admin.initializeApp();const db=admin.database();
setGlobalOptions({region:process.env.FUNCTIONS_REGION||'asia-southeast1',maxInstances:5,memory:'256MiB',timeoutSeconds:30});
const opts={enforceAppCheck:process.env.ENFORCE_APPCHECK==='true' && process.env.FUNCTIONS_EMULATOR!=='true'};
const fail=(code,msg)=>{throw new HttpsError(code,msg)};
const uidOf=(request)=>request.auth?.uid||fail('unauthenticated','กรุณาเข้าสู่ระบบ');
const timestamp=()=>Date.now();
function error(e){if(e instanceof HttpsError)throw e;const bad={INVALID_NAME:'ชื่อไม่ถูกต้อง',INVALID_CODE:'รหัสห้องไม่ถูกต้อง',INVALID_SETTINGS:'การตั้งค่าไม่ถูกต้อง',NOT_READY:'ยังไม่พร้อมทอย',NOT_CHALLENGE:'ไม่ได้อยู่ในขั้นตอบคำถาม',NOT_ASSESSMENT:'ไม่สามารถให้คะแนนตอนนี้',NOT_COLLABORATION:'ยังไม่ถึงขั้นต่อยอด',NOT_FUSION_REVIEW:'ไม่สามารถประเมินการต่อยอดตอนนี้',NOT_FINAL:'ยังไม่ถึง Final Innovation',INVALID_IDEA:'คำตอบต้องยาว 8–2000 ตัวอักษร',INVALID_FINAL:'กรุณากรอกชื่อและคำอธิบายผลงานให้ครบ',INVALID_RUBRIC:'กรุณาให้คะแนน 0–3 ทุกด้าน',NO_CARDS:'ไม่พบการ์ด',PARENT_NOT_FOUND:'ไม่พบแนวคิดต้นทาง',CANNOT_SKIP:'ไม่สามารถข้ามขั้นตอนนี้'};if(bad[e.message])fail('failed-precondition',bad[e.message]);console.error(e);fail('internal','เกิดข้อผิดพลาดของระบบ');}
async function teacher(uid){const a=(await db.ref(`teacherAccess/${uid}`).get()).val();if(!isAuthorizedTeacher(a))fail('permission-denied','บัญชีนี้ยังไม่ได้รับสิทธิ์ครู');}
async function host(roomId,uid){const s=await db.ref(`rooms/${roomId}`).get();if(!s.exists())fail('not-found','ไม่พบห้อง');if(s.val().hostUid!==uid)fail('permission-denied','ต้องเป็นครูเจ้าของห้อง');return s.val();}
function roomIdOf(v){const s=String(v||'');if(!/^[-\w]{10,128}$/.test(s))fail('invalid-argument','รหัสอ้างอิงห้องไม่ถูกต้อง');return s;}
async function limiter(uid,kind,cap=10){const now=timestamp(),ref=db.ref(`requestLimits/${kind}/${uid}`);const x=await ref.transaction(v=>{if(!v||now-v.start>60000)return {start:now,count:1};return {start:v.start,count:v.count+1};},undefined,false);if(x.snapshot.val().count>cap)fail('resource-exhausted','ส่งคำขอบ่อยเกินไป กรุณาลองใหม่ในภายหลัง');}
exports.createRoom=onCall(opts,async request=>{try{
 const uid=uidOf(request);if(request.auth.token.firebase?.sign_in_provider==='anonymous')fail('permission-denied','ครูต้องใช้ Google Login');await teacher(uid);await limiter(uid,'create',4);
 const settings=normalizeSettings(request.data?.settings||{});const title=cleanName(request.data?.title||'SCAMPER QUEST',80);const now=timestamp();
 const existing=(await db.ref('rooms').orderByChild('hostUid').equalTo(uid).get()).val()||{};
 if(Object.values(existing).some(r=>['LOBBY','PLAYING'].includes(r.status)&&r.expiresAt>now))fail('failed-precondition','ยังมีห้องเปิดอยู่ กรุณาปิดห้องก่อน');
 const roomId=db.ref('rooms').push().key;let code,ok=false;
 for(let i=0;i<12;i++){code=roomCode();const tx=await db.ref(`roomCodes/${code}`).transaction(v=>v===null?{roomId,createdAt:now}:undefined,undefined,false);if(tx.committed){ok=true;break;}}
 if(!ok)fail('resource-exhausted','สร้างรหัสห้องไม่สำเร็จ');
 try{await db.ref().update({[`rooms/${roomId}`]:{title,hostUid:uid,joinCode:code,settings,status:'LOBBY',createdAt:now,expiresAt:now+48*3600000,members:{},game:null},[`userRoomIndex/${uid}`]:roomId});}
 catch(e){await db.ref(`roomCodes/${code}`).remove();throw e;}
 return {roomId,joinCode:code};
 }catch(e){error(e)}});
exports.joinRoom=onCall(opts,async request=>{try{
 const uid=uidOf(request),code=validCode(request.data?.code),nickname=cleanName(request.data?.nickname);
 if(request.auth.token.firebase?.sign_in_provider!=='anonymous')fail('permission-denied','นักเรียนเข้าร่วมด้วย Guest Session');
 await limiter(uid,'join',8);
 const codeData=(await db.ref(`roomCodes/${code}`).get()).val();if(!codeData?.roomId)fail('not-found','ไม่พบรหัสห้อง');
 const roomId=codeData.roomId;let issue='';const now=timestamp();
 const tx=await db.ref(`rooms/${roomId}`).transaction(room=>{
  if(!room||room.status==='CLOSED'||room.expiresAt<now){issue='CLOSED';return;}
  const members=room.members||{};
  if(members[uid])return room; // authenticated session is allowed to rejoin a playing room
  if(room.status!=='LOBBY'){issue='PLAYING';return;}
  if(membershipCount(members)>=room.settings.maxPlayers){issue='FULL';return;}
  if(Object.values(members).some(x=>x.nickname.toLowerCase()===nickname.toLowerCase())){issue='NICKNAME';return;}
  room.members=members;room.members[uid]={nickname,teamId:'',joinedAt:now};return room;
 },undefined,false);
 if(!tx.committed)fail('failed-precondition',{CLOSED:'ห้องปิดแล้ว',PLAYING:'เกมเริ่มแล้ว ไม่รับสมาชิกใหม่',FULL:'ห้องเต็ม',NICKNAME:'ชื่อเล่นนี้ถูกใช้แล้ว'}[issue]||'เข้าห้องไม่สำเร็จ');
 await db.ref(`userRoomIndex/${uid}`).set(roomId);
 return {roomId,joinCode:code,role:'student'};
 }catch(e){error(e)}});
exports.resumeRoom=onCall(opts,async request=>{try{
 const uid=uidOf(request),specified=request.data?.roomId;
 const roomId=specified?roomIdOf(specified):(await db.ref(`userRoomIndex/${uid}`).get()).val();if(!roomId)return {found:false};
 const room=(await db.ref(`rooms/${roomId}`).get()).val();if(!room||room.expiresAt<timestamp()||room.status==='CLOSED'||(room.hostUid!==uid&&!room.members?.[uid]))return {found:false};
 return {found:true,roomId,joinCode:room.hostUid===uid?room.joinCode:undefined,role:room.hostUid===uid?'teacher':'student'};
 }catch(e){error(e)}});
exports.assignTeam=onCall(opts,async request=>{try{
 const uid=uidOf(request),roomId=roomIdOf(request.data?.roomId),memberUid=String(request.data?.memberUid||''),teamId=Number(request.data?.teamId);
 await host(roomId,uid);if(!/^[-\w]{4,128}$/.test(memberUid)||!Number.isInteger(teamId))fail('invalid-argument','ข้อมูลทีมไม่ถูกต้อง');
 let issue='';const tx=await db.ref(`rooms/${roomId}`).transaction(room=>{if(!room||room.status!=='LOBBY'){issue='NOT_LOBBY';return;}if(room.hostUid!==uid||!room.members?.[memberUid]){issue='NOT_MEMBER';return;}if(teamId<0||teamId>room.settings.teamCount){issue='INVALID_TEAM';return;}room.members[memberUid].teamId=teamId?String(teamId):'';return room;},undefined,false);
 if(!tx.committed)fail('failed-precondition',issue||'จัดทีมไม่สำเร็จ');return {ok:true};
 }catch(e){error(e)}});
exports.startGame=onCall(opts,async request=>{try{
 const uid=uidOf(request),roomId=roomIdOf(request.data?.roomId);await host(roomId,uid);
 let issue='';const now=timestamp();const tx=await db.ref(`rooms/${roomId}`).transaction(room=>{
  if(!room||room.status!=='LOBBY'){issue='NOT_LOBBY';return;}
  const members=Object.values(room.members||{});if(members.length<2||members.some(x=>!x.teamId)){issue='ASSIGN_TEAMS';return;}
  const teamIds=new Set(members.map(x=>x.teamId));if(teamIds.size!==room.settings.teamCount){issue='TEAMS_INCOMPLETE';return;}
  room.status='PLAYING';room.game=Core.createGame(room.settings,now);room.startedAt=now;return room;
 },undefined,false);
 if(!tx.committed)fail('failed-precondition',{ASSIGN_TEAMS:'กรุณาจัดทีมให้ผู้เล่นทุกคน',TEAMS_INCOMPLETE:'ทุกทีมต้องมีผู้เล่นอย่างน้อยหนึ่งคน'}[issue]||'เริ่มเกมไม่สำเร็จ');return {ok:true};
 }catch(e){error(e)}});
exports.gameAction=onCall(opts,async request=>{try{
 const uid=uidOf(request),data=request.data||{},roomId=roomIdOf(data.roomId),kind=String(data.kind||''),actionId=String(data.actionId||''),p=data.payload||{};
 if(!/^[a-z0-9-]{12,80}$/i.test(actionId))fail('invalid-argument','Action ID ไม่ถูกต้อง');
 const kinds=['ROLL','SUBMIT','ASSESS','FUSE','ASSESS_FUSION','SKIP','FINISH'];if(!kinds.includes(kind))fail('invalid-argument','คำสั่งไม่ถูกต้อง');
 await limiter(uid,'game',90);
 const now=timestamp();let issue='';const dice=kind==='ROLL'?crypto.randomInt(1,4):null;const pick=kind==='ROLL'?crypto.randomInt(0,1000000):null;
 const tx=await db.ref(`rooms/${roomId}`).transaction(room=>{
  if(!room||room.status!=='PLAYING'||!room.game){issue='NOT_PLAYING';return;}
  const isTeacher=room.hostUid===uid,member=room.members?.[uid];if(!isTeacher&&!member){issue='NOT_MEMBER';return;}
  if(room.game.processedActions?.[actionId]){if(room.game.processedActions[actionId]===uid)return room;issue='ACTION_REUSED';return;}
  if(data.expectedVersion!==undefined&&data.expectedVersion!==room.game.revision){issue='STALE_STATE';return;}
  const canTeam=isTeacher||member?.teamId===room.game.activeTeamId;
  if(['ASSESS','ASSESS_FUSION','SKIP','FINISH'].includes(kind)&&!isTeacher){issue='TEACHER_ONLY';return;}
  if(['ROLL','SUBMIT','FUSE'].includes(kind)&&!canTeam){issue='NOT_YOUR_TURN';return;}
  try{
   if(kind==='ROLL')Core.roll(room.game,dice,CONTENT.cards,now,pick);
   if(kind==='SUBMIT')Core.submitIdea(room.game,p.text,uid,now);
   if(kind==='ASSESS')Core.assessIdea(room.game,p,now);
   if(kind==='FUSE')Core.submitFusion(room.game,p.parentId,p.text,uid,now);
   if(kind==='ASSESS_FUSION')Core.assessFusion(room.game,Number(p.score),now);
   if(kind==='SKIP')Core.skip(room.game,now);
   if(kind==='FINISH')Core.finish(room.game,p,now);
  }catch(e){issue=e.message;return;}
  room.game.processedActions=room.game.processedActions||{};
  room.game.processedActions[actionId]=uid;
  const keys=Object.keys(room.game.processedActions);if(keys.length>90)for(const old of keys.slice(0,keys.length-90))delete room.game.processedActions[old];
  if(room.game.phase==='COMPLETED')room.status='COMPLETED';
  return room;
 },undefined,false);
 if(!tx.committed)fail('failed-precondition',issue||'คำสั่งไม่สำเร็จ');
 return {ok:true,phase:tx.snapshot.val()?.game?.phase,version:tx.snapshot.val()?.game?.revision};
 }catch(e){error(e)}});
exports.closeRoom=onCall(opts,async request=>{try{
 const uid=uidOf(request),roomId=roomIdOf(request.data?.roomId);const room=await host(roomId,uid);await db.ref(`rooms/${roomId}/status`).set('CLOSED');if(room.joinCode)await db.ref(`roomCodes/${room.joinCode}`).remove();return {ok:true};
 }catch(e){error(e)}});
