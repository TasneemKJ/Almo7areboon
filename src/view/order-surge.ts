import type { BattleOrder } from '../game/battle-orders.ts';
import type { Side } from '../game/types.ts';

/** How Advance shows on a marching player troop: a forward lean (degrees) and dust kicked more often (seconds).
 * Blind round 2026-12-08: a 15% speed gain alone read as no effect. The view eases the lean in and out. */
export function orderSurge(order:BattleOrder|null,side:Side,moving:boolean,reduced:boolean):{lean:number;dustEvery:number}{
 if(order!=='advance'||side!=='player'||!moving)return {lean:0,dustEvery:.28};
 return {lean:reduced?0:7,dustEvery:.09};
}
