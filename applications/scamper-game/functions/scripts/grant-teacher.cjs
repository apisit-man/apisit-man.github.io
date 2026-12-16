// Run locally with application-default credentials or GOOGLE_APPLICATION_CREDENTIALS.
// NEVER commit or share service-account credentials.
const admin=require('firebase-admin');
const uid=process.argv[2],url=process.env.FIREBASE_DATABASE_URL;
if(!uid||!/^[-\w]{4,128}$/.test(uid)||!url){console.error('Usage: FIREBASE_DATABASE_URL=https://... GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json node functions/scripts/grant-teacher.cjs <TEACHER_UID>');process.exit(1);}
admin.initializeApp({credential:admin.credential.applicationDefault(),databaseURL:url});
admin.database().ref(`teacherAccess/${uid}`).set({role:'teacher',enabled:true,grantedAt:Date.now()}).then(()=>{console.log('Teacher enabled for UID',uid);return admin.app().delete()}).catch(e=>{console.error(e.message);process.exitCode=1});
