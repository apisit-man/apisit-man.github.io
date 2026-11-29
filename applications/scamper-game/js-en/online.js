// Firebase SDK is loaded only when config.js contains an actual Firebase Web config.
// Online play requires internet and deployed Firebase Callable Functions.
const CDN='https://www.gstatic.com/firebasejs/12.4.0/';
let handle=null;
export async function createOnline(config,observer){
 if(!config?.firebase?.apiKey||!config?.firebase?.projectId||!config?.firebase?.databaseURL)throw Error('Firebase Web Configuration not found');
 if(handle)return handle;
 const [a,u,d,f]=await Promise.all([import(CDN+'firebase-app.js'),import(CDN+'firebase-auth.js'),import(CDN+'firebase-database.js'),import(CDN+'firebase-functions.js')]);
 const app=a.initializeApp(config.firebase);const auth=u.getAuth(app);const db=d.getDatabase(app),fn=f.getFunctions(app,config.functionsRegion||'asia-southeast1');
 if(config.appCheckSiteKey){const ac=await import(CDN+'firebase-app-check.js');ac.initializeAppCheck(app,{provider:new ac.ReCaptchaEnterpriseProvider(config.appCheckSiteKey),isTokenAutoRefreshEnabled:true});}
 const call=(name,data={})=>f.httpsCallable(fn,name)(data).then(x=>x.data);
 let roomUnsub=null,presenceUnsub=null,presenceViewUnsub=null,presenceId=null;
 function stopRoom(){roomUnsub?.();roomUnsub=null;presenceUnsub?.();presenceUnsub=null;presenceViewUnsub?.();presenceViewUnsub=null;if(presenceId&&auth.currentUser){d.remove(d.ref(db,`presence/${presenceId}/${auth.currentUser.uid}`)).catch(()=>{});}presenceId=null;}
 function listen(roomId,onRoom){roomUnsub?.();roomUnsub=d.onValue(d.ref(db,`rooms/${roomId}`),s=>onRoom(s.val()),e=>onRoom(null,e));}
 function watchPresence(roomId,onPresence){presenceViewUnsub?.();const r=d.ref(db,`presence/${roomId}`);presenceViewUnsub=d.onValue(r,s=>onPresence(s.val()||{}),()=>onPresence({}));return presenceViewUnsub;}
 function connectPresence(roomId){
  presenceUnsub?.();presenceId=roomId;
  presenceUnsub=d.onValue(d.ref(db,'.info/connected'),async snap=>{
   const user=auth.currentUser;if(!snap.val()||!user||presenceId!==roomId)return;
   try{const mine=d.ref(db,`presence/${roomId}/${user.uid}`);await d.onDisconnect(mine).remove();await d.set(mine,{online:true,lastSeen:d.serverTimestamp()});}catch(e){console.warn('Presence unavailable:',e.message);}
  });
 }
 async function loginTeacher(){try{return await u.signInWithPopup(auth,new u.GoogleAuthProvider());}catch(e){if(e.code==='auth/popup-blocked')return u.signInWithRedirect(auth,new u.GoogleAuthProvider());throw e;}}
 async function loginGuest(){if(auth.currentUser&&!auth.currentUser.isAnonymous)throw Error('Please open an Incognito/Private tab for students so you do not sign out of the teacher account');if(!auth.currentUser)return await u.signInAnonymously(auth);}
 async function getTeacher(uid){const s=await d.get(d.ref(db,`teacherAccess/${uid}`));return !!(s.val()?.enabled&&['teacher','admin'].includes(s.val()?.role));}
 const service={auth,db,call,loginTeacher,loginGuest,getTeacher,listen,stopRoom,connectPresence,watchPresence,signOut:()=>u.signOut(auth)};
 u.onAuthStateChanged(auth,user=>observer(user,service));
 handle=service;return service;
}
