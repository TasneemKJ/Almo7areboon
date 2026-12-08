// Look (Q6) at battle 2's gate falling, iPhone portrait: win battle 1, then play battle 2 like the blind critics
// (a guard every few seconds) and log, every second, the gate, the guide line and the danger frame; shoot the first
// danger second and the fall. Run: npm run build && node scripts/look-gate-danger.mjs <out-dir> [en|ar]   (serves dist on 4523)
import {mkdirSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
const {webkit}=createRequire(new URL('../../../tools/package.json',import.meta.url))('playwright-core');
import {defaultProfile,SAVE_KEY,BACKUP_KEY} from '../src/game/save.ts';
import {LANGUAGE_KEY} from '../src/game/locale.ts';
const [out,lang='en']=process.argv.slice(2),origin='http://127.0.0.1:4523';mkdirSync(out,{recursive:true});
const server=spawn('npx',['vite','preview','--host','127.0.0.1','--port','4523','--strictPort'],{stdio:'ignore'});
await new Promise(r=>setTimeout(r,5000));
const browser=await webkit.launch();
try{
 const ctx=await browser.newContext({viewport:{width:393,height:852},deviceScaleFactor:2,hasTouch:true});const setup=await ctx.newPage();
 await setup.route(`${origin}/__setup`,r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));await setup.goto(`${origin}/__setup`);
 const profile=defaultProfile();Object.assign(profile,{sound:false});
 await setup.evaluate(({profile,a,b,k,lang})=>{localStorage.setItem(a,JSON.stringify(profile));localStorage.setItem(b,JSON.stringify(profile));localStorage.setItem(k,lang);},{profile,a:SAVE_KEY,b:BACKUP_KEY,k:LANGUAGE_KEY,lang});
 const page=await ctx.newPage();
 await page.goto(origin,{waitUntil:'networkidle'});await page.waitForTimeout(1500);
 await page.getByRole('button',{name:/^(Play|العب|ابدأ)$/}).click();
 const read=()=>page.evaluate(()=>({base:document.getElementById('base-status')?.textContent,hint:document.getElementById('deploy-hint')?.textContent,
   danger:document.getElementById('world')?.classList.contains('base-danger'),pill:document.getElementById('field-goal-pill')?.textContent,pillGate:document.getElementById('field-goal-pill')?.dataset.gate,phase:document.getElementById('wave-label')?.textContent,
   hintVisible:(()=>{const e=document.getElementById('deploy-hint');if(!e)return false;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.opacity!=='0'&&cs.display!=='none';})()}));
 // battle 1: guards, and Hold at the cue
 let t0=Date.now();const sec=()=>(Date.now()-t0)/1000;
 while(sec()<70){await page.locator('.unit-card[data-unit="0"]').click({timeout:400}).catch(()=>{});
  const s=await read();if(/Tap Hold now|انقر «اثبُت» الآن/.test(s.hint||''))await page.locator('#order-banner [data-order="hold"]').click({timeout:400}).catch(()=>{});
  if(/COMPLETE|انتهت/.test(s.phase||''))break;await page.waitForTimeout(700);}
 await page.waitForTimeout(2500);
 const buttons=await page.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim()).filter(Boolean));
 console.log('after battle 1:',JSON.stringify(buttons.slice(0,14)));
 const next=page.getByRole('button',{name:/Next battle|Continue|Next|التالية|تابع|المعركة التالية/}).first();
 await next.click({timeout:3000}).catch(e=>console.log('no next button',e.message.split('\n')[0]));
 await page.waitForTimeout(2000);
 await page.screenshot({path:`${out}/gate-${lang}-ready.png`});console.log('start buttons',JSON.stringify(await page.evaluate(()=>[...document.querySelectorAll('[data-command="start"]')].map(b=>{const r=b.getBoundingClientRect();const el=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {r:[r.x|0,r.y|0,r.width|0,r.height|0],vis:getComputedStyle(b).visibility,disp:getComputedStyle(b.parentElement).display,top:el&&(el.id||el.className)};}))));
 await page.getByRole('button',{name:/^(Battle|المعركة)$/}).last().click({timeout:3000}).catch(e=>console.log('no camp battle',e.message.split('\n')[0]));await page.waitForTimeout(1500);
 await page.locator('[data-command="start"]').first().click({timeout:3000}).catch(e=>console.log('no start',e.message.split('\n')[0]));
 t0=Date.now();let shot=0,lastTap=-9,dangerAt=null,lowShot=false;const log=[];
 while(sec()<150){if(sec()>8&&log.length&&/CHOOSE/.test(log.at(-1).phase||''))break;
  if(sec()-lastTap>4){await page.locator('.unit-card[data-unit="0"]').click({timeout:400}).catch(()=>{});lastTap=sec();}
  const s=await read();log.push({t:+sec().toFixed(0),...s});
  if(s.pillGate==='low'&&!lowShot){lowShot=true;await page.screenshot({path:`${out}/gate-${lang}-low.png`});}
  if(s.danger&&dangerAt===null){dangerAt=sec();await page.screenshot({path:`${out}/gate-${lang}-danger-0.png`});}
  if(dangerAt!==null&&shot<3&&sec()-dangerAt>=2*(shot+1)){shot++;await page.screenshot({path:`${out}/gate-${lang}-danger-${shot}.png`});}
  if(/COMPLETE|انتهت/.test(s.phase||'')){await page.screenshot({path:`${out}/gate-${lang}-end.png`});break;}
  await page.waitForTimeout(1000);
 }
 for(const l of log.filter((_,i)=>i%5===0||_.danger))console.log(JSON.stringify(l).slice(0,330));
}finally{await browser.close();server.kill();}
