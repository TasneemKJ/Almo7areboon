/** Adapt the canonical teaching decision to physical enemy selection; do not
 * duplicate or broaden its wins, time, skill-use or enemy-count predicates. */
export function physicalSkillCue(canonical:string,supportName=tr('Food Drop','إمداد المؤونة')):string {
 const g=guidanceMarks;
 if(canonical.startsWith(g.danger()))return canonical;
 if(canonical.startsWith(g.dropAdds()))return canonical.replace(g.dropAdds(),tr('Tap Supplies for Food Drop: add','المس «الإمدادات» لإمداد المؤونة؛ يضيف'));
 if(canonical.startsWith(g.piling()))return canonical;
 if(canonical.includes(g.tapFreeze()))return tr('Select an enemy, then Freeze to hold the group.','اختر عدوّاً، ثم «التجميد» لتوقف المجموعة.');
 if(canonical.includes(g.tapMeteor()))return tr('Select an enemy, then Meteor to strike the group.','اختر عدوّاً، ثم «النيزك» لتضرب المجموعة.');
 if(canonical.startsWith(g.trySkill())&&canonical.includes(supportName))return tr(`Select supplies, then ${supportName}. Each skill works once per battle.`,`اختر الإمدادات، ثم ${supportName}. كلّ مهارة تعمل مرّة في المعركة.`);
 if(canonical.startsWith(g.rangedAffordable()))return `${g.rangedAffordable()} ${tr('Visit Company in Camp after this battle to unlock them.','زُر «السريّة» في المخيّم بعد هذه المعركة لتفتحهم.')}`;
 return canonical;
}
/** One physical instruction: immediate needs precede the current authored objective. */
export function physicalFieldCue(profile:Profile,state:BattleState,preview:WavePreview|null,melee:Readonly<DeploymentStatus>,supportName=tr('Food Drop','إمداد المؤونة')):string {
 const canonical=battleGuidance(profile,state,preview,melee),story=state.chronicle,g=guidanceMarks;
 const immediate=canonical.startsWith(g.danger())||canonical.startsWith(g.piling())
  ||canonical.includes(g.tapFreeze())||canonical.includes(g.tapMeteor())||canonical.startsWith(g.trySkill())
  ||canonical.startsWith(g.rangedCover());
 // Generic road formation advice yields during the canonical eight-second wave-teaching window.
 const incoming=story?.route==='road'&&preview!==null&&preview.nextIn<=8;
 const objective=story?.enabled&&state.phase==='running'&&!state.paused&&state.stats.deployed>0
  &&!immediate&&!incoming&&melee.reason!=='food'
  &&(story.route!=='road'||story.rally||profile.unlocked[1]);
 return physicalSkillCue(objective?chronicleGuidance(profile,state):canonical,supportName);
}
import {chronicleGuidance} from '../game/chronicle-combat.ts';
import type {BattleState,DeploymentStatus,Profile} from '../game/types.ts';
import type {WavePreview} from '../game/encounters.ts';
import {battleGuidance,guidanceMarks} from './battle-hud.ts';
import {tr} from './i18n.ts';
