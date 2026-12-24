import { createBattleOrders, earnMomentum, issueBattleOrder, activeBattleOrder, ORDER_EFFECTS } from './battle-orders.ts';
import { SPOILS, STONES, stonesLeft, wavesJustBroken } from './stones.ts';
import { chargerBattle, chargeTimes, releaseCharger, releaseSigns, SIGN_CHAPTERS, signBattle, signHolds, actCharger, type ChargerHost } from './first-push.ts';
import { normalizeChronicle, chronicleEncounter, recordChronicleWin, type ChronicleAction } from './chronicle.ts';
import { planChronicleAction } from './chronicle-actions.ts';
import { createChronicleBattle, chronicleStartingFood, chronicleGateFactor, chronicleSpawn, toggleRally, chronicleDamage, chronicleBaseDamage, chronicleAfterHit, chronicleSkill, captainSkill, chronicleTick, chronicleOutcome, type ChronicleHost } from './chronicle-combat.ts';
import { isLegacyChoice, legacyEffects, prestigePreview } from './prestige.ts';
import { advanceStatus, canRetry, createMastery, masteryAward } from './mastery.ts';
import { spawnSpot } from './unit-movement.ts';
import { beginDusk, DUSK_ACTIONS, duskEncounter, placeDuskLamp, settleDusk } from './dusk-raid.ts';
import { carryHome, dropBlades, leaveField, noteFall, smithAction, troopDef } from './smithy.ts';
import { companyEncounter, encounterForAge, rallyLevel, rallyPower, RALLY_FOOD, STALEMATE_SECONDS, scheduledSpawns, type Encounter, type ScheduledSpawn, type WaveStatus } from './encounters.ts';
import { resolveRoleHit, sweepTarget } from './role-traits.ts';
import { battleStats } from './statistics.ts';
import { advanceUnit } from './unit-movement.ts';
import { applyPendingVictory, victoryStory } from './victory-restore.ts';
import { ERAS, battleCoinScale, cardBonus, foodRate } from './data.ts';
import { defaultProfile, loadProfile } from './save.ts';
import { upgradeStatusFor, waveStatusFor, type UpgradeStatus } from './status-queries.ts';
import { claimDaily, claimQuest, claimWeekly, evolve, summonCards, syncWeek, unlockTroop, upgradeBase, type EconomyPort } from './economy-actions.ts';
import { applyPreference } from './preferences.ts';
import type { Action, BattleState, DeploymentStatus, GameEvent, GamePort, Profile, Side, Skill, Unit, UnitKind } from './types.ts';

const FIXED_STEP = 1 / 60;
type ActionOf<T extends Action['type']> = Action & { type: T };

export class Game implements GamePort {
  profile: Profile;
  state: BattleState;
  private events: GameEvent[] = [];
  private encounter: Encounter = encounterForAge(0);
  private schedule: readonly ScheduledSpawn[] = [];
  private nextSpawn = 0;
  private nextId = 1;
  private playerLane = 0;
  private enemyLane = 0;
  private accumulator = 0;
  private damageEarnings = 0;
  private rewardRemainder = 0;
  private tickBonuses: ReturnType<typeof cardBonus> | null = null;
  private bonuses() { return this.tickBonuses ?? cardBonus(this.profile); }

  /** The narrow view of this game that the economy actions (unlock, upgrade, evolve, cards, rewards) work through. */
  private readonly economy: EconomyPort;
  private duskSnapshot = ''; // the profile when the wall lamps were lit (dusk-raid.ts settleDusk restores it)

  constructor(profile: Profile = defaultProfile()) {
    const self = this;
    this.economy = {
    get profile() { return self.profile; },
    get phase() { return self.state.phase; },
    canPrepare: () => self.canPrepare(),
    spend: cost => self.spend(cost),
    upgradeAllowed: stat => self.upgradeStatus(stat).allowed,
    refreshBaseHealth: () => self.refreshBaseHealth(),
    restartBattle: () => { self.state = self.newBattle(); },
    restorePendingVictory: () => self.restorePendingVictory(),
    emit: event => { self.events.push(event); },
  };
    this.profile = loadProfile({ getItem: () => JSON.stringify(profile) });
    this.state = this.newBattle();
    this.restorePendingVictory();
  }

