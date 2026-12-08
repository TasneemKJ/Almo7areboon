// Look (Q6) at battle 1's charger on a built page: a frame strip of its run, the cue, and the strike or the Hold.
// Run: npm run build && node scripts/look-charger.mjs <out-dir> [nohold|hold|gate|advance] [ar] [portrait]   (serves dist on 4523)
import {mkdirSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
const {webkit}=createRequire(new URL('../../../tools/package.json',import.meta.url))('playwright-core');   // the studio's webkit (no chromium download)
import {defaultProfile,SAVE_KEY,BACKUP_KEY} from '../src/game/save.ts';
import {LANGUAGE_KEY} from '../src/game/locale.ts';
const [out,mode='nohold',lang='en',view='land']=process.argv.slice(2),origin='http://127.0.0.1:4523';mkdirSync(out,{recursive:true});
const server=spawn('npx',['vite','preview','--host','127.0.0.1','--port','4523','--strictPort'],{stdio:'ignore'});
await new Promise(r=>setTimeout(r,5000));
const browser=await webkit.launch();
try{
 const ctx=await browser.newContext({viewport:view==='portrait'?{width:393,height:852}:{width:844,height:390},deviceScaleFactor:2,hasTouch:true});const setup=await ctx.newPage();
 await setup.route(`${origin}/__setup`,r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));await setup.goto(`${origin}/__setup`);
 const profile=defaultProfile();Object.assign(profile,{sound:false});
 await setup.evaluate(({profile,a,b,k,lang})=>{localStorage.setItem(a,JSON.stringify(profile));localStorage.setItem(b,JSON.stringify(profile));localStorage.setItem(k,lang);},{profile,a:SAVE_KEY,b:BACKUP_KEY,k:LANGUAGE_KEY,lang});await setup.close();
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin,{waitUntil:'networkidle'});await page.waitForTimeout(1500);
 await page.getByRole('button',{name:/^(Play|العب|ابدأ)$/}).click();   // Play opens battle 1 at once
 const t0=Date.now(),shots=[],sec=()=>(Date.now()-t0)/1000;let held=false,lastTap=0,n=0;
 const plan=[16.4,17.2,18.4,19.6,20.6,21.4,22.2,23,24,25.5];
 while(sec()<27){
  if(sec()-lastTap>0.8){await page.locator('.unit-card[data-unit="0"]').click({timeout:500}).catch(()=>{});lastTap=sec();}
  const hint=(await page.evaluate(()=>document.body.innerText).catch(()=>'')).split('\n').filter(l=>/Hold|اثبُت|runs|يندفع|Tap|انقر|صفّ/.test(l)).join(' | ');
  if(mode==='gate'&&!held&&/Tap Hold now|انقر «اثبُت» الآن/.test(hint)){const g=await page.locator('[data-field-gate="hold"]').boundingBox(),e=await page.locator('#field-enemy').boundingBox().catch(()=>null);if(g){await page.mouse.click(g.x+g.width/2,g.y+g.height/2);held=true;await page.waitForTimeout(250);shots.push({at:sec().toFixed(1),gateTap:true,gate:g,enemy:e,pressed:await page.locator('[data-field-gate="hold"]').getAttribute('aria-pressed'),contextOpen:await page.locator('#field-context').isVisible().catch(()=>false)});}}
  if(mode==='hold'&&!held&&/Tap Hold now|انقر «اثبُت» الآن/.test(hint)){held=await page.locator('#order-banner [data-order="hold"]').click({timeout:500}).then(()=>true).catch(()=>false);shots.push({at:sec().toFixed(1),held});}
  if(mode==='advance'&&!held&&await page.locator('#order-banner [data-order="advance"]:not([disabled])').count()){held=await page.locator('#order-banner [data-order="advance"]').click({timeout:500}).then(()=>true).catch(()=>false);if(held){const at=sec();plan.length=0;plan.push(...[0.2,0.6,1,1.4,1.8,2.4].map(d=>at+d));n=0;shots.push({at:at.toFixed(1),hint:'advance cast'});}}
  if(n<plan.length&&sec()>=plan[n]){const f=`${out}/${view}-${mode}-${lang}-${String(n).padStart(2,'0')}.png`;await page.screenshot({path:f});shots.push({at:sec().toFixed(1),f:f.split('/').pop(),hint});n++;}
  await page.waitForTimeout(60);
 }
 // The enemy group's tap box: tap its far end (the rear enemy, not the ringed one) and see whether Freeze is offered.
 const box=await page.locator('#field-enemy').boundingBox().catch(()=>null);let offered=null;
 if(box){await page.mouse.click(box.x+box.width-8,box.y+box.height/2);await page.waitForTimeout(400);offered=await page.locator('#field-context [data-skill="freeze"]').isVisible().catch(()=>false);await page.screenshot({path:`${out}/${view}-${mode}-${lang}-enemytap.png`});}
 console.log(JSON.stringify({mode,lang,view,errors,shots,enemyBox:box,freezeOfferedAtRearEnemy:offered},null,1));
}finally{await browser.close();server.kill();}
