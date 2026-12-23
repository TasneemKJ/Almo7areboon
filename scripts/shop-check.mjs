// Buy, cancel, fail and restore on the built page with a stand-in App Store: node scripts/shop-check.mjs [out dir]
// It answers the messages the iPhone app does (src/ui/app-bridge.ts). It proves the page's half; the real App Store sheet is not here.
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {defaultProfile,SAVE_KEY,BACKUP_KEY} from '../src/game/save.ts';
import {LANGUAGE_KEY} from '../src/game/locale.ts';
const studio=new URL('../../../tools/',import.meta.url),out=process.argv[2];
const {webkit}=createRequire(new URL('package.json',studio))('playwright-core');
const {serveDir}=await import(new URL('fast-clock.mjs',studio).href);
const srv=await serveDir(fileURLToPath(new URL('../dist',import.meta.url))),browser=await webkit.launch(),page=await browser.newPage({viewport:{width:393,height:852},hasTouch:true});
const errors=[];page.on('pageerror',e=>errors.push(String(e)));
const profile=defaultProfile();Object.assign(profile,{sound:false,wins:3});
await page.addInitScript(({profile,a,b,k})=>{
 if(!localStorage.getItem(a)){localStorage.setItem(a,JSON.stringify(profile));localStorage.setItem(b,JSON.stringify(profile));localStorage.setItem(k,'en');}
 const prices={fullGame:'$4.99',lamplighterMonthly:'$1.99',lamplighterYearly:'$14.99'};
 const paid=()=>JSON.parse(localStorage.getItem('standin-paid')||'{}'); // Apple's memory of the account, not the game's
 window.__answer='yes';const say=u=>setTimeout(()=>window.almoApp.update({prices,...u}),60);
 const post=m=>{const {type,data}=m;(window.__asked||=[]).push(m);
  if(type==='price')say({});
  if(type==='buy'){if(window.__answer==='yes'){const p={...paid(),[data?.id??data]:true};localStorage.setItem('standin-paid',JSON.stringify(p));say({owned:p,status:''});}else say({status:window.__answer});}
  if(type==='restore'){const p=paid();say({owned:p,status:Object.keys(p).length?'':'nothing'});}};
 Object.defineProperty(window,'webkit',{value:{messageHandlers:{almo7areboon:{postMessage:post}}},configurable:true});
 window.__almoAppBoot={owned:{},prices};
},{profile,a:SAVE_KEY,b:BACKUP_KEY,k:LANGUAGE_KEY});
const results=[],check=(what,ok)=>{results.push(!!ok);console.log(ok?'ok  ':'FAIL',what);};
const owned=()=>page.evaluate(()=>({...window.almoApp.owned})),answer=a=>page.evaluate(a=>{window.__answer=a;},a);
const press=async c=>{await page.locator(`#modal-layer [data-command="${c}"]`).first().click({timeout:4000});await page.waitForTimeout(350);};
const words=()=>page.locator('#modal-layer').innerText();
const open=async card=>{await page.goto(srv.url);await page.waitForTimeout(1500);await page.locator('.entry-actions [data-command="settings"]:visible, #entry-settings:visible').first().click();await page.waitForTimeout(400);await press(card);};
try{
 await open('full-journey');
 check('nothing is owned at first',!(await owned()).fullGame);
 check('the price is the store\'s own',/\$4\.99/.test(await words()));
 await press('restore-purchases');check('restore with nothing bought says so and opens nothing',!(await owned()).fullGame&&/No earlier purchase/.test(await words()));
 await answer('failed');await press('buy-full-journey');check('a failed purchase opens nothing and says so',!(await owned()).fullGame&&/did not go through/.test(await words()));
 await answer('');await press('buy-full-journey');check('a cancelled purchase opens nothing and the button works again',!(await owned()).fullGame&&await page.locator('#modal-layer [data-command="buy-full-journey"]').isEnabled());
 await answer('yes');await press('buy-full-journey');check('buying opens chapters 4 to 6 and not the Lamplighter',(await owned()).fullGame&&!(await owned()).lamplighterMonthly);
 if(out)await page.screenshot({path:`${out}/shop-owned.png`});
 check('nothing bought is written in the save',!/fullGame|lamplighter(Monthly|Yearly)/.test(await page.evaluate(k=>localStorage.getItem(k)||'',SAVE_KEY)));
 await open('full-journey');check('a new install owns nothing until it is asked',!(await owned()).fullGame);
 await press('restore-purchases');check('restore brings chapters 4 to 6 back',(await owned()).fullGame);
 await page.evaluate(()=>localStorage.removeItem('standin-paid'));await open('lamplighter');
 check('both subscription prices are the store\'s own',/\$1\.99/.test(await words())&&/\$14\.99/.test(await words()));
 const plan=await page.locator('#modal-layer [data-command*="lamplighter"]').first().getAttribute('data-command');
 await press(plan);const o=await owned();check('subscribing opens the Lamplighter and not the chapters',(o.lamplighterMonthly||o.lamplighterYearly)&&!o.fullGame);
}catch(e){check(String(e).split('\n')[0],false);if(out)await page.screenshot({path:`${out}/shop-stuck.png`});}
console.log(results.every(Boolean)&&!errors.length?'SHOP OK':'SHOP FAILED',errors);await browser.close();srv.close();process.exit(results.every(Boolean)&&!errors.length?0:1);