  private restorePendingVictory(): void {
    const victory = this.profile.pendingVictory;
    if (!victory) return;
    applyPendingVictory(this.state, victory);
    this.nextSpawn = this.schedule.length;
  }

  private newBattle(): BattleState {
    this.events = [];
    this.profile.chronicle=normalizeChronicle(this.profile.chronicle,this.profile.timeline,this.profile.enemyAge);
    this.buildEncounter();
    this.nextSpawn = 0;
    this.nextId = 1;
    const playerHp = this.baseHealth();
    const enemyHp = Math.round(160 * 1.65 ** this.profile.enemyAge * this.timelinePower() * rallyPower(this.profile));
    this.accumulator = 0;
    this.damageEarnings = 0;
    this.rewardRemainder = 0;
    this.playerLane = 0;
    this.enemyLane = 0;
    return { orders: createBattleOrders(), chronicle: createChronicleBattle(this.profile), stats: battleStats(), phase: 'ready', paused: false, time: 0, food: Math.min(99,legacyEffects(this.profile.legacy).startingFood+chronicleStartingFood(this.profile)+((chargerBattle(this.profile)&&(!this.profile.chronicle?.enabled||(this.profile.chronicle.route==='road'&&!this.profile.chronicle.expedition))?0:rallyLevel(this.profile))?RALLY_FOOD:0)), playerHp, playerMaxHp: playerHp, enemyHp, enemyMaxHp: enemyHp, units: [], wave: 0, totalWaves: this.encounter.waves.length, earned: 0, freezeUntil: 0, skillsUsed: [] };
  }

  private buildEncounter(): void { const base = companyEncounter(this.profile, chronicleEncounter(encounterForAge(this.profile.enemyAge),this.profile.chronicle!,this.profile.enemyAge)); this.encounter = this.state?.dusk ? duskEncounter(base) : base; this.schedule = scheduledSpawns(this.encounter); if (this.state) this.state.totalWaves = this.encounter.waves.length; }
  private baseHealth(): number { return Math.round(180 * 1.65 ** this.profile.age * (1 + this.profile.baseLevel * 0.4) * this.bonuses().base * legacyEffects(this.profile.legacy).gateFactor * chronicleGateFactor(this.profile)); }
  private refreshBaseHealth(): void {
    const nextMaxHp = this.baseHealth();
    this.state.playerHp = this.state.phase === 'lost' ? 0 : Math.max(0, Math.min(nextMaxHp, this.state.playerHp + nextMaxHp - this.state.playerMaxHp));
    this.state.playerMaxHp = nextMaxHp;
  }

  private timelinePower(): number { return 1 + (this.profile.timeline - 1) * 0.22; }
  private isActive(): boolean { return this.state.phase === 'running' && !this.state.paused; }
  private canPrepare(): boolean { return this.state.phase !== 'running' || this.state.paused; }

  private chronicleHost(): ChronicleHost {
    return {hurt:(unit,damage)=>this.hurt(unit,damage),spawnEnemy:(kind)=>this.spawn('enemy',kind)?this.state.units[this.state.units.length-1]:undefined,emit:event=>this.events.push(event)};
  }

  dispatch(action: Action): boolean {
    if(action.type==='rally'){const changed=toggleRally(this.profile,this.state);if(changed)this.events.push({type:'hit',storyCue:'rally',x:235,amount:0});return changed;}
    if((this.profile.chronicle?.expedition||this.state.dusk)&&['next','prestige','select-battle','evolve'].includes(action.type))return false;
    if(this.state.dusk&&!this.state.dusk.settled&&!DUSK_ACTIONS.has(action.type))return false;
    if(action.type.startsWith('chronicle-')){const plan=planChronicleAction(this.profile,this.state,action as ChronicleAction);if(!plan)return false;this.profile.chronicle=plan.chronicle;this.profile.enemyAge=plan.enemyAge;if(plan.reset){this.profile.pendingVictory=null;this.state=this.newBattle();}return true;}
    if (!Object.hasOwn(Game.ACTION_HANDLERS, action.type)) return false;
    // Each handler narrows its own action type; the table key guarantees the match.
    const changed = Game.ACTION_HANDLERS[action.type]!(this, action as never); settleDusk(this.profile, this.state, this.duskSnapshot); dropBlades(this.profile, this.state); return changed;
  }

