import {CAPTAINS} from '../game/chronicle.ts';
import { ERAS, unlockCost } from '../game/data.ts';
import type { DeploymentStatus, Phase, Profile, UnitKind } from '../game/types.ts';
import { unitPresentationName } from './chapter-presentation.ts';
import { icon } from '../view/icons.ts';
import { n, plural, tr } from './i18n.ts';
const SPECIALTIES=[
  {name:['Guard','الحماية'],effect:['Takes less damage from ranged enemies.','يتلقّى ضرراً أقلّ من رماة العدوّ.']},
  {name:['Pierce','الاختراق'],effect:['Deals extra damage to heavy enemies.','يُحدث ضرراً إضافياً في الثقيل من العدوّ.']},
  {name:['Sweep','الكنس'],effect:['Hits a second nearby enemy.','يصيب عدوّاً ثانياً قريباً.']},
] as const;
/** Each troop's specialty, read in the player's language at the moment it is shown. */
export const TROOP_SPECIALTIES:readonly {readonly name:string;readonly effect:string}[]=Object.freeze(SPECIALTIES.map(s=>Object.freeze({get name(){return tr(s.name[0],s.name[1]);},get effect(){return tr(s.effect[0],s.effect[1]);}})));
/** Melee, ranged or heavy, by troop slot. */
export function troopRole(kind:UnitKind):string {
  return kind===1?tr('Ranged','رماية'):kind===2?tr('Heavy','ثقيل'):tr('Melee','قتال قريب');
}

/** Shared native name/title: disabled controls explain the current choice. */
export function troopControlLabel(profile:Readonly<Profile>,kind:UnitKind,status:Readonly<DeploymentStatus>):string {
  const name=unitPresentationName(profile.age,kind),locked=!profile.unlocked[kind];
  const cost=locked?unlockCost(kind,profile):ERAS[profile.age].units[kind].cost;
  const missing=Math.max(0,cost-profile.coins),wait=Math.ceil(status.waitSeconds);
  const hint=locked?missing>0?tr(`Needs ${missing.toLocaleString('en-US')} more ${missing===1?'coin':'coins'}`,`ينقصك ${missing.toLocaleString('en-US')} من النقود`):tr('Tap to unlock','المس لتفتحه')
    :status.reason==='available'?tr('Tap to deploy','المس لترسله')
    :status.reason==='food'?tr(`Ready in ${wait} seconds`,`جاهز بعد ${wait} ${plural(wait,['second','seconds'],['ثانية','ثانيتين','ثوانٍ','ثانية'])}`)
    :status.reason==='blocked'?tr('Deployment area full','ساحة الإنزال ممتلئة')
    :status.reason==='capacity'?tr('Army limit reached','بلغت السريّة حدّها')
    :status.reason==='paused'?tr('Resume battle to deploy','تابع المعركة لترسله')
    :status.reason==='ready'?tr('Start battle to deploy','ابدأ المعركة لترسله'):tr('Deployment unavailable','الإرسال غير متاح');
  return tr(`${locked?'Unlock':'Deploy'} ${name}, ${cost.toLocaleString('en-US')} ${locked?'coins':'food'}. ${hint}. ${TROOP_SPECIALTIES[kind].effect}`,
    `${locked?'افتح':'أرسل'} ${name}، ${cost.toLocaleString('en-US')} ${locked?'من النقود':'من المؤونة'}. ${hint}. ${TROOP_SPECIALTIES[kind].effect}`);
}

