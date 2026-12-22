import { Game } from './src/game/simulation.ts';
const N=200,G=globalThis as any;G.T={at:[],share:.5};
function rng(s:number){let q=s>>>0||1;return()=>{q=(q+0x6d2b79f5)>>>0;let t=q;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
// threats: kind r (runner: answer hold) or a (archers drawing on the gate: answer advance). Sign for `sign` s, then it lands unless the answer is standing.
// An answer needs the order free: one order at a time, a new one may replace the old.
function play(hand:string,pol:string,seed:number,o:any){const r=rng(seed),b=rng(5000+seed);Math.random=rng(1000+seed);const g:any=new Game();g.dispatch({type:'start'});
 const n=o.times.length,ks:string[]=o.times.map(()=>b()<.5?'r':'a');if(new Set(ks).size<2)ks[n-1]=ks[0]==='r'?'a':'r';
 let next=1,left=2;const know:any={r:pol==='knows both',a:pol==='knows both'};const max=g.state.playerMaxHp;let i=0,cur:any=null,blows=0,free=0;
 for(let t=0;g.state.phase==='running'&&t<240;t+=.1){const s=g.state;
  if(t>=next){g.dispatch({type:'spawn',kind:0});if(hand==='steady')next+=.95+r()*.8;else if(--left>0)next+=.8;else{left=hand==='bursts'?2+Math.floor(r()*4):2+Math.floor(r()*2);next+=hand==='bursts'?4+r()*3:6+r()*3}}
  if(!cur&&i<n&&t>=o.times[i]){cur={k:ks[i],land:t+o.sign,see:t+1.2+r()*1.6,done:false};i++}
  if(cur){const right=cur.k==='r'?'hold':'advance';
   if(!cur.done&&t>=cur.see){let a:string|null=null;
    if(pol==='always hold')a='hold';if(pol==='always advance')a='advance';if(pol==='guesses')a=r()<.5?'hold':'advance';
    if(pol==='knows both'||(pol==='learns each sign'&&know[cur.k]))a=right;else if(pol==='learns each sign')a=r()<.5?'hold':'advance';
    if(a){cur.a=a;s.orders.charge=100;s.orders.active=null;s.orders.until=0;g.dispatch({type:'order',order:a})}cur.done=true}
   if(t>=cur.land){if(cur.a!==right){blows++;s.playerHp-=Math.min(blows===1?s.playerHp-1:s.playerHp,Math.round(max*o.share))}know[cur.k]=true;cur=null;if(s.playerHp<=0)return{won:false,t,hp:0}}}
  g.step(.1);g.drainEvents()}
 return{won:g.state.phase==='won',t:g.state.time,hp:g.state.playerHp/max}}
for(const[k,o]of Object.entries({'three signs, half the gate':{times:[10,20,30],sign:6,share:.5},'four signs, half':{times:[9,17,25,33],sign:6,share:.5},'four signs, 34%':{times:[9,17,25,33],sign:6,share:.34}})as any){console.log('\n'+k);
 for(const p of['sends only','always hold','always advance','guesses','learns each sign','knows both']){console.log('  '+p.padEnd(20)+['steady','bursts','slow bursts'].map(h=>{const x=Array.from({length:N},(_,i)=>play(h,p,i+1,o)),w=x.filter(a=>a.won);return `${h} ${String(Math.round(w.length/N*100)).padStart(3)}% ${Math.round(x.reduce((a,b)=>a+b.t,0)/N)} s`}).join('   '))}}
