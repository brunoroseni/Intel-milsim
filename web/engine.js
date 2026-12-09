(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.IntelEngine=api;})(globalThis,()=>{
'use strict';
const defaults={seconds:300,events:false,intensity:'low',code:false,extractionCode:'',sound:true,voice:true,haptic:true,brightness:100,auth:null,activation:"hold",holdSeconds:10,activationAuth:null,activationAttempts:3,activationLock:30,interruption:"confirm",interruptHold:10,interruptAuth:null,interruptAttempts:3,interruptLock:30,lossPolicy:"total",lossPercent:25,recoveryEnabled:false,recoverySeconds:60,limitEnabled:false,maxAttempts:3,staged:false,stages:[20,60,180,40],customCount:3,eventOptions:{pause:{enabled:true,seconds:15},loss:{enabled:true,percent:8},ack:{enabled:true},slow:{enabled:true,seconds:20,speed:50}}};
const validCode=v=>typeof v==='string'&&/^[A-Za-z0-9]{1,32}$/.test(v);
const fresh=()=>({version:1,settings:normalize({}),session:null,history:[],locks:{}});
const eventNames={pause:'INSTABILIDADE DE CONEXÃO',loss:'PACOTE CORROMPIDO',ack:'RECONEXÃO NECESSÁRIA',slow:'INTERFERÊNCIA DE SINAL'};
const stageNames=['Estabelecer conexão','Descriptografia','Transferência de dados','Verificação de integridade'];
const stageAudio=['connect','decrypt','start','verify'];
function normalize(input={},legacy=false){const x={...defaults,...input,stages:[...(input.stages||defaults.stages)],eventOptions:{}};for(const k of Object.keys(defaults.eventOptions))x.eventOptions[k]={...defaults.eventOptions[k],...input.eventOptions?.[k]};if(legacy&&input.activation===undefined)x.activation='instant';if(x.staged)x.seconds=x.stages.reduce((a,b)=>a+b,0);return x;}
function migrate(s){s.settings=normalize(s.settings);s.locks??={};if(s.session){s.session.settings=normalize(s.session.settings,true);s.session.locks??={};}return s;}
function stage(q){if(!q.settings.staged)return null;let n=0;for(let i=0;i<q.settings.stages.length;i++){n+=q.settings.stages[i];if(q.progress<n||i===3)return {index:i,name:stageNames[i],remaining:Math.max(0,Math.ceil(Math.max(0,n-q.progress)-1e-9))};}return null;}
function lockStatus(owner,key,now){owner.locks??={};const l=owner.locks[key];if(!l)return 0;if(now<l.last){l.until=now+Math.max(0,l.until-l.last);}l.last=now;return Math.max(0,l.until-now);}
function failPin(owner,key,now,max,seconds){if(lockStatus(owner,key,now)>0)return false;const l=owner.locks[key]??{failures:0,until:0,last:now};if(l.until&&l.until<=now){l.failures=0;l.until=0;}l.failures++;l.last=now;if(l.failures>=max){l.failures=0;l.until=now+seconds*1000;}owner.locks[key]=l;return l.until>now;}
function clearPin(owner,key){if(owner.locks)delete owner.locks[key];}
function refresh(s,now){const q=s.session;if(!q||q.phase!=='recovery')return [];if(now<q.last)q.recoveryUntil=now+Math.max(0,q.recoveryUntil-q.last);q.last=now;if(now>=q.recoveryUntil){q.phase='ready';q.recoveryUntil=null;log(s,'recovery_end',now);return ['ready'];}return [];}
function unlock(s,now){const q=s.session;if(q?.phase!=='failed')return false;q.phase='ready';q.attempt=0;q.last=now;log(s,'admin_unlock',now);return true;}
function log(s,type,now,detail={}){if(s.session)s.session.logs.push({type,at:now,...detail});}
function startSession(s,now,id){if(s.session)throw Error('Operação existente');s.session={id,started:now,phase:'ready',attempt:0,progress:0,last:now,events:[],active:null,code:null,settings:{...normalize(s.settings),auth:undefined},locks:{},logs:[]};log(s,'operation_start',now);}
function plan(seconds,intensity,rng,opts=defaults.eventOptions,customCount=3){const count=intensity==='custom'?customCount:intensity==='high'?2+Math.floor(rng()*4):intensity==='medium'?1+Math.floor(rng()*3):Math.floor(rng()*2);const types=Object.keys(eventNames).filter(t=>opts[t]?.enabled);if(!types.length)return [];return Array.from({length:count},(_,i)=>({at:seconds*(0.15+0.65*(i+0.2+0.6*rng())/count),type:types[Math.floor(rng()*types.length)]}));}
function start(s,now,rng=Math.random){const q=s.session;if(!q||q.phase!=='ready'||(q.settings.limitEnabled&&q.attempt>=q.settings.maxAttempts))return false;Object.assign(q,{phase:'running',attempt:q.attempt+1,last:now,active:null,banner:null,events:q.settings.events?plan(q.settings.seconds,q.settings.intensity,rng,q.settings.eventOptions,q.settings.customCount).filter(e=>e.at>q.progress):[]});log(s,'transfer_start',now,{attempt:q.attempt});return true;}
// Consume relative elapsed milliseconds, never a fractional deadline added to an epoch timestamp.
// Snap progress to every reached boundary; a loss event is the only in-run regression.
function tick(s,now){
  const q=s.session;if(!q)return [];if(q.phase==='recovery')return refresh(s,now);if(q.phase!=='running')return [];
  const notices=[];if(now<q.last){log(s,'clock_adjustment',now);if(q.active?.until)q.active.until=now+Math.max(0,q.active.until-q.last);if(q.banner?.until)q.banner.until=now+Math.max(0,q.banner.until-q.last);q.last=now;return notices;}
  const origin=q.last,total=q.settings.seconds;let left=now-origin,elapsed=0;
  const stamp=()=>origin+elapsed;
  const consume=ms=>{elapsed+=ms;left=Math.max(0,left-ms);};
  // At most four stage boundaries per loss plus two transitions per event (max 20 events).
  for(let guard=0;guard<256&&q.phase==='running';guard++){
    const a=q.active;if(a?.type==='ack')break;
    const until=a?.until==null?Infinity:Math.max(0,(a.until-origin)-elapsed);
    if(a?.type==='pause'){
      if(until>left)break;
      consume(until);q.active=null;log(s,'event_end',stamp(),{event:a.type});notices.push('resume');continue;
    }
    const speed=a?.type==='slow'?q.settings.eventOptions.slow.speed/100:1;
    const event=a?null:q.events[0],before=stage(q);
    const boundary=before?q.settings.stages.slice(0,before.index+1).reduce((x,y)=>x+y,0):total;
    const target=Math.max(q.progress,Math.min(total,boundary,event?event.at:total));
    const distance=(target-q.progress)*1000/speed;
    const delta=Math.min(left,distance,until);
    const reached=distance<=delta,expired=until<=delta;
    if(reached)q.progress=target;else q.progress=Math.min(target,q.progress+delta*speed/1000);
    consume(delta);
    const after=stage(q);
    if(before&&after&&after.index>before.index){log(s,'stage_start',stamp(),{stage:after.index});notices.push(stageAudio[after.index]);}
    if(expired){q.active=null;log(s,'event_end',stamp(),{event:a.type});notices.push('resume');}
    if(q.progress>=total){q.progress=total;q.phase='done';q.completed=stamp();q.active=null;q.code=q.settings.code&&validCode(q.settings.extractionCode)?q.settings.extractionCode:null;log(s,'transfer_done',stamp(),{attempt:q.attempt,code:q.code});notices.push('done');break;}
    if(event&&reached&&q.progress>=event.at){q.events.shift();log(s,'event_start',stamp(),{event:event.type});notices.push(event.type);if(event.type==='loss'){q.progress=Math.max(0,q.progress-total*q.settings.eventOptions.loss.percent/100);q.banner={type:'loss',until:stamp()+5000};}else if(event.type==='ack')q.active={type:'ack'};else q.active={type:event.type,until:stamp()+q.settings.eventOptions[event.type].seconds*1000};continue;}
    if(expired)continue;
    if(left<=0)break;
    // A stage boundary consumes no extra time; the next iteration starts in the new stage.
  }
  q.last=now;return notices;
}
function acknowledge(s,now){const q=s.session;if(q?.phase!=='running'||q.active?.type!=='ack')return false;q.active=null;q.last=now;log(s,'event_end',now,{event:'ack'});return true;}
function cancel(s,now){const q=s.session;if(q?.phase!=='running')return false;log(s,'transfer_cancel',now,{attempt:q.attempt,percent:Math.floor(q.progress/q.settings.seconds*100)});const cfg=q.settings;const progress=cfg.lossPolicy==='keep'?q.progress:cfg.lossPolicy==='partial'?Math.max(0,q.progress-cfg.seconds*cfg.lossPercent/100):0;const failed=cfg.limitEnabled&&q.attempt>=cfg.maxAttempts;Object.assign(q,{phase:failed?'failed':cfg.recoveryEnabled?'recovery':'ready',progress,active:null,events:[],banner:null,last:now,recoveryUntil:!failed&&cfg.recoveryEnabled?now+cfg.recoverySeconds*1000:null});if(failed)log(s,'limit_reached',now);else if(cfg.recoveryEnabled)log(s,'recovery_start',now);return true;}
function close(s,now){const q=s.session;if(!q)return false;log(s,'operation_end',now,{result:q.phase==='done'?'success':'aborted'});s.history.push({...q,locks:undefined,settings:{...q.settings,activationAuth:undefined,interruptAuth:undefined},ended:now,result:q.phase==='done'?'success':'aborted'});s.session=null;return true;}
return {defaults,validCode,fresh,eventNames,startSession,start,tick,acknowledge,cancel,close,plan,normalize,migrate,stage,stageAudio,lockStatus,failPin,clearPin,unlock};});