  /** One handler per action type; each returns whether it changed anything. */
  private static readonly ACTION_HANDLERS: Partial<Record<Action['type'], (game: Game, action: never) => boolean>> = {
    'order': (game, action: ActionOf<'order'>) => game.doOrder(action),
    'start': (game, action: ActionOf<'start'>) => game.doStart(action),
    'retreat': (game, action: ActionOf<'retreat'>) => game.doRetreat(action),
    'pause': (game, action: ActionOf<'pause'>) => game.doPause(action),
    'spawn': (game, action: ActionOf<'spawn'>) => game.doSpawn(action),
    'skill': (game, action: ActionOf<'skill'>) => game.doSkill(action),
    'retry': (game, action: ActionOf<'retry'>) => game.doRetry(action),
    'next': (game, action: ActionOf<'next'>) => game.doNext(action),
    'prestige': (game, action: ActionOf<'prestige'>) => game.doPrestige(action),
    'select-legacy': (game, action: ActionOf<'select-legacy'>) => game.doSelectLegacy(action),
    'select-battle': (game, action: ActionOf<'select-battle'>) => game.doSelectBattle(action),
    'unlock': (game, action: ActionOf<'unlock'>) => unlockTroop(game.economy, action),
    'upgrade': (game, action: ActionOf<'upgrade'>) => upgradeBase(game.economy, action),
    'evolve': (game) => evolve(game.economy),
    'summon': (game, action: ActionOf<'summon'>) => summonCards(game.economy, action),
    'dusk': (game, action: ActionOf<'dusk'>) => { if (!beginDusk(game.profile, game.state, action.day, action.lit)) return false; game.duskSnapshot = JSON.stringify(game.profile); game.buildEncounter(); return true; },
    'dusk-lamp': (game, action: ActionOf<'dusk-lamp'>) => placeDuskLamp(game.state, action.x),
    'blade-carry': (game, action: ActionOf<'blade-carry'>) => smithAction(game.economy, action), 'reforge': (game, action: ActionOf<'reforge'>) => smithAction(game.economy, action), 'hang': (game, action: ActionOf<'hang'>) => smithAction(game.economy, action),
    'daily': (game, action: ActionOf<'daily'>) => claimDaily(game.economy, action),
    'weekly-sync': (game, action: ActionOf<'weekly-sync'>) => syncWeek(game.economy, action),
    'weekly': (game, action: ActionOf<'weekly'>) => claimWeekly(game.economy, action),
    'claim': (game, action: ActionOf<'claim'>) => claimQuest(game.economy, action),
    'preference': (game, action: ActionOf<'preference'>) => applyPreference(game.profile, action),
  };

  private doOrder(action: ActionOf<'order'>): boolean {
    if (!issueBattleOrder(this.state, action.order)) return false;
    this.events.push({type:'order',order:action.order,x:235});
    return true;
  }

  private doStart(action: ActionOf<'start'>): boolean {
    if (this.state.phase !== 'ready') return false;
    if (this.state.time === 0 && this.nextSpawn === 0) this.buildEncounter(); // the lone-company ease is read at the start (encounters.ts)
    this.state.phase = 'running';
    this.profile.played = true; carryHome(this.profile); // what still lies on the field goes home with the company (smithy.ts)
    return true;
  }

  private doRetreat(action: ActionOf<'retreat'>): boolean {
    // Some fights stall (long-range defenders against a weak army), and only a reload could end them. Retreating is an ordinary
    // loss: coins already earned are kept, no seals or rewards are added, and nothing is written to the pending-victory receipt.
    if (this.state.phase !== 'running') return false;
    this.state.phase = 'lost';
    this.state.paused = false;
    this.events.push({ type: 'lose' }); if (this.state.time >= STALEMATE_SECONDS) this.profile.lossStreak = Math.min(99, (this.profile.lossStreak ?? 0) + 1); // only a stalemate left, never an early exit, feeds the pacing director
    return true;
  }

  private doPause(action: ActionOf<'pause'>): boolean {
    if (this.state.phase !== 'running') return false;
    this.state.paused = !this.state.paused;
    return true;
  }

