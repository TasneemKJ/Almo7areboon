// Look (Q6) at each written surface on the built page, one shot each: node --experimental-strip-types scripts/look-paper.mjs <out-dir> [ar|en] [WxH]
import {mkdirSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
const {webkit}=createRequire(new URL('../../../tools/package.json',import.meta.url))('playwright-core');
import {defaultProfile,SAVE_KEY,BACKUP_KEY} from '../src/game/save.ts';
import {LANGUAGE_KEY} from '../src/game/locale.ts';
const [out,lang='ar',size='393x852']=process.argv.slice(2),origin='http://127.0.0.1:4525';mkdirSync(out,{recursive:true});
const server=spawn('node',['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4525','--strictPort'],{stdio:'ignore'});await new Promise(r=>setTimeout(r,2500));
const browser=await webkit.launch();
try{
 const [width,height]=size.split('x').map(Number),ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:2,hasTouch:true}),setup=await ctx.newPage();
 await setup.route(`${origin}/__setup`,r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));await setup.goto(`${origin}/__setup`);
 const profile=defaultProfile();Object.assign(profile,{sound:false,wins:2,kills:7,deployed:18,coins:240,unlocked:[true,true,false]});
 await setup.evaluate(({profile,a,b,k,lang})=>{localStorage.setItem(a,JSON.stringify(profile));localStorage.setItem(b,JSON.stringify(profile));localStorage.setItem(k,lang);},{profile,a:SAVE_KEY,b:BACKUP_KEY,k:LANGUAGE_KEY,lang});
 const errors=[],shot=async(name,steps)=>{const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
  try{await page.goto(origin,{waitUntil:'networkidle'});await page.waitForTimeout(900);for(const s of steps){await page.locator(s).first().click({timeout:3000});await page.waitForTimeout(500);}}catch(e){errors.push(`${name}: ${e.message.split('\n')[0]}`);}
  await page.screenshot({path:`${out}/${name}.png`});
  const wide=await page.evaluate(()=>{const d=document.querySelector('.dialog');return d?d.scrollWidth-d.clientWidth:0;});if(wide>0)errors.push(`${name} pans sideways by ${wide}px`);await page.close();};
 const camp=['.entry-actions button:has-text("المخيّم"),.entry-actions button:has-text("Camp")'],focus=id=>[...camp,`[data-camp-station="${id}"]`];
 await shot('0-title',[]);await shot('1-camp',camp);await shot('2-storehouse',focus('storehouse'));await shot('3-company',focus('company'));await shot('4-recruit',[...focus('company'),'[data-camp-recruit="2"]']);
 await shot('5-journal',focus('journal'));await shot('6-notebook',[...focus('journal'),'[data-command="camp-journal"]']);await shot('7-chapters',[...focus('journal'),'[data-command="camp-chapters"]']);
 await shot('8-road',[...focus('company'),'[data-command="camp-evolution"]']);await shot('9-settings',['.entry-actions button:has-text("الإعدادات"),.entry-actions button:has-text("Settings")']);
 const note=[...focus('journal'),'[data-command="camp-journal"]'];await shot('a-cards',[...note,'[data-journey-tab="cards"]']);await shot('b-quests',[...note,'.dialog [data-command="quests"]']);await shot('c-story',[...note,'.dialog [data-command="chronicle"]']);await shot('d-pause',['.entry-actions .big-button','#pause']);
 console.log(JSON.stringify({errors}));
}finally{await browser.close();server.kill();}
