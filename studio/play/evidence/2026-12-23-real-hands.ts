import { Game } from './src/game/simulation.ts';
import { chargerHoldDue } from './src/game/first-push.ts';
const N=100,G=globalThis as any;
function rng(s:number){let q=s>>>0||1;return()=>{q=(q+0x6d2b79f5)>>>0;let t=q;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
type Hand='steady'|'bursts'|'slow bursts';
// bursts: 2 to 5 taps 0.8 s apart, then a look of 4 to 7 s (logs of buyers 2 and 3); slow bursts: 2 to 3 taps, looks of 6 to 9 s
function play(hand:Hand,pol:string,kinds:(s:any,r:()=>number)=>number,seed:number){const r=rng(seed);Math.random=rng(1000+seed);const g:any=new Game();
 if(G.T.archer){g.profile.unlocked[1]=true}
 g.dispatch({type:'start'});let next=1,left=2,due=-1,seen=0;const blows:number[]=[];let max=g.state.playerMaxHp;
 for(let t=0;g.state.phase==='running'&&t<240;t+=.1){const s=g.state;
  if(t>=next){g.dispatch({type:'spawn',kind:kinds(s,r)});
   if(hand==='steady')next+=.95+r()*.8;else if(--left>0)next+=.8;else{left=hand==='bursts'?2+Math.floor(r()*4):2+Math.floor(r()*2);next+=hand==='bursts'?4+r()*3:6+r()*3}}
  const d=chargerHoldDue(s);if(d&&due<0){due=t;seen=1.2+r()*1.6}if(!d)due=-1;const hit=(s.stats.chargerStrikes??0)>0;
  if(pol==='learns'&&hit&&d&&t-due>=seen)g.dispatch({type:'order',order:'hold'});
  if(pol==='reads'&&d&&t-due>=seen)g.dispatch({type:'order',order:'hold'});
  if(pol==='hold early'&&!hit)g.dispatch({type:'order',order:'hold'});
  if(pol==='early, then learns'){if(!hit)g.dispatch({type:'order',order:'hold'});else if(d&&t-due>=seen)g.dispatch({type:'order',order:'hold'})}
  if(pol==='always advance')g.dispatch({type:'order',order:'advance'});
  const h=s.playerHp;g.step(.1);for(const e of g.drainEvents()as any[])if(e.type==='charger'&&e.outcome==='struck')blows.push(Math.round(e.amount/max*100))}
 return{won:g.state.phase==='won',t:g.state.time,hp:g.state.playerHp/max,blows,mom:0}}
const only0=()=>0,only1=()=>1,mix=(s:any,r:any)=>r()<.5?0:1;
const T0={at:[12],share:1,open:0};
const set=(process.argv[2]??'runner');
const V:any=set==='runner'?{'today':T0,'A 12,28 half':{at:[12,28],share:.5,wind:3,keep:1,free:1,open:1},'B 12,26 half':{at:[12,26],share:.5,wind:3,keep:1,free:1,open:1},'C 12,24 half':{at:[12,24],share:.5,wind:3,keep:1,free:1,open:1},'D 12,24,36 40%':{at:[12,24,36],share:.4,wind:3,keep:1,free:1,open:1}}
 :{'A + archer':{at:[12,28],share:.5,wind:3,keep:1,free:1,open:1,archer:1}};
const show=(l:string,x:any[])=>{const w=x.filter(a=>a.won);return `${l.padEnd(38)}${String(Math.round(w.length/x.length*100)).padStart(4)}%  ${String(Math.round(x.reduce((a,b)=>a+b.t,0)/x.length)).padStart(3)} s  gate ${w.length?String(Math.round(w.reduce((a,b)=>a+b.hp,0)/w.length*100)).padStart(3)+'%':'  - '}  blows e.g. ${JSON.stringify(x[0].blows)}`};
for(const[k,v]of Object.entries(V)){G.T=v;console.log('\n'+k);
 for(const h of['steady','bursts','slow bursts']as Hand[]){
  if(set==='runner')for(const p of['sends only','always advance','hold early','early, then learns','learns','reads'])console.log('  '+show(h+' / '+p,Array.from({length:N},(_,i)=>play(h,p,only0,i+1))));
  else for(const[n,f]of[['guards only',only0],['archers only',only1],['half and half',mix]]as any)for(const p of['sends only','reads'])console.log('  '+show(h+' / '+n+' / '+p,Array.from({length:N},(_,i)=>play(h,p,f,i+1))))}}