  private doSpawn(action: ActionOf<'spawn'>): boolean {
    if (!this.deploymentStatus(action.kind).allowed) return false;
    if (Number.isInteger(action.lane) && action.lane! >= 0 && action.lane! < 3) this.playerLane = action.lane!; // a field tap picks its lane
    if (!this.spawn('player', action.kind)) return false;
    this.state.food -= ERAS[this.profile.age].units[action.kind].cost;
    chronicleSpawn(this.profile,this.state,this.state.units[this.state.units.length-1]);
    earnMomentum(this.state,12);
    if (!this.state.dusk) this.profile.deployed++;
    this.state.stats.deployed++;
    this.state.stats.deployedByKind[action.kind]++;
    this.state.stats.foodSpent += ERAS[this.profile.age].units[action.kind].cost;
    this.state.stats.peakArmy = Math.max(this.state.stats.peakArmy, this.state.units.filter(unit => unit.side === 'player' && unit.hp > 0).length);
    return true;
  }

  private doSkill(action: ActionOf<'skill'>): boolean {
    return this.skill(action.skill);
  }

  private doRetry(action: ActionOf<'retry'>): boolean {
    if (!this.state.dusk?.settled && !canRetry(this.profile,this.state)) return false;
    this.profile.pendingVictory = null;
    this.state = this.newBattle();
    return true;
  }

  private doNext(action: ActionOf<'next'>): boolean {
    const advancement = advanceStatus(this.profile,this.state);
    if (!advancement.allowed || advancement.target !== 'battle') return false;
    this.profile.pendingVictory = null; leaveField(this.profile);
    this.profile.enemyAge++;
    this.profile.furthestBattle = Math.max(this.profile.furthestBattle,this.profile.enemyAge);
    this.state = this.newBattle();
    return true;
  }

  private doPrestige(action: ActionOf<'prestige'>): boolean {
    if (!Number.isInteger(action.expectedTimeline) || action.expectedTimeline !== this.profile.timeline) return false;
    const preview = prestigePreview(this.profile,this.state,action.legacy);
    if (!preview) return false;
    Object.assign(this.profile, {
      legacy: {rank:preview.rankAfter,selected:preview.choice},
      timeline:preview.nextTimeline,gems:preview.gemsAfter,
      mastery:createMastery(preview.nextTimeline),pendingVictory:null,
      enemyAge:0,furthestBattle:0,coins:0,age:0,foodLevel:0,baseLevel:0,
      unlocked:[true,false,false],
    });
    delete this.profile.lossStreak; leaveField(this.profile);
    this.state = this.newBattle();
    return true;
  }

  private doSelectLegacy(action: ActionOf<'select-legacy'>): boolean {
    if (this.state.phase !== 'ready' || this.profile.legacy.rank === 0 || !isLegacyChoice(action.legacy)) return false;
    this.profile.legacy = {...this.profile.legacy,selected:action.legacy};
    this.state = this.newBattle();
    return true;
  }

  private doSelectBattle(action: ActionOf<'select-battle'>): boolean {
    if (this.state.phase !== 'ready' || !Number.isInteger(action.battle) || action.battle < 0 || action.battle > this.profile.furthestBattle) return false;
    if (this.profile.enemyAge !== action.battle) leaveField(this.profile); this.profile.enemyAge = action.battle;
    this.state = this.newBattle();
    return true;
  }

  private spend(cost: number): boolean {
    if (!Number.isFinite(cost) || cost < 0 || this.profile.coins < cost) return false;
    this.profile.coins -= cost;
    return true;
  }

  upgradeStatus(stat: 'food' | 'base'): UpgradeStatus { return upgradeStatusFor(this.profile, this.bonuses(), stat); }

  waveStatus(): WaveStatus { return waveStatusFor(this.encounter, this.schedule, this.nextSpawn, this.state); }

  deploymentStatus(kind: UnitKind): DeploymentStatus {
    const status = (reason: DeploymentStatus['reason'], missingFood = 0, waitSeconds = 0): DeploymentStatus => ({ allowed: reason === 'available', reason, missingFood, waitSeconds });
    if (![0, 1, 2].includes(kind)) return status('invalid');
    if (!this.profile.unlocked[kind]) return status('locked');
    if (this.state.phase !== 'running') return status('ready');
    if (this.state.paused) return status('paused');
    if (this.state.units.filter(unit => unit.side === 'player' && unit.hp > 0).length >= 60) return status('capacity');
    if (!spawnSpot(this.state.units, 'player', this.playerLane)) return status('blocked');
    const missing = Math.max(0, ERAS[this.profile.age].units[kind].cost - this.state.food);
    return missing > 0 ? status('food', missing, missing / foodRate(this.profile)) : status('available');
  }

