import { tr } from './i18n.ts';

/** Presentation only: a quiet line for a player who returns after a long time away. It grants nothing. */
export const AWAY_THRESHOLD_MS = 6 * 3_600_000;
const MAX_AWAY_MS = 365 * 86_400_000;

/** An Arabic count of hours, days or weeks: one and two are words; 3-10 take the plural; 11+ the accusative singular. */
function arabicCount(count: number, one: string, two: string, few: string, many: string): string {
  if (count === 1) return one;
  if (count === 2) return two;
  return `${count} ${count % 100 >= 3 && count % 100 <= 10 ? few : many}`;
}

export function awayPhrase(ms: number): string {
  const hours = Math.floor(ms / 3_600_000);
  if (hours < 24) return tr(`${hours} hours`, arabicCount(hours, 'ساعة', 'ساعتين', 'ساعات', 'ساعة'));
  const days = Math.floor(hours / 24);
  if (days > 60) return tr('many seasons', 'مواسم كثيرة');
  if (days === 1) return tr('a day', 'يوم كامل');
  if (days < 14) return tr(`${days} days`, arabicCount(days, 'يوم', 'يومين', 'أيام', 'يومًا'));
  const weeks = Math.floor(days / 7);
  return tr(`${weeks} weeks`, arabicCount(weeks, 'أسبوع', 'أسبوعين', 'أسابيع', 'أسبوعًا'));
}

/** `lastSeen` and `now` are epoch milliseconds. Returns null for new players, short absences, bad or future timestamps. */
export function welcomeBackLine(lastSeen: number | undefined, now: number, wins: number): string | null {
  if (!(wins > 0) || typeof lastSeen !== 'number' || !Number.isFinite(lastSeen) || !Number.isFinite(now)) return null;
  const away = now - lastSeen;
  if (away < AWAY_THRESHOLD_MS || away > MAX_AWAY_MS * 20) return null;
  return tr(`Welcome back. The village kept the lamps lit for ${awayPhrase(away)}.`, `أهلًا بعودتك. أبقت القرية القناديل مضاءة طوال ${awayPhrase(away)}.`);
}
