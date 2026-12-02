import { writeFileSync } from 'node:fs';

const options = { url: new URL('./GO_DESIGN_MOCKUP.html', import.meta.url).href, cdp: 'http://127.0.0.1:9228', output: null };
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i += 2) {
  const key = args[i].replace(/^--/, '');
  if (!Object.hasOwn(options, key) || !args[i + 1]) throw Error('Usage: node docs/design/check-mockup.mjs [--url URL] [--cdp URL] [--output FILE]');
  options[key] = args[i + 1];
}
const started = performance.now(), checks = [], errors = [], consoleErrors = [];
const version = await fetch(new URL('/json/version', options.cdp), { signal: AbortSignal.timeout(5000) }).then(r => {
  if (!r.ok) throw Error(`CDP HTTP ${r.status}`);
  return r.json();
});
const ws = new WebSocket(version.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  const timer = setTimeout(() => { ws.close(); reject(Error('CDP connection timeout')); }, 5000);
  ws.addEventListener('open', () => { clearTimeout(timer); resolve(); }, { once: true });
  ws.addEventListener('error', () => { clearTimeout(timer); reject(Error('CDP connection failed')); }, { once: true });
});
let sequence = 0, sessionId, contextId;
const pending = new Map();
ws.addEventListener('message', event => {
  const message = JSON.parse(event.data);
  if (message.id) {
    const request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id); clearTimeout(request.timer);
    if (message.error) request.reject(Error(JSON.stringify(message.error)));
    else request.resolve(message.result);
  } else if (sessionId && message.sessionId === sessionId) {
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') consoleErrors.push(message.params);
  }
});
function call(method, params = {}, browser = false) {
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    const timer = setTimeout(() => { pending.delete(id); reject(Error(`CDP timeout: ${method}`)); }, 10000);
    pending.set(id, { resolve, reject, timer });
    ws.send(JSON.stringify({ id, method, params, ...(!browser && sessionId ? { sessionId } : {}) }));
  });
}
async function evaluate(expression) {
  const result = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result.value;
}
async function ready(expression) {
  const deadline = performance.now() + 10000;
  while (performance.now() < deadline) {
    if (await evaluate(expression) === true) return;
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  throw Error(`Readiness timeout: ${expression}`);
}
async function check(name, expression) {
  if (await evaluate(expression) !== true) throw Error(name);
  checks.push(name);
}
async function route(name) {
  await evaluate(`location.hash=${JSON.stringify('#/' + name)}`);
  await ready(`!document.getElementById(${JSON.stringify('view-' + name.split('/')[0])}).classList.contains('hidden')`);
}


try {
 contextId=(await call('Target.createBrowserContext',{},true)).browserContextId;
 const {targetId}=await call('Target.createTarget',{url:'about:blank',browserContextId:contextId},true);
 sessionId=(await call('Target.attachToTarget',{targetId,flatten:true},true)).sessionId;
 await call('Page.enable'); await call('Runtime.enable');
 await (async()=>{
{
 let mockWs;
 try {
 await call('Page.navigate',{url:options.url});
 await ready("document.readyState==='complete' && document.getElementById('codex-visualization')!==null");
 const parent=(await call('Target.getTargetInfo')).targetInfo.targetId;
 let target;
 for(let i=0;i<60;i++){target=(await call('Target.getTargets',{},true)).targetInfos.find(t=>t.type==='iframe'&&t.parentId===parent);if(target)break;await new Promise(r=>setTimeout(r,50));}
 if(!target)throw Error('Mockup iframe target missing');
 const version=await fetch(new URL('/json/version',options.cdp)).then(r=>r.json());
 mockWs=new WebSocket(version.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{mockWs.addEventListener('open',resolve,{once:true});mockWs.addEventListener('error',reject,{once:true});});
 let seq=0,iframeSession;const pending=new Map();
 mockWs.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(p){clearTimeout(p.timer);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')consoleErrors.push(m.params);});
 const icall=(method,params={},browser=false)=>new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>reject(Error('iframe timeout '+method)),10000);pending.set(id,{resolve,reject,timer});mockWs.send(JSON.stringify({id,method,params,...(!browser&&iframeSession?{sessionId:iframeSession}:{})}));});
 iframeSession=(await icall('Target.attachToTarget',{targetId:target.targetId,flatten:true},true)).sessionId;
 await icall('Runtime.enable');
 const ev=async expression=>{const r=await icall('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
 const assert=async(name,expr)=>{if(!await ev(expr))throw Error(name);checks.push(name);};
 const click=async selector=>ev(`document.querySelector(${JSON.stringify(selector)}).click()`);
 const select=async name=>ev(`(()=>{const e=document.getElementById('gp-screen-picker');e.value=${JSON.stringify(name)};e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 const screens=[];
 for(const device of ['phone','desktop']) {
  await call('Emulation.setDeviceMetricsOverride',{width:device==='phone'?440:1280,height:1000,deviceScaleFactor:1,mobile:false});
  await click('[data-device="'+device+'"]');
  for(const name of ['cards','plan','simulators','wiki','cheatsheet','practice','quiz']) {
   await select(name);
   await new Promise(r=>setTimeout(r,150));
   await ev('window.scrollTo(0,0)');await evaluate('window.scrollTo(0,0)');
   writeFileSync('/private/tmp/go-mockup-'+name+'-'+device+'.png',Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
   screens.push(await ev(`({screen:${JSON.stringify(name)},device:${JSON.stringify(device)},width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,productWidth:document.getElementById('gp-product').clientWidth,productOverflow:document.getElementById('gp-product').scrollWidth,actions:[...document.querySelectorAll('#gp-main .gp-button')].filter(e=>e.checkVisibility()).map(e=>({label:e.textContent,width:Math.round(e.getBoundingClientRect().width),height:Math.round(e.getBoundingClientRect().height)}))})`));
  }
 }
 await select('plan');
 await assert('All 17 weeks visible on desktop',"[...document.querySelectorAll('[data-action=week]')].filter(e=>e.checkVisibility()).length===17");
 await assert('Desktop week context visible',"document.querySelector('.gp-context').checkVisibility()");
 await icall('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
 await icall('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
 await ev("document.querySelector('[data-action=week][data-value=\"17\"]').focus()");
 await ev("new Promise((resolve,reject)=>{const end=Date.now()+3000;function check(){if([...document.querySelectorAll('[role=tooltip],.tooltip')].some(e=>e.checkVisibility()&&e.textContent.includes('Моки')))return resolve(true);if(Date.now()>end)return reject(Error('Week tooltip did not appear on focus'));requestAnimationFrame(check);}check();})");
 checks.push('Week tooltip opens on keyboard focus');
 writeFileSync('/private/tmp/go-mockup-week-tooltip.png',Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
 await icall('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',text:'\r',windowsVirtualKeyCode:13});
 await icall('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
 await assert('Keyboard selects week 17 and retains focus',"document.querySelector('#gp-main h2').textContent==='Моки и пик откликов' && document.activeElement.dataset.value==='17' && document.activeElement.getAttribute('aria-pressed')==='true'");
 await click('[data-action="today"]');
 await assert('Today returns to current week',"document.querySelector('#gp-task-0')!==null");
 await click('#gp-task-0');
 await assert('Week context follows task progress',"document.querySelector('.gp-context-number').textContent==='1 / 18' && document.querySelector('[data-action=week][data-value="+'"1"'+"]').dataset.tooltip.includes('1 из 18')");
 await click('#gp-task-0');
 await click('[data-device="phone"]');
 await assert('Phone has a scrollable strip and hides context',"document.querySelectorAll('[data-action=week]').length===17 && document.querySelector('.gp-week-list').scrollWidth>document.querySelector('.gp-week-list').clientWidth && !document.querySelector('.gp-context').checkVisibility()");
 await click('[data-action="week"][data-value="17"]');
 await assert('Selected late week stays inside phone strip',`(()=>{const n=document.querySelector('.gp-week-list').getBoundingClientRect(),b=document.querySelector('[data-action=week][aria-pressed=true]').getBoundingClientRect();return document.querySelector('#gp-main h2').textContent==='Моки и пик откликов'&&b.left>=n.left&&b.right<=n.right;})()`);
 await click('[data-action="today"]');await click('[data-device="desktop"]');
 await select('cards');await click('[data-action="reveal"]');await assert('Card answer revealed',"document.querySelector('.gp-answer')!==null");
 await assert('Card context follows answer state',"document.querySelector('.gp-context').textContent.includes('Ответ открыт')");
 await click('[data-action="anchors"]');await assert('Card anchors visible',"document.getElementById('gp-main').textContent.includes('Many goroutines')");
 await select('wiki');await ev("(()=>{const e=document.getElementById('gp-search');e.value='C12';e.dispatchEvent(new Event('input',{bubbles:true}));})()");await assert('Wiki search filters',"document.querySelectorAll('.gp-catalog-item').length===1 && document.getElementById('gp-wiki-results').textContent.includes('утечку')");
 await ev("(()=>{const e=document.getElementById('gp-search');e.value='no-match-example';e.dispatchEvent(new Event('input',{bubbles:true}));})()");await assert('Wiki empty and reset',"document.querySelector('[data-action=wiki-reset]')!==null");await click('[data-action="wiki-reset"]');
 await select('plan');await click('[data-action="pause"]');await assert('Plan pause state',"document.querySelector('.gp-pause')!==null");await click('[data-action="resume"]');await click('#gp-task-0');await click('#gp-task-1');await assert('Plan completion state',"document.querySelector('.gp-today').textContent.includes('Обязательные задачи дня выполнены')");
 await assert('Completed day emphasizes cards',"document.querySelector('.gp-today .gp-primary').dataset.route==='cards'");
 await ev("(()=>{const e=document.getElementById('gp-scenario-picker');e.value='done-empty';e.dispatchEvent(new Event('change',{bubbles:true}));})()");
 await assert('Empty queue has no empty primary action',"!document.querySelector('.gp-today .gp-primary')&&document.querySelector('.gp-today').textContent.includes('На сегодня карточек нет')");
 await select('simulators');await click('[data-action="sim-next"]');await assert('Diagram step changes',"document.getElementById('gp-main').textContent.includes('Шаг 2 из 7')");
 await select('practice');
 await assert('Practice defaults to all 54 tasks',"document.querySelectorAll('[data-action=practice-open]').length===54");
 await click('#gp-tracks summary');
 await assert('Five track layout distinguishes planned tracks',"document.querySelectorAll('.gp-track-row').length===5&&document.querySelectorAll('[data-action=track-preview]').length===3");
 writeFileSync('/private/tmp/go-mockup-tracks-desktop.png',Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
 await click('[data-action="practice-week"][data-value="11"]');await assert('Practice empty week',"document.getElementById('gp-main').textContent.includes('нет задач практикума')");
 await select('quiz');await click('[data-action="quiz-reveal"]');await assert('Quiz requires own answer',"!document.getElementById('gp-notice').hidden");await ev("(()=>{const e=document.getElementById('gp-quiz-answer');e.value='0 1 2';e.dispatchEvent(new Event('input',{bubbles:true}));})()");await click('[data-action="quiz-reveal"]');await click('[data-action="quiz-answer"][data-value="0"]');await assert('Quiz result shown',"document.querySelector('.gp-result').textContent.includes('Верно')");await click('[data-action="quiz-next"]');await click('[data-action="quiz-prev"]');await assert('Quiz draft survives navigation',"document.getElementById('gp-quiz-answer').value==='0 1 2'");
 await select('practice');await click('[data-action="practice-week"][data-value="all"]');
 await select('cards');await click('[data-action="reveal"]');await click('[data-action="anchors"]');
 await select('plan');await ev("(()=>{const e=document.getElementById('gp-scenario-picker');e.value='day';e.dispatchEvent(new Event('change',{bubbles:true}));})()");
 for(const width of [320,390,430,768,1440]) {
  await call('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
  await click('[data-device="'+(width<641?'phone':'desktop')+'"]');
  for(const name of ['cards','plan','simulators','wiki','cheatsheet','practice','quiz']) {
   await select(name);await assert('No overflow '+name+' '+width,'document.documentElement.scrollWidth<=document.documentElement.clientWidth');
   if(['cards','plan','practice'].includes(name)) {
    await ev('window.scrollTo(0,0)');await evaluate('window.scrollTo(0,0)');
    await ev('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
    writeFileSync('/private/tmp/go-mockup-review-'+name+'-'+width+'.png',Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
   }
  }
 }
 writeFileSync('docs/design/mockup-checks.json',JSON.stringify({checks,screens,errors,consoleErrors,scope:'Mockup only; 7 views, 2 device modes, local interactions, responsive overflow. No production implementation.'},null,2));
 } finally {mockWs?.close();}
 return;
}
 })();
 if(errors.length||consoleErrors.length) process.exitCode=1;
} catch(e) {errors.push({message:e.stack});process.exitCode=1;}
finally {if(contextId) await call('Target.disposeBrowserContext',{browserContextId:contextId},true);ws.close();}
const report={checks,errors,consoleErrors};
if(options.output)writeFileSync(options.output,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