  private chargerHost(): ChargerHost { return { spawnCharger: sign => this.spawn('enemy', sign === 'draw' ? 1 : 2) ? this.state.units[this.state.units.length - 1] : undefined, emit: e => { this.events.push(e); if (e.outcome === 'stopped') this.takeStone(SPOILS.bread); if (e.outcome === 'stopped' && this.state.lateCharges) { this.state.stats.kills++; this.reward(Math.round(150 * (1 + this.profile.enemyAge * 0.25)), e.x); } } }; }   // a charger the held line stops pays as a kill (later chapters)
  private spawn(side: Side, kind: UnitKind): boolean {
    if (this.state.units.filter(unit => unit.side === side && unit.hp > 0).length >= 60) return false;
    const spot = spawnSpot(this.state.units, side, side === 'player' ? this.playerLane : this.enemyLane);
    if (!spot) return false;
    const { lane, x } = spot;
    const age = side === 'player' ? this.profile.age : this.profile.enemyAge;
    const def = troopDef(this.profile, { side, age, kind });
    if (side === 'player') this.playerLane = lane + 1;
    else this.enemyLane = lane + 1;
    const healthBonus = side === 'player' ? this.bonuses().health : this.timelinePower() * 0.94 * rallyPower(this.profile);
    const hp = Math.round(def.hp * healthBonus);
    this.state.units.push({ id: this.nextId++, side, kind, age, x, lane, hp, maxHp: hp, attackTimer: 0, attacking: false, hitFlash: 0 });
    if(side==='enemy')chronicleSpawn(this.profile,this.state,this.state.units[this.state.units.length-1]);
    this.events.push({ type: 'spawn', x, lane, side });
    return true;
  }

  canUseSkill(skill: Skill): boolean {
    if (!this.isActive() || !['food', 'freeze', 'meteor'].includes(skill) || this.state.skillsUsed.includes(skill)) return false;
    if (skill === 'food' && this.state.food >= 99 && (!this.profile.chronicle?.enabled || this.profile.chronicle.captain==='none')) return false;
    if (skill === 'meteor' && !this.state.units.some(unit => unit.side === 'enemy' && unit.hp > 0) && !(this.state.chronicle?.landmark.kind==='cover'&&!this.state.chronicle.landmark.broken)) return false;
    return true;
  }

  private skill(skill: Skill): boolean {
    if (!this.canUseSkill(skill)) return false;
    const foodGain = Math.min(10, 99 - this.state.food);
    this.state.skillsUsed.push(skill);
    this.state.stats.skillsCast++;
    const captainUsed=skill==='food'&&captainSkill(this.profile,this.state);
    if (skill === 'food'&&!captainUsed) this.state.food = Math.min(99, this.state.food + 10);
    if (skill === 'freeze') {
      this.state.stats.maxFreezeTargets = Math.max(this.state.stats.maxFreezeTargets,this.state.units.filter(unit=>unit.side === 'enemy' && unit.hp > 0).length);
      this.state.freezeUntil = this.state.time + legacyEffects(this.profile.legacy).freezeSeconds;
    }
    let meteorDamage = 0;
    if (skill === 'meteor') {
      const damage = 36 * 1.65 ** this.profile.age * this.bonuses().damage;
      meteorDamage = Math.round(damage);
      for (const unit of this.state.units) if (unit.side === 'enemy' && unit.hp > 0) {
        this.hurt(unit, damage);
        if (unit.hp === 0) this.state.stats.meteorKills++;
      }
      this.state.units = this.state.units.filter(u => u.hp > 0);
    }
    chronicleSkill(this.profile,this.state,skill);
    this.events.push({ type: 'skill', skill, ...(captainUsed?{storyCue:'captain' as const}:{}), amount: skill === 'food' ? (captainUsed?0:foodGain) : skill === 'meteor' ? meteorDamage : undefined });
    return true;
  }

