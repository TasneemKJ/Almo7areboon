import { dailyReward } from '../game/data.ts';
import type { Profile } from '../game/types.ts';
import { journeyGoals } from './journey-screen.ts';
import { tr } from './i18n.ts';

const NOUN = { wins: ['win', 'wins'], kills: ['enemy', 'enemies'], deployed: ['warrior', 'warriors'] } as const;
const number = (value: number) => Math.floor(value).toLocaleString('en-US');

/** "N more wins/enemies/warriors" in Arabic, with the count form Arabic needs (one and two take no digit). */
function arabicRemaining(stat: keyof typeof NOUN, count: number): string {
  const forms = { wins: ['انتصار', 'انتصاران', 'انتصارات', 'انتصارًا'], kills: ['عدوّ', 'عدوّان', 'أعداء', 'عدوًّا'], deployed: ['محارب', 'محاربان', 'محاربين', 'محاربًا'] }[stat];
  const tail = count % 100;
  if (count === 1) return `${forms[0]} واحد`;
  if (count === 2) return forms[1];
  if (tail >= 3 && tail <= 10) return `${number(count)} ${forms[2]}`;
  return `${number(count)} ${tail === 0 || tail === 1 || tail === 2 ? forms[0] : forms[3]}`;
}

/**
 * One honest, read-only reason to open the journal; it never claims or spends anything. `plain` is true when there
 * is no specific goal to name (the text is just "Your journey"), so callers need not compare translated text.
 */
export function nextGoalLabel(profile: Readonly<Profile>, day: number): { text: string; label: string; plain: boolean } {
  const daily = dailyReward(profile, day);
  if (daily.available) return { text: tr(`Daily reward · ${daily.gems} gems`, `مكافأة اليوم · ${daily.gems} جوهرة`), label: tr(`Your journey. Daily reward ready: ${daily.gems} gems.`, `رحلتك. مكافأة اليوم جاهزة: ${daily.gems} جوهرة.`), plain: false };
  const goals = journeyGoals(profile);
  const ready = goals.find(goal => goal.claimable);
  if (ready?.quest) return { text: tr(`Claim ${number(ready.quest.reward)} gems`, `استلم ${number(ready.quest.reward)} جوهرة`), label: tr(`Your journey. A milestone is ready: claim ${number(ready.quest.reward)} gems.`, `رحلتك. مَعلَم جاهز: استلم ${number(ready.quest.reward)} جوهرة.`), plain: false };
  const open = goals.filter(goal => goal.quest).sort((a, b) => b.progress - a.progress)[0];
  if (open?.quest) {
    const remaining = Math.max(1, open.quest.target - open.count);
    const noun = NOUN[open.stat][remaining === 1 ? 0 : 1];
    const ar = arabicRemaining(open.stat, remaining);
    return { text: tr(`${number(remaining)} ${noun} to ${number(open.quest.reward)} gems`, `${ar} لتنال ${number(open.quest.reward)} جوهرة`), label: tr(`Your journey. ${number(remaining)} more ${noun} earns ${number(open.quest.reward)} gems.`, `رحلتك. ${ar} بعد وتنال ${number(open.quest.reward)} جوهرة.`), plain: false };
  }
  return { text: tr('Your journey', 'رحلتك'), label: tr('Your journey', 'رحلتك'), plain: true };
}
