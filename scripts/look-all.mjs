// Every screen and scene of the game, one shot each (Q6, Q7): node --experimental-strip-types scripts/look-all.mjs <out-dir> [ar|en] [WxH] [only,names]
// A shot that could not be reached is printed under "missed", never skipped in silence (W11). Builds first: npm run build.
import {mkdirSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
const {webkit}=createRequire(new URL('../../../tools/package.json',import.meta.url))('playwright-core');
import {defaultProfile,SAVE_KEY,BACKUP_KEY} from '../src/game/save.ts';
import {LANGUAGE_KEY} from '../src/game/locale.ts';
const [out,lang='ar',size='393x852',only='']=process.argv.slice(2),origin='http://127.0.0.1:4526',[width,height]=size.split('x').map(Number);mkdirSync(out,{recursive:true});
const server=spawn('node',['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4526','--strictPort'],{stdio:'ignore'});await new Promise(r=>setTimeout(r,2500));
const browser=await webkit.launch(),missed=[],faults=[];
const chapter=k=>({age:k,enemyAge:k,furthestBattle:k,wins:3+k*3,kills:40,deployed:60,coins:90000,gems:600,unlocked:[true,true,true]});
const store=()=>{const h={postMessage(){}};try{Object.defineProperty(window,'webkit',{configurable:true,value:{messageHandlers:{almo7areboon:h}}});}catch{}
 window.__almoAppBoot={owned:{},prices:{fullGame:'$4.99',lamplighterMonthly:'$1.99',lamplighterYearly:'$14.99'},price:'$4.99'};};
async function open(profile,{app=false}={}){
 const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:2,hasTouch:true}),setup=await ctx.newPage();
 await setup.route(`${origin}/__setup`,r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));await setup.goto(`${origin}/__setup`);
 const p={...defaultProfile(),sound:false,...profile};
 await setup.evaluate(({p,a,b,k,lang})=>{localStorage.setItem(a,JSON.stringify(p));localStorage.setItem(b,JSON.stringify(p));localStorage.setItem(k,lang);},{p,a:SAVE_KEY,b:BACKUP_KEY,k:LANGUAGE_KEY,lang});await setup.close();
 const page=await ctx.newPage();if(app)await page.addInitScript(store);await page.goto(origin,{waitUntil:'networkidle'});await page.waitForTimeout(900);page.done=()=>ctx.close();return page;}
const tap=(page,s)=>page.locator(s).locator('visible=true').first().click({timeout:3500}),wait=(page,ms)=>page.waitForTimeout(ms);
const snap=async(page,name)=>{await page.screenshot({path:`${out}/${name}.png`});
 const f=await page.evaluate(()=>[...document.querySelectorAll('.dialog,.secondary-screen')].filter(e=>e.offsetParent&&e.scrollWidth-e.clientWidth>1).map(e=>`${e.className} pans ${e.scrollWidth-e.clientWidth}px`));faults.push(...f.map(x=>`${name}: ${x}`));};