  step(dt: number): void {
    if (!this.isActive() || !Number.isFinite(dt) || dt <= 0) return;
    // Bound a stalled frame rather than fast-forwarding combat after tab suspension.
    this.accumulator += Math.min(dt, 0.25);
    while (this.accumulator + 1e-9 >= FIXED_STEP && this.isActive()) {
      this.accumulator -= FIXED_STEP;
      this.tickBonuses = cardBonus(this.profile);
      try { this.tick(FIXED_STEP); } finally { this.tickBonuses = null; }
    }
    settleDusk(this.profile, this.state, this.duskSnapshot); dropBlades(this.profile, this.state);
  }

  private tick(dt: number): void {
    if (signHolds(this.profile, this.state, dt)) return; this.state.time += dt;
    this.state.food = Math.min(99, this.state.food + (0.8 + this.profile.foodLevel * 0.14) * this.bonuses().food * dt);
    this.state.units = this.state.units.filter(u => u.hp > 0);
    chronicleTick(this.profile,this.state,dt,this.chronicleHost());
    const deferChronicleWin=this.state.chronicle?.enabled===true&&chronicleOutcome(this.profile,this.state)==='won';
    if (this.checkEnd(deferChronicleWin)) return;
    while (this.state.wave < this.encounter.waves.length && this.state.time + 1e-9 >= this.encounter.waves[this.state.wave].time) this.state.wave++;
    this.releaseScheduledSpawns(); if (signBattle(this.profile, this.state) && this.profile.enemyAge > 0) this.state.stones ??= { broken: [] };
    if (signBattle(this.profile, this.state)) releaseSigns(this.state, this.chargerHost(), this.profile.wins + (this.profile.lossStreak ?? 0), this.profile.enemyAge > 0 ? SIGN_CHAPTERS.share * 180 * 1.65 ** this.profile.age * (1 + this.profile.baseLevel * 0.2) : undefined); else if (!this.state.dusk) { const times = chargeTimes(this.profile); if (times.length) { this.state.lateCharges = !chargerBattle(this.profile); releaseCharger(this.state, this.chargerHost(), times); } }

    // Front bodies move first so the spacing check sees their new positions.
    const actors = [...this.state.units].sort((a, b) => a.side === b.side ? ((a.side === 'player' ? b.x - a.x : a.x - b.x) || a.id - b.id) : (a.side === 'player' ? -1 : 1));
    for (const unit of actors) {
      if (unit.hp <= 0) continue;
      if (this.actUnit(unit, dt) && this.checkEnd(deferChronicleWin)) break;
    }
    this.state.units = this.state.units.filter(u => u.hp > 0);
    if(this.state.phase==='running'){for(const _ of wavesJustBroken(this.state,this.schedule,this.nextSpawn))this.takeStone();this.checkEnd();}
  }
  /** One stone off the enemy gate; it pays like any blow on it. */
  private takeStone(bread = 0): void { if (!this.state.stones || this.state.phase !== 'running') return; this.hurtBase('player', this.state.enemyMaxHp / STONES); this.state.food = Math.min(99, this.state.food + bread); this.events.push({ type: 'stone', x: 910, amount: stonesLeft(this.state) }); }

  private releaseScheduledSpawns(): void {
    while (this.nextSpawn < this.schedule.length && this.state.time + 1e-9 >= this.schedule[this.nextSpawn].time) {
      if (this.spawn('enemy', this.schedule[this.nextSpawn].kind)) this.state.units[this.state.units.length - 1].wave = this.schedule[this.nextSpawn].waveIndex;
      // Rejected arrivals are finite attempts, never deferred until capacity frees.
      this.nextSpawn++;
    }  }

  /** One unit's turn: attack what is in range, else walk. Returns false when a freeze skipped the turn. */
  private actUnit(unit: Unit, dt: number): boolean {
    unit.hitFlash = Math.max(0, unit.hitFlash - dt);
    unit.attacking = false;
    if (unit.side === 'enemy' && this.state.time < this.state.freezeUntil) return false;
    if (unit.charger) { actCharger(this.state, unit, dt, this.chargerHost()); return true; }
    unit.attackTimer = Math.max(0, unit.attackTimer - dt);
    const def = troopDef(this.profile, unit); // a weapon on its kind's hook tempers a player troop (smithy.ts)
    const targets = this.state.units.filter(other => other.side !== unit.side && other.hp > 0 && !other.charger);
    const distance = (other: Unit) => Math.hypot(other.x - unit.x, (other.lane - unit.lane) * 10);
    const target = targets.sort((a, b) => (distance(a) - distance(b)) || a.id - b.id)[0];
    const baseX = unit.side === 'player' ? 910 : 90;
    const targetInRange = target && distance(target) <= def.range;
    const baseInRange = Math.abs(baseX - unit.x) <= def.range;
    if (targetInRange || baseInRange) {
      unit.attacking = true;
      if (unit.attackTimer <= 0) this.strike(unit, def, targetInRange ? target : null, baseX);
    } else advanceUnit(this.state, unit, def.speed, dt);
    return true;
  }

