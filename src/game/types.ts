import type { Sign, SignState } from './first-push.ts';
import type { BattleOrder, BattleOrders } from './battle-orders.ts';
import type { ChronicleProgress, ChronicleAction, ChronicleReceipt } from './chronicle.ts';
import type { ChronicleBattle, ChronicleCue, ChronicleUnitMarks } from './chronicle-combat.ts';
import type { CombatTrait } from './role-traits.ts';
import type { WaveStatus } from './encounters.ts';
export type UnitKind = 0 | 1 | 2;
export type Side = 'player' | 'enemy';
export type Phase = 'ready' | 'running' | 'won' | 'lost';
export type Skill = 'freeze' | 'meteor' | 'food';
export interface UnitDef { name: string; role: string; cost: number; hp: number; damage: number; speed: number; range: number; interval: number; }
export interface Era { name: string; year: string; color: string; ground: string; units: [UnitDef,UnitDef,UnitDef]; evolveCost: number; }
export interface BattleStats { ordersCast?: number; chargerStrikes?: number; deployed: number; kills: number; foodSpent: number; peakArmy: number; damageDealt: number; damageTaken: number; skillsCast: number; gateDamageTaken: number; deployedByKind: [number,number,number]; maxFreezeTargets: number; meteorKills: number; damageByKind?: [number,number,number]; }
export interface ChapterMasteryRecord { earnedMask: number; bestSeconds: number | null; bestGateDamage: number | null; }
export interface MasteryProgress { timeline: number; chapters: [ChapterMasteryRecord,ChapterMasteryRecord,ChapterMasteryRecord,ChapterMasteryRecord,ChapterMasteryRecord,ChapterMasteryRecord]; }
export type VictorySettlement = { settlement: 'legacy' } | { settlement: 'mastery-v1'; eligibleMask: number; newMask: number; masteryCoins: number; masteryGems: number };
export type PendingVictory = { story?: ChronicleReceipt; stats?: BattleStats; timeline: number; battle: number; earned: number; seconds: number; playerHp: number } & VictorySettlement;
export type LegacyChoice = 'hearth' | 'watch' | 'stillness';
export type LegacyRank = 0 | 1 | 2 | 3;
export interface LegacyProgress { rank: LegacyRank; selected: LegacyChoice; }
export interface LegacyEffects { startingFood: number; gateFactor: number; freezeSeconds: number; }
export interface PrestigePreview { expectedTimeline: number; nextTimeline: number; currentEnemyFactor: number; nextEnemyFactor: number; earnedSeals: number; rankBefore: LegacyRank; rankAfter: LegacyRank; choice: LegacyChoice; effects: LegacyEffects; timelineGemCredit: number; gemsBefore: number; gemsAfter: number; nextRank: { rank: 2 | 3; remainingSeals: number } | null; }
export interface Profile { version: 4 | 5; chronicle?: ChronicleProgress; legacy: LegacyProgress; mastery: MasteryProgress; timeline: number; age: number; enemyAge: number; furthestBattle: number; coins: number; gems: number; foodLevel: number; baseLevel: number; unlocked: [boolean,boolean,boolean]; cards: number[]; summonCount: number; summonSeed: number; pendingVictory: PendingVictory | null; kills: number; wins: number; deployed: number; claimed: string[]; dailyDay: number; dailyStreak: number; sound: boolean; speed: 1 | 2; motion: 'system' | 'reduced'; graceDay?: number; marks?: true; played?: true; lastSeen?: number; weekly?: { week: number; baseSeals: number; claimed?: true }; introPending?: true; lossStreak?: number; dusk?: DuskStamp; smithy?: Smithy; }
export interface Unit extends ChronicleUnitMarks { charger?: boolean; sign?: Sign; /** which of the battle's waves an enemy came with */ wave?: number; id: number; side: Side; kind: UnitKind; age: number; x: number; lane: number; hp: number; maxHp: number; attackTimer: number; attacking: boolean; hitFlash: number; }
export interface BattleState { signs?: SignState; stones?: StoneState; chargerReleased?: boolean; chargersSent?: number; lateCharges?: boolean; dusk?: DuskBattle; smith?: SmithBattle; orders?: BattleOrders; chronicle?: ChronicleBattle; stats: BattleStats; phase: Phase; paused: boolean; time: number; food: number; playerHp: number; playerMaxHp: number; enemyHp: number; enemyMaxHp: number; units: Unit[]; wave: number; totalWaves: number; earned: number; freezeUntil: number; skillsUsed: Skill[]; }
export interface GameEvent { kind?: UnitKind; order?: BattleOrder; storyCue?: ChronicleCue; trait?: CombatTrait; outcome?: 'charging'|'stopped'|'struck'; sign?: Sign; source?: Pick<Unit, 'id'|'x'|'lane'|'side'|'age'|'kind'>; target?: 'unit'|'base'; type: 'charger'|'stone'|'order'|'spawn'|'hit'|'death'|'coin'|'win'|'lose'|'skill'|'upgrade'|'evolve'; x?: number; lane?: number; side?: Side; amount?: number; skill?: Skill; cardIndices?: number[]; }
import type { PreferenceAction } from './preferences.ts';
import type { StoneState } from './stones.ts';
import type { DuskBattle, DuskStamp } from './dusk-raid.ts';
import type { SmithAction, SmithBattle, Smithy } from './smithy.ts';
export type Action = ChronicleAction | PreferenceAction | {type:'order';order:BattleOrder} | {type:'prestige';expectedTimeline:number;legacy:LegacyChoice} | {type:'select-legacy';legacy:LegacyChoice} | {type:'start'|'retry'|'next'|'evolve'|'pause'|'retreat'} | {type:'spawn';kind:UnitKind;lane?:number} | {type:'unlock';kind:UnitKind} | {type:'upgrade';stat:'food'|'base'} | {type:'skill';skill:Skill} | {type:'claim';id:string} | {type:'daily';day:number} | {type:'weekly-sync';week:number;earned?:number} | {type:'weekly';week:number} | {type:'select-battle';battle:number} | {type:'summon';count?:1|10|50} | {type:'dusk';day:number;lit:boolean} | {type:'dusk-lamp';x:number} | SmithAction;
export interface DeploymentStatus { allowed: boolean; reason: 'available'|'invalid'|'locked'|'ready'|'paused'|'food'|'capacity'|'blocked'; missingFood: number; waitSeconds: number; }
export interface GamePort { profile: Profile; state: BattleState; dispatch(action: Action): boolean; step(dt: number): void; drainEvents(): GameEvent[]; waveStatus?(): WaveStatus; }