const jobs=[];const job=(name,profile,run,opt)=>{if(!only||only.split(',').some(o=>name.startsWith(o)))jobs.push({name,profile,run,opt});};
const PLAY='.entry-actions .big-button',CAMP='.entry-actions button:has-text("المخيّم"),.entry-actions button:has-text("Camp")',SET='.entry-actions button:has-text("الإعدادات"),.entry-actions button:has-text("Settings")';
const toField=async p=>{await tap(p,PLAY);await wait(p,1200);const s=p.locator('[data-command="start"]').locator('visible=true').first();if(await s.count())await s.click({timeout:2500}).catch(()=>{});await wait(p,700);};
const recruit=async(p,k)=>p.locator(`.unit-card[data-unit="${k}"]`).click({timeout:300}).catch(()=>{});
const ended=p=>p.evaluate(()=>!!document.querySelector('.compact-result'));
for(let k=0;k<6;k++)job(`1${k+1}-battle-chapter${k+1}`,chapter(k),async p=>{await snap(p,`0${k+1}-title-chapter${k+1}`);await toField(p);for(let i=0;i<16&&!(await ended(p));i++){await recruit(p,i%3);await wait(p,1000);}});
job('20-pause',chapter(0),async p=>{await toField(p);await tap(p,'[data-command="field-pause"]');await wait(p,500);});
// Leaving asks only once a troop has marched.
job('21-leave-battle',chapter(0),async p=>{await toField(p);await recruit(p,0);await wait(p,900);await tap(p,'[data-command="field-pause"]');await wait(p,500);await p.locator('.dialog .big-button').last().click({timeout:2500});await wait(p,600);});
job('23-loss',{...chapter(0),age:0,enemyAge:5,furthestBattle:5,speed:2,wins:9},async p=>{await toField(p);for(let i=0;i<150&&!(await ended(p));i++)await wait(p,1000);if(!(await ended(p)))throw Error('no result in 150 s');await wait(p,2500);});
job('24-win',{...chapter(0),cards:defaultProfile().cards.map(()=>60),baseLevel:9,foodLevel:12,speed:2},async p=>{await toField(p);for(let i=0;i<150&&!(await ended(p));i++){await recruit(p,i%3);if(i%4===0)await p.locator('#order-banner [data-order="advance"]').click({timeout:200}).catch(()=>{});await wait(p,700);}if(!(await ended(p)))throw Error('no result in 105 s');await wait(p,2500);await snap(p,'24-win');});
job('25-loss-details',{...chapter(0),enemyAge:5,furthestBattle:5,speed:2,wins:9},async p=>{await toField(p);for(let i=0;i<150&&!(await ended(p));i++)await wait(p,1000);await wait(p,1500);await tap(p,'[data-command="result-details"]');await wait(p,600);});
job('30-dusk-raid',chapter(1),async p=>{await tap(p,CAMP);await wait(p,600);await tap(p,'button:has-text("غارة الغسق"),button:has-text("Dusk raid")');await wait(p,900);await snap(p,'30-dusk-start');for(const x of [.3,.5,.7]){await p.touchscreen.tap(width*x,height*.55);await wait(p,300);}for(let i=0;i<14&&!(await ended(p));i++){await recruit(p,i%3);await wait(p,1000);}});
for(let k=1;k<6;k++)job(`4${k}-camp-chapter${k+1}`,chapter(k),async p=>{await tap(p,CAMP);await wait(p,900);});
job('50-film',{},async p=>{await tap(p,SET);await wait(p,400);await tap(p,'[data-command="watch-film"]');await wait(p,2500);});
job('51-intro',{},async p=>{await tap(p,SET);await wait(p,400);await tap(p,'[data-command="watch-intro"]');await wait(p,2500);});
job('52-save-recovery',{},async p=>{await tap(p,SET);await wait(p,400);await tap(p,'[data-command="save-recovery"]');await wait(p,500);});
job('53-start-over',{},async p=>{await tap(p,SET);await wait(p,400);await tap(p,'[data-command="reset"]');await wait(p,500);});
job('54-more-games',{},async p=>{await tap(p,SET);await wait(p,400);await tap(p,'[data-command="more-games"]');await wait(p,500);});
job('55-settings-foot',{},async p=>{await tap(p,SET);await wait(p,400);await p.locator('.preferences-about').scrollIntoViewIfNeeded();await wait(p,400);});
job('60-card-draw',chapter(1),async p=>{await tap(p,CAMP);await tap(p,'[data-camp-station="journal"]');await tap(p,'[data-command="camp-journal"]');await tap(p,'[data-journey-tab="cards"]');await wait(p,500);await tap(p,'#card-summon');await wait(p,900);});
job('61-move-camp',chapter(0),async p=>{await tap(p,CAMP);await tap(p,'[data-camp-station="company"]');await tap(p,'[data-command="camp-evolution"]');await wait(p,500);await tap(p,'.evolution-decision .big-button');await wait(p,700);});
job('62-road-list',chapter(3),async p=>{await tap(p,CAMP);await tap(p,'[data-camp-station="company"]');await tap(p,'[data-command="camp-evolution"]');await wait(p,500);await p.locator('.era-row').last().scrollIntoViewIfNeeded();await wait(p,400);});
job('70-buy-chapters',chapter(1),async p=>{await tap(p,SET);await wait(p,400);await p.locator('.dialog [data-command="full-journey"]').click({timeout:6000});await wait(p,600);},{app:true});
job('71-buy-lamplighter',chapter(1),async p=>{await tap(p,SET);await wait(p,400);await tap(p,'[data-command="lamplighter"]');await wait(p,600);},{app:true});
job('72-road-held-chapter',chapter(2),async p=>{await tap(p,CAMP);await tap(p,'[data-camp-station="company"]');await tap(p,'[data-command="camp-evolution"]');await wait(p,700);},{app:true});
// The camp is the menu (2026-12-23): the troop line, a troop's sign, the road valley and a road sign. One troop owned, a road with a done, a next and later places.
const troopCamp={age:2,enemyAge:2,furthestBattle:2,wins:6,kills:40,deployed:60,coins:900,gems:600,unlocked:[true,false,false]};
job('84-first-wait',{...chapter(0),wins:0},async p=>{await toField(p);await recruit(p,0);await wait(p,10500);});
job('80-camp-line',troopCamp,async p=>{await tap(p,CAMP);await wait(p,900);});
job('81-troop-sign',troopCamp,async p=>{await tap(p,CAMP);await wait(p,600);await tap(p,'[data-camp-recruit="1"]');await wait(p,900);
 const reach=await p.evaluate(()=>{const b=document.querySelector('.camp-focus-troop>.close-button');if(!b)return 'no close mark';const r=b.getBoundingClientRect(),at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.width<44||!b.contains(at)?`close mark ${Math.round(r.width)}px at ${Math.round(r.x)},${Math.round(r.y)} is covered or small`:'';});
 if(reach)throw Error(reach);});
job('82-road-valley',troopCamp,async p=>{await tap(p,CAMP);await wait(p,600);await tap(p,'[data-camp-station="journal"]');await wait(p,900);});
job('83-road-sign',troopCamp,async p=>{await tap(p,CAMP);await wait(p,600);await tap(p,'[data-camp-station="journal"]');await wait(p,600);await tap(p,'[data-road-pick="1"]');await wait(p,700);
 const hidden=await p.evaluate(()=>{const s=document.querySelector('.road-sign').getBoundingClientRect();return [...document.querySelectorAll('.road-place strong')].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>s.top+4&&r.right>s.left&&r.left<s.right&&r.top<s.bottom;}).map(e=>e.textContent);});
 if(hidden.length)throw Error(`the sign lies over battle ${hidden.join(', ')}`);});
try{
 const run=async({name,profile,run,opt})=>{let p;try{p=await open(profile,opt);p.on('pageerror',e=>faults.push(`${name}: ${e.message}`));await run(p);await snap(p,name);}catch(e){missed.push(`${name}: ${e.message.split('\n')[0]}`);if(p)await p.screenshot({path:`${out}/zz-missed-${name}.png`}).catch(()=>{});}finally{await p?.done();}};
 // Two at a time keeps the battles near real speed.
 const q=[...jobs];await Promise.all([0,1].map(async()=>{while(q.length)await run(q.shift());}));
 console.log(JSON.stringify({asked:jobs.length,missed,faults},null,1));
}finally{await browser.close();server.kill();}