  /** A completed attack: damage the target (and a sweep partner) or the enemy base, crediting the attacker. */
  private strike(unit: Unit, def: { interval: number; damage: number }, target: Unit | null, baseX: number): void {
    unit.attackTimer = def.interval;
    const power = unit.side === 'player' ? this.bonuses().damage : this.timelinePower() * 0.94 * rallyPower(this.profile);
    const damage = def.damage * power * (unit.side === 'player' && activeBattleOrder(this.state,this.state.time) === 'advance' ? ORDER_EFFECTS.advance.damage : 1);
    const source = { id: unit.id, x: unit.x, lane: unit.lane, side: unit.side, age: unit.age, kind: unit.kind };
    const hit = (targetUnit: Unit, secondary = false) => {
      const resolved = resolveRoleHit(unit.kind, targetUnit.kind, damage, secondary);
      const actual = this.hurt(targetUnit, chronicleDamage(this.profile,this.state,unit,targetUnit,resolved.damage,secondary));
      this.credit(unit,actual);
      chronicleAfterHit(this.profile,this.state,unit,targetUnit,resolved.damage,secondary,this.chronicleHost());
      this.events.push({ type: 'hit', x: targetUnit.x, lane: targetUnit.lane, side: unit.side, amount: actual, source, target: 'unit', ...(resolved.trait ? { trait: resolved.trait } : {}) });
    };
    if (target) {
      hit(target);
      if (unit.kind === 2) {
        const secondary = sweepTarget(unit, target, this.state.units);
        if (secondary) hit(secondary, true);
      }
    } else {
      const actual = this.hurtBase(unit.side, damage);
      this.credit(unit,actual);
      this.events.push({ type: 'hit', x: baseX, lane: unit.lane, side: unit.side, amount: actual, source, target: 'base' });
    }
  }

  private hurt(unit: Unit, damage: number): number {
    if (unit.hp <= 0 || unit.charger) return 0; // the charger runs through blows (first-push.ts)
    if (unit.side === 'player' && activeBattleOrder(this.state,this.state.time) === 'hold') damage *= ORDER_EFFECTS.hold.received;
    const actual = Math.min(unit.hp, damage);
    if (unit.side === 'enemy') this.state.stats.damageDealt += actual;
    else this.state.stats.damageTaken += actual;
    unit.hp = Math.max(0, unit.hp - actual);
    unit.hitFlash = 0.16;
    if (unit.hp === 0) {
      this.events.push({ type: 'death', x: unit.x, lane: unit.lane, side: unit.side, kind: unit.kind }); noteFall(this.state, unit);
      if (unit.side === 'enemy') {
        earnMomentum(this.state,8);
        if (!this.state.dusk) this.profile.kills++;
        this.state.stats.kills++;
        this.reward(Math.round((12 + unit.kind * 9) * (1 + unit.age * 0.25)), unit.x);
      }
    }
    return actual;
  }

  /** Presentation-only ledger of player damage per troop role, for the defeat recap. */
  private credit(attacker: Unit, actual: number): void {
    if (attacker.side !== 'player' || !(actual > 0) || ![0, 1, 2].includes(attacker.kind)) return;
    const ledger = this.state.stats.damageByKind ??= [0, 0, 0];
    ledger[attacker.kind] += actual;
  }

