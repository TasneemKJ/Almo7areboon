// Hold across chapters 1-5: a realistic army (age = chapter), round-robin taps every ~0.8 s; orders: none, or Hold whenever it can be cast.
import { Game } from '../../src/game/simulation.ts';
import { defaultProfile } from '../../src/game/save.ts';
import { canIssueOrder } from '../../src/game/battle-orders.ts';
const seeded=(s:number)=>{let x=s>>>0||1;return()=>{x=(x+0x6d2b79f5)>>>0;let t=x;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};};
const out:Record<string,unknown>[]=[];
for(const chapter of [1,2,3,4,5])for(const pol of ['none','hold']){
  let won=0,lost=0,stalled=0,sec=0,gate=0;
  for(let seed=1;seed<=40;seed++){
    const rnd=seeded(seed);Math.random=seeded(1000+seed);
    const p=defaultProfile();p.age=chapter;p.enemyAge=chapter;p.furthestBattle=chapter;p.foodLevel=3+chapter;p.baseLevel=chapter;p.unlocked=[true,true,true];
    const g=new Game(p);g.dispatch({type:'start'});let next=0.5,k=0;
    while(g.state.phase==='running'&&g.state.time<300){const s=g.state;
      if(pol==='hold'&&canIssueOrder(s,'hold'))g.dispatch({type:'order',order:'hold'});
      if(s.time>=next){if(g.dispatch({type:'spawn',kind:(k%3) as 0|1|2}))k++;next=s.time+0.6+rnd()*0.4;}
      g.step(0.1);}
    if(g.state.phase==='won'){won++;sec+=g.state.time;}else if(g.state.phase==='lost')lost++;else stalled++;
    gate+=g.state.stats.gateDamageTaken;
  }
  out.push({chapter,pol,won,lost,stalled,meanWin:won?+(sec/won).toFixed(1):null,meanGate:+(gate/40).toFixed(0)});
}
console.log(JSON.stringify(out));
