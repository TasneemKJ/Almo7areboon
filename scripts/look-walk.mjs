// Look (Q6) at one troop's walk on the built page, a close picture every 0.2 s: node scripts/look-walk.mjs <out-dir> [chapter 0-5] [troop 0-2]
import {mkdirSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
const {webkit}=createRequire(new URL('../../../tools/package.json',import.meta.url))('playwright-core');
import {defaultProfile,SAVE_KEY,BACKUP_KEY} from '../src/game/save.ts';
import {LANGUAGE_KEY} from '../src/game/locale.ts';
const [out,age='0',kind='0']=process.argv.slice(2),origin='http://127.0.0.1:4524';mkdirSync(out,{recursive:true});
const server=spawn('node',['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4524','--strictPort'],{stdio:'ignore'});await new Promise(r=>setTimeout(r,2500));
const browser=await webkit.launch();
try{
 const ctx=await browser.newContext({viewport:{width:393,height:852},deviceScaleFactor:3,hasTouch:true}),setup=await ctx.newPage();
 await setup.route(`${origin}/__setup`,r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));await setup.goto(`${origin}/__setup`);
 const profile=defaultProfile();Object.assign(profile,{sound:false,age:Number(age),enemyAge:Number(age),wins:3,unlocked:[true,true,true]});
 await setup.evaluate(({p,a,b,k})=>{localStorage.setItem(a,p);localStorage.setItem(b,p);localStorage.setItem(k,'ar');},{p:JSON.stringify(profile),a:SAVE_KEY,b:BACKUP_KEY,k:LANGUAGE_KEY});await setup.close();
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(origin,{waitUntil:'networkidle'});await page.waitForTimeout(1500);
 for(let i=0;i<4&&!(await page.locator('.unit-card[data-unit]:visible').count());i++){await page.getByRole('button',{name:/^\s*(تابع|العب|ابدأ|إلى المعركة|المعركة)/}).first().click({timeout:3000}).catch(async()=>{console.log((await page.locator('button:visible').allInnerTexts()).join(' | '));});await page.waitForTimeout(1200);}
 const card=page.locator(`.unit-card[data-unit="${kind}"]`);
 const t0=Date.now();while(Date.now()-t0<25000){await card.click({timeout:300}).catch(()=>{});if(await page.evaluate(()=>/"player":[1-9]|units/.test(JSON.stringify(document.querySelector('canvas')?.dataset??{}))))break;await page.waitForTimeout(400);if(Date.now()-t0>9000)break;}
 const s=Date.now(),at=[];for(let i=0;i<20;i++){while(Date.now()-s<i*200)await page.waitForTimeout(5);at.push(Date.now()-s);await page.screenshot({path:`${out}/${String(i).padStart(2,'0')}.png`,clip:{x:40,y:395,width:200,height:110}});}
 await page.screenshot({path:`${out}/full.png`});console.log(JSON.stringify({errors,at}));
}finally{await browser.close();server.kill();}