  private hurtBase(attacker: Side, damage: number): number {
    damage=chronicleBaseDamage(this.state,attacker,damage);
    if (attacker === 'enemy' && activeBattleOrder(this.state,this.state.time) === 'hold') damage *= ORDER_EFFECTS.hold.received;
    if (attacker === 'player') {
      const actual = Math.min(this.state.enemyHp, damage);
      this.state.enemyHp = Math.max(0, this.state.enemyHp - actual);
      this.state.stats.damageDealt += actual;
      this.damageEarnings += (actual * 0.3) / 1.65 ** this.profile.enemyAge;
      const coins = Math.floor(this.damageEarnings);
      this.damageEarnings -= coins;
      if (coins) this.reward(coins, 910);
      return actual;
    } else {
      const actual = Math.min(this.state.playerHp, damage);
      this.state.stats.damageTaken += actual;
      this.state.stats.gateDamageTaken += actual;
      this.state.playerHp = Math.max(0, this.state.playerHp - actual);
      return actual;
    }
  }

  private reward(coins: number, x?: number): void {
    if (!Number.isFinite(coins) || coins <= 0 || this.state.dusk) return;
    const scaled = coins * battleCoinScale(this.profile) * this.bonuses().coins + this.rewardRemainder;
    const whole = Math.floor(scaled + 1e-9);
    this.rewardRemainder = Math.max(0, scaled - whole);
    const credited = Math.min(whole, Math.max(0, 1e9 - this.profile.coins));
    if (credited <= 0) return;
    this.profile.coins += credited;
    this.state.earned = Math.min(1e9, this.state.earned + credited);
    this.events.push({ type: 'coin', x, amount: credited });
  }

  private checkEnd(deferChronicleWin=false): boolean {
    if (this.state.phase !== 'running') return true;
    const outcome=chronicleOutcome(this.profile,this.state);
    if (outcome==='lost') {
      this.state.playerHp = Math.max(0,this.state.playerHp);
      this.state.phase = 'lost';
      this.events.push({ type: 'lose' }); this.profile.lossStreak = Math.min(99, (this.profile.lossStreak ?? 0) + 1);
      return true;
    }
    if (outcome==='won') {
      if(deferChronicleWin&&this.state.chronicle?.enabled)return false;
      if(!this.state.chronicle || ['siege','light','boss'].includes(this.state.chronicle.objective))this.state.enemyHp=0;
      this.state.phase = 'won';
      if(this.profile.chronicle&&this.state.chronicle&&!this.state.chronicle.settled){
        this.profile.chronicle=recordChronicleWin(this.profile.chronicle,this.profile,{deployedByKind:this.state.stats.deployedByKind,survivingRoles:[0,1].map(kind=>{const id=this.state.chronicle!.veteranIds[kind];return id!==null&&this.state.units.some(unit=>unit.id===id&&unit.side==='player'&&unit.hp>0);}),food:this.state.food});
        this.state.chronicle.settled=true;
      }
      this.nextSpawn = this.schedule.length;
      if (this.state.dusk) { this.events.push({ type: 'win' }); return true; }
      this.profile.wins++; delete this.profile.lossStreak;
      this.reward(Math.round(120 * (1 + this.profile.enemyAge * 0.4)), 910);
      this.profile.gems = Math.min(1e7, this.profile.gems + 10);
      const award = masteryAward(this.profile,this.state);
      this.state.earned = Math.min(1e9,this.state.earned + award.coins);
      const mastery = { ...this.profile.mastery, chapters: [...this.profile.mastery.chapters] as Profile['mastery']['chapters'] };
      mastery.chapters[this.profile.enemyAge] = award.record;
      Object.assign(this.profile, {
        mastery, coins: this.profile.coins + award.coins, gems: this.profile.gems + award.gems,
        furthestBattle: Math.max(this.profile.furthestBattle,Math.min(5,this.profile.enemyAge+1)),
        pendingVictory: { settlement: 'mastery-v1', stats: battleStats(this.state.stats), timeline: this.profile.timeline, battle: this.profile.enemyAge, earned: this.state.earned, seconds: this.state.time, playerHp: this.state.playerHp, eligibleMask: award.eligibleMask, newMask: award.newMask, masteryCoins: award.coins, masteryGems: award.gems },
      });
      if (award.coins) this.events.push({type:'coin',x:910,amount:award.coins});
      if(this.state.chronicle&&this.profile.pendingVictory)this.profile.pendingVictory.story=victoryStory(this.state,this.state.chronicle);
      this.events.push({ type: 'win' });
      return true;
    }
    return false;
  }

  drainEvents(): GameEvent[] {
    const events = this.events;
    this.events = [];
    return events;
  }
}
