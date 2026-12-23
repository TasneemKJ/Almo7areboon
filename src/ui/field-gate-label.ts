import {signWaiting} from '../game/first-push.ts';
import type {BattleState} from '../game/types.ts';
import {tr} from './i18n.ts';

/** Short native labels for painted gate interaction targets.
 * Simulation/charge and order admission remain owned by game/orderStatus. */
export function gateChoiceLabel(kind:'hold'|'advance',ready:boolean,active:boolean):string {
 if(active)return kind==='hold'?tr('Holding','ثابتون'):tr('Advancing','متقدّمون');
 if(ready)return kind==='hold'?tr('Hold','اثبُت'):tr('Advance','تقدّم');
 return kind==='hold'?tr('Hold · 60 momentum','اثبُت · 60 من الزخم'):tr('Advance · 60 momentum','تقدّم · 60 من الزخم');
}

/**
 * How far (CSS px) a revealed gate label sits above its hit box so it clears the base health bar painted above the
 * gate (bar top is 21 art units above the hit box for storybook bases, 41 for the older vector bases).
 */
export function gateLabelLift(scale:number,storybook:boolean):number {
 const s=Number.isFinite(scale)&&scale>0?scale:1;
 return Math.round((storybook?21:41)*s+4);
}

/** The field stands waiting and its line asks for a gate: both gates take the order until one is given. */
export const gateAsked=(state:Readonly<BattleState>):boolean=>signWaiting(state)!==null;
/** The whole drawn gate, wall and door, in CSS pixels: what an asked player taps. */
export const askedGateBox=(hold:boolean,scale:number,groundY:number,w:number)=>{const width=136*scale;return {x:hold?0:w-width,y:(groundY-80)*scale,width,height:112*scale};};
