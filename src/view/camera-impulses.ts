export function createCameraImpulseLimiter() {
 let until=-Infinity,priority=-1;
 return {
  request(now:number,duration:number,intensity:number,rank:number,reduced:boolean) {
   if(reduced||![now,duration,intensity,rank].every(Number.isFinite)||duration<=0||intensity<=0)return null;
   if(now<until&&rank<=priority)return null;
   priority=rank;until=now+.25;
   return {duration:Math.min(180,duration),intensity:Math.min(.0025,intensity)};
  },
  reset():void {until=-Infinity;priority=-1;},
 };
}

export function createTraumaShake(maxOffset=6,decay=2.2) {
 let trauma=0,t=0;
 return {
  get trauma():number {return trauma;},
  add(amount:number,reduced=false):number {
   if(reduced||!Number.isFinite(amount)||amount<=0)return trauma;
   trauma=Math.min(1,trauma+amount);
   return trauma;
  },
  step(dt:number,reduced=false):{x:number;y:number} {
   if(reduced||!Number.isFinite(dt)||dt<=0){if(reduced)trauma=0;return {x:0,y:0};}
   trauma=Math.max(0,trauma-dt*decay);
   if(trauma<=0){t=0;return {x:0,y:0};}
   t+=dt;
   const mag=trauma*trauma*maxOffset;
   return {x:mag*Math.sin(t*47),y:mag*Math.cos(t*53)};
  },
  reset():void {trauma=0;t=0;},
 };
}
