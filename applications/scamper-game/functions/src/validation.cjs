'use strict';
const crypto=require('node:crypto');
const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function roomCode(){return Array.from({length:6},()=>A[crypto.randomInt(A.length)]).join('');}
function cleanName(v,max=28){if(typeof v!=='string')throw Error('INVALID_NAME');const x=v.normalize('NFC').trim().replace(/\s+/g,' ');if(x.length<2||x.length>max||/[<>\u0000-\u001f\u007f]/.test(x))throw Error('INVALID_NAME');return x;}
function validCode(v){if(typeof v!=='string'||!/^[A-HJ-NP-Z2-9]{6}$/.test(v.trim().toUpperCase()))throw Error('INVALID_CODE');return v.trim().toUpperCase();}
function normalizeSettings(v){const s=v||{};const teamCount=Number(s.teamCount??4),maxPlayers=Number(s.maxPlayers??40),rounds=Number(s.rounds??3),turnSeconds=Number(s.turnSeconds??60),missionId=String(s.missionId||'zero-waste');if(!Number.isInteger(teamCount)||teamCount<2||teamCount>6||!Number.isInteger(maxPlayers)||maxPlayers<teamCount||maxPlayers>40||!Number.isInteger(rounds)||rounds<2||rounds>4||!Number.isInteger(turnSeconds)||turnSeconds<30||turnSeconds>180)throw Error('INVALID_SETTINGS');const content=require('./content.cjs');if(!content.missions.some(m=>m.id===missionId))throw Error('INVALID_SETTINGS');return {teamCount,maxPlayers,rounds,turnSeconds,missionId};}
function isAuthorizedTeacher(v){return Boolean(v?.enabled===true&&['teacher','admin'].includes(v.role));}
function membershipCount(v){return Object.keys(v||{}).length;}
module.exports={roomCode,cleanName,validCode,normalizeSettings,isAuthorizedTeacher,membershipCount};
