(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.IntelEngine=api;})(globalThis,()=>{
'use strict';
const defaults={seconds:300,events:false,intensity:'low',code:false,extractionCode:'',sound:true,voice:true,haptic:true,brightness:100,auth:null};
const validCode=v=>typeof v==='string'&&/^[A-Za-z0-9]{1,32}$/.test(v);
const fresh=()=>({version:1,settings:{...defaults},session:null,history:[]});
const eventNames={pause:'INSTABILIDADE DE CONEXÃO',loss:'PACOTE CORROMPIDO',ack:'RECONEXÃO NECESSÁRIA',slow:'INTERFERÊNCIA DE SINAL'};
function log(s,type,now,detail={}){if(s.session)s.session.logs.push({type,at:now,...detail});}
function startSession(s,now,id){if(s.session)throw Error('Operação existente');s.session={id,started:now,phase:'ready',attempt:0,progress:0,last:now,events:[],active:null,code:null,settings:{...s.settings,auth:undefined},logs:[]};log(s,'operation_start',now);}
function plan(seconds,intensity,rng){const count=intensity==='high'?2+Math.floor(rng()*4):intensity==='medium'?1+Math.floor(rng()*3):Math.floor(rng()*2);const types=Object.keys(eventNames);return Array.from({length:count},(_,i)=>({at:seconds*(0.15+0.65*(i+0.2+0.6*rng())/count),type:types[Math.floor(rng()*types.length)]}));}
function start(s,now,rng=Math.random){const q=s.session;if(!q||q.phase!=='ready')return false;Object.assign(q,{phase:'running',attempt:q.attempt+1,progress:0,last:now,active:null,events:q.settings.events?plan(q.settings.seconds,q.settings.intensity,rng):[]});log(s,'transfer_start',now,{attempt:q.attempt});return true;}
function tick(s,now){const q=s.session;if(!q||q.phase!=='running')return [];const notices=[];if(now<q.last){log(s,'clock_adjustment',now);if(q.active?.until)q.active.until=now+Math.max(0,q.active.until-q.last);q.last=now;return notices;}let t=q.last;const total=q.settings.seconds;let guard=0;
while(t<=now&&q.phase==='running'&&guard++<100){const a=q.active;if(a?.type==='ack'){t=now;break;}
if(a?.type==='pause'){t=Math.min(now,a.until);if(t>=a.until){q.active=null;log(s,'event_end',t,{event:a.type});notices.push('resume');continue;}break;}
const speed=a?.type==='slow'?0.5:1;const event=a?null:q.events[0];const nextProgress=event?Math.min(total,event.at):total;const toProgress=t+Math.max(0,nextProgress-q.progress)*1000/speed;const next=Math.min(now,toProgress,a?.until??Infinity);q.progress=Math.min(total,q.progress+Math.max(0,next-t)*speed/1000);t=next;
if(a?.until!=null&&t>=a.until){q.active=null;log(s,'event_end',t,{event:a.type});notices.push('resume');}
if(q.progress>=total-1e-8){q.progress=total;q.phase='done';q.completed=t;q.active=null;q.code=q.settings.code&&validCode(q.settings.extractionCode)?q.settings.extractionCode:null;log(s,'transfer_done',t,{attempt:q.attempt,code:q.code});notices.push('done');break;}
if(event&&q.progress>=event.at-1e-8){q.events.shift();log(s,'event_start',t,{event:event.type});notices.push(event.type);if(event.type==='loss'){q.progress=Math.max(0,q.progress-total*.08);q.banner={type:'loss',until:t+5000};}else if(event.type==='ack')q.active={type:'ack'};else q.active={type:event.type,until:t+(event.type==='pause'?15000:20000)};continue;}
if(t>=now)break;
}q.last=now;return notices;}
function acknowledge(s,now){const q=s.session;if(q?.phase!=='running'||q.active?.type!=='ack')return false;q.active=null;q.last=now;log(s,'event_end',now,{event:'ack'});return true;}
function cancel(s,now){const q=s.session;if(q?.phase!=='running')return false;log(s,'transfer_cancel',now,{attempt:q.attempt,percent:Math.floor(q.progress/q.settings.seconds*100)});Object.assign(q,{phase:'ready',progress:0,active:null,events:[],banner:null,last:now});return true;}
function close(s,now){const q=s.session;if(!q)return false;log(s,'operation_end',now,{result:q.phase==='done'?'success':'aborted'});s.history.push({...q,ended:now,result:q.phase==='done'?'success':'aborted'});s.session=null;return true;}
return {defaults,validCode,fresh,eventNames,startSession,start,tick,acknowledge,cancel,close,plan};});
