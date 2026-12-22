(function(){
'use strict';
/* 最近 10 筆程式錯誤，回報問題時一起附上 */
const ERRLOG=[];
const logErr=m=>{try{ERRLOG.push(new Date().toISOString().slice(11,19)+' '+String(m).slice(0,300));if(ERRLOG.length>10)ERRLOG.shift();}catch(_){}};
window.addEventListener('error',e=>logErr(`${e.message} @${String(e.filename||'').split('/').pop()}:${e.lineno}:${e.colno}`));
window.addEventListener('unhandledrejection',e=>{const r=e.reason;logErr('promise: '+(r&&(r.stack||r.message)||r));});
const KEY='rock-cycle-museum-v3', OC_BASE=2;
let DAY=240000;
// 遊戲時鐘：暫停時停住；pauseTotal 是累積暫停（和讀檔跳過）的時間
const now=()=>{try{if(S)return(S.pausedAt||Date.now())-(S.pauseTotal||0);}catch(e){}return Date.now();};
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const rnd=Math.random;
const pick=a=>a[Math.floor(rnd()*a.length)];
const rint=(a,b)=>Math.floor(a+rnd()*(b-a+1));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const WD=['週一','週二','週三','週四','週五','週六','週日'];

