// Abre o Léo com dados corrompidos ou maliciosos no aparelho e percorre as telas.
// Uso: node tests/dados-ruins.mjs. Falha se o app travar, der erro ou executar código injetado.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root=path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const X='<img src=x onerror="window.__xss=1">';
const DATA={
 'leo-eventos':[{id:'a',t:X,d:'2026-12-09',h:'10:00',f:'11:00'},{id:'b',t:123,d:'nao-e-data'},null,'texto',{id:'c',t:'Ruim',d:'2026-12-09',h:'99:99',w:'abc'},{id:'d',t:['x'],d:'2026-12-09',h:'12:00',x:'oi'},{t:'sem id',d:'2026-12-09'}],
 'leo-meta':{gone:'x',skip:[],ov:'?',tasks:[{t:'<svg onload="window.__xss=1">'},{id:'t2',t:{a:1},d:5},7],goals:[{id:'g',t:{},n:'abc',steps:'x'}],sono:{'2026-12-08':{a:'x'}},rot:'ruim'},
 'leo-prefs':{tema:'<x>',cor:'red;}',foto:'javascript:window.__xss=1',ini:'abc',meta:null,ant:{},modo:'local',nome:X},
 'leo-g':{email:X,name:X,pic:'javascript:window.__xss=1',prov:'<b>'},'leo-avisos':'{"a":1}'
};
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch();const ctx=await b.newContext({ locale: 'pt-BR', viewport:{width:390,height:844}});await ctx.route(/accounts\.google\.com/,r=>r.fulfill({status:200,contentType:'text/javascript',body:''}));const p=await ctx.newPage();
 await p.clock.setFixedTime(new Date('2026-12-09T10:00:00'));
 await p.addInitScript(D=>{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);for(const k in D)localStorage.setItem(k,typeof D[k]==='string'?D[k]:JSON.stringify(D[k]))}},DATA);
 const errs=[];p.on('pageerror',e=>errs.push('pageerror: '+e.message));p.on('dialog',d=>{errs.push('DIALOG');d.dismiss()});
 await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForTimeout(1500);
 const home=await p.locator('#home.on').count();
 for(const v of ['semana','mes','ano','dia']){await p.evaluate(v=>document.querySelector(`#vw button[data-v="${v}"]`).click(),v);await p.waitForTimeout(300)}
 for(const g of ['tar','metas','sono','otim','cfg','conta']){await p.evaluate(g=>{try{go(g)}catch(e){console.log(e)}},g);await p.waitForTimeout(300);await p.keyboard.press('Escape')}
 const xss=await p.evaluate(()=>!!window.__xss);
 fs.mkdirSync(path.join(root,'tests','saida'),{recursive:true});await p.screenshot({path:path.join(root,'tests','saida','dados-ruins.png')});
 console.log('home aberta:',!!home,'| xss executou:',xss,'| erros:',errs.length);errs.slice(0,6).forEach(e=>console.log('  '+e));
 await b.close();srv.close();if(!home||xss||errs.length)process.exit(1)})().catch(e=>{console.error(e);process.exit(1)});
