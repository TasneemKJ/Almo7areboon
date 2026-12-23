// Look (Q6) at battle 1's signs (game/first-push.ts) on the built page, as a strip: node scripts/look-signs.mjs <out-dir> <first try 0-3> <none|right|wrong> [ar|en] [WxH]
import {mkdirSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
const {webkit}=createRequire(new URL('../../../tools/package.json',import.meta.url))('playwright-core');
import {defaultProfile,SAVE_KEY,BACKUP_KEY} from '../src/game/save.ts';
import {LANGUAGE_KEY} from '../src/game/locale.ts';
const [out,tries='0',mode='none',lang='ar',size='393x852']=process.argv.slice(2),origin='http://127.0.0.1:4523';mkdirSync(out,{recursive:true});
const server=spawn('node',['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4523','--strictPort'],{stdio:'ignore'});await new Promise(r=>setTimeout(r,2500));
const browser=await webkit.launch();
try{
 const ctx=await browser.newContext({viewport:{width:Number(size.split('x')[0]),height:Number(size.split('x')[1])},deviceScaleFactor:2,hasTouch:true}),setup=await ctx.newPage();
 await setup.route(`${origin}/__setup`,r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));await setup.goto(`${origin}/__setup`);
 const profile=defaultProfile();Object.assign(profile,{sound:false,lossStreak:Number(tries)});
 await setup.evaluate(({profile,a,b,k,lang})=>{localStorage.setItem(a,JSON.stringify(profile));localStorage.setItem(b,JSON.stringify(profile));localStorage.setItem(k,lang);},{profile,a:SAVE_KEY,b:BACKUP_KEY,k:LANGUAGE_KEY,lang});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(origin,{waitUntil:'networkidle'});await page.waitForTimeout(1500);
 await page.getByRole('button',{name:/^(Play|العب|ابدأ)$/}).click();const t0=Date.now(),sec=()=>(Date.now()-t0)/1000;let tap=0,shot=6,n=0,last='',due=0;
 while(sec()<130&&!(await page.locator('.compact-result').count())){
  if(sec()-tap>1.1){await page.locator('.unit-card[data-unit="0"]').click({timeout:300}).catch(()=>{});tap=sec();}
  const sign=await page.evaluate(()=>document.querySelector('canvas')?.dataset.sign??'');
  if(sign!==last){last=sign;due=sign?sec()+1.5:0;}
  if(mode!=='none'&&due&&sec()>=due){const right=sign==='run'?'hold':'advance',order=mode==='right'?right:right==='hold'?'advance':'hold';await page.locator(`#order-banner [data-order="${order}"]`).click({timeout:400}).catch(()=>{});due=0;}
  if(sec()>=shot&&n<36){await page.screenshot({path:`${out}/${String(n++).padStart(2,'0')}.png`});shot+=1;}
  await page.waitForTimeout(40);
 }
 await page.waitForTimeout(2500);await page.screenshot({path:`${out}/result.png`}); // how the battle ended
 console.log(JSON.stringify({errors,n,ended:Math.round(sec())}));
}finally{await browser.close();server.kill();}