/** Post-purchase guidance uses authoritative deployment status, without buying or spawning. */
export function troopUnlockMessage(profile: Readonly<Profile>, phase: Phase, kind: UnitKind, status: Readonly<DeploymentStatus>): string {
  const cost = ERAS[profile.age].units[kind].cost, wait = Math.ceil(status.waitSeconds);
  const next = phase === 'ready' ? tr(`Start Battle, then deploy: ${cost} food.`, `ابدأ المعركة، ثم أرسله: ${cost} من المؤونة.`)
    : phase !== 'running' ? tr(`Prepare another battle, then deploy: ${cost} food.`, `جهّز معركة أخرى، ثم أرسله: ${cost} من المؤونة.`)
    : status.reason === 'paused' ? tr(`Resume Battle, then deploy: ${cost} food.`, `تابع المعركة، ثم أرسله: ${cost} من المؤونة.`)
    : status.reason === 'food' ? tr(`Needs ${cost} food; wait ${wait}s.`, `يحتاج ${cost} من المؤونة؛ انتظر ${wait} ث.`)
    : status.reason === 'blocked' ? tr(`Deployment area full; wait for space. Costs ${cost} food.`, `ساحة الإنزال ممتلئة؛ انتظر مكاناً. الكلفة ${cost} من المؤونة.`)
    : status.reason === 'capacity' ? tr(`Army full; wait for a place. Costs ${cost} food.`, `السريّة مكتملة؛ انتظر مكاناً. الكلفة ${cost} من المؤونة.`)
    : tr(`Tap it again to deploy: ${cost} food.`, `المسه مرّة أخرى لترسله: ${cost} من المؤونة.`);
  return tr(`${unitPresentationName(profile.age, kind)} unlocked! ${TROOP_SPECIALTIES[kind].effect} ${next}`, `انضمّ ${unitPresentationName(profile.age, kind)}! ${TROOP_SPECIALTIES[kind].effect} ${next}`);
}
type MarkupTarget = Pick<HTMLElement, 'innerHTML'>;

export function createArmyUpdater(targets: { units: MarkupTarget; skills: MarkupTarget; stages: MarkupTarget }, portrait: (age: number, kind: UnitKind) => string, formatCost = (cost: number) => cost.toLocaleString('en-US')) {
  let armyKey = '', stageKey = '', skillsKey = '';
  return (profile: Profile): boolean => {
    const nextArmyKey = `${profile.age}:${profile.unlocked.join(',')}`;
    const unitsChanged = nextArmyKey !== armyKey;
    if (unitsChanged) {
      targets.units.innerHTML = ERAS[profile.age].units.map((unit, index) => {
        const specialty=TROOP_SPECIALTIES[index];
        const kind = index as UnitKind, unlocked = profile.unlocked[index], cost = unlockCost(kind, profile), name = unitPresentationName(profile.age, kind);
        return `<button class="unit-card ${unlocked ? '' : 'locked'}" data-unit="${index}" aria-label="${unlocked ? tr(`Deploy ${name}, ${unit.cost} food`, `أرسل ${name}، ${unit.cost} من المؤونة`) : tr(`Unlock ${name}, ${cost} coins`, `افتح ${name}، ${cost} من النقود`)}. ${specialty.effect}" title="${specialty.effect}"><i class="troop-mark troop-mark-${index}" aria-hidden="true"></i><span class="unit-role">${troopRole(kind)} · ${specialty.name}</span><span class="unit-name">${name}</span><img alt="" src="${portrait(profile.age, kind)}"/><span class="unit-price">${unlocked ? icon('food') + unit.cost : icon('lock') + `<span>${formatCost(cost)}</span>` + icon('coin')}</span><span class="unit-fill"></span></button>`;
      }).join('');
      armyKey = nextArmyKey;
    }
    const captain=profile.chronicle?.enabled&&profile.chronicle.captain!=='none'?CAPTAINS.find(c=>c.id===profile.chronicle!.captain):undefined;
    const nextSkillsKey=captain?.id??'none';
    if (nextSkillsKey!==skillsKey) {
      targets.skills.innerHTML = (['freeze', 'meteor', 'food'] as const).map(skill => `<button class="skill-circle ${skill}" data-skill="${skill}" aria-label="${skill === 'food' ? captain?.skill??tr('Food drop','إمداد المؤونة') : skill === 'freeze' ? tr('Freeze enemies','جمّد الأعداء') : tr('Meteor strike','ضربة النيزك')}">${icon(skill==='food'&&captain?(captain.id==='gatekeeper'?'shield':'evolution'):skill)}<small>${skill === 'food' ? captain?(captain.id==='gatekeeper'?tr('GUARD','حماية'):tr('LIGHT','نور')):tr('+10',n('+10')) : skill === 'freeze' ? '❄' : '✦'}</small></button>`).join('');
      skillsKey = nextSkillsKey;
    }
    const nextStageKey = String(profile.enemyAge);
    if (nextStageKey !== stageKey) {
      targets.stages.innerHTML = ERAS.map((_, index) => `<span class="${index < profile.enemyAge ? 'complete' : index === profile.enemyAge ? 'current' : ''}">${index < profile.enemyAge ? '✓' : index + 1}</span>`).join('');
      stageKey = nextStageKey;
    }
    return unitsChanged;
  };
}
