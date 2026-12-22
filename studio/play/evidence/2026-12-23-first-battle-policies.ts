import { Game } from './src/game/simulation.ts';
import { chargerHoldDue } from './src/game/first-push.ts';
const N=60;
function rng(s:number){let q=s>>>0||1;return()=>{q=(q+0x6d2b79f5)>>>0;let t=q;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
type P='sends only'|'holds late'|'learns after a blow'|'holds each time'|'advance always'|'slow sender';
const G=globalThis as any;
function play(pol:P,seed:number){const r=rng(seed);Math.random=rng(1000+seed);const g:any=new Game();g.dispatch({type:'start'});let next=1,due=-1;
 const slow=pol==='slow sender'?2.2:1;
 for(let t=0;g.state.phase==='running'&&t<240;t+=.1){
  if(t>=next){g.dispatch({type:'spawn',kind:0});next+=(.95+r()*.8)*slow}
  const d=chargerHoldDue(g.state);if(d&&due<0)due=t;if(!d)due=-1;
  const hit=(g.state.stats.chargerStrikes??0)>0;const hold=(w:number)=>{if(d&&t-due>=w)g.dispatch({type:'order',order:'hold'})};
  if(pol==='holds each time')hold(.8);if(pol==='holds late')hold(2.2);if(pol==='learns after a blow'&&hit)hold(1.2);
  if(pol==='advance always')g.dispatch({type:'order',order:'advance'});
  g.step(.1);g.drainEvents()}
 return{won:g.state.phase==='won',t:g.state.time,hp:g.state.playerHp/g.state.playerMaxHp}}
const V:Record<string,any>={'today: one, whole gate':{at:[12],share:1},'before 19 Dec: one, quarter':{at:[16],share:.25,open:1},'two, half each':{at:[12,28],share:.5},'two, 60% each':{at:[14,30],share:.6},'three, 40% each':{at:[14,28,42],share:.4},'three, 34% each':{at:[14,28,42],share:.34}};
for(const[k,v]of Object.entries(V)){G.T=v;console.log(k);for(const p of['sends only','slow sender','advance always','learns after a blow','holds late','holds each time']as P[]){const x=Array.from({length:N},(_,i)=>play(p,i+1)),w=x.filter(a=>a.won);console.log('   ',p.padEnd(20),'wins',String(Math.round(w.length/N*100)).padStart(3)+'%','  length',(x.reduce((a,b)=>a+b.t,0)/N).toFixed(0)+'s','  gate left when won',w.length?Math.round(w.reduce((a,b)=>a+b.hp,0)/w.length*100)+'%':'-')}}
