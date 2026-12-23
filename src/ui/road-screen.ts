import {ERAS, battleCoinScale} from '../game/data.ts';
import type {BattleState, Profile} from '../game/types.ts';
import {chapterLandscape, chapterPresentation} from './chapter-presentation.ts';
import {masteryMarksHtml} from './mastery-presentation.ts';
import {n, tr} from './i18n.ts';

/** Where each battle's place stands on the painted valley, in per cent of the strip of ground above the sign (.road-map), from the near end to the far end. */
const SPOTS = [[10, 94], [34, 62], [60, 92], [88, 62], [64, 28], [32, 6]] as const;

/**
 * The road: the chapter's battles stand on the painted valley as places, joined by a walked path. A battle already won shows
 * a lit lamp; the next one glows; later ones are in mist and cannot be tapped. A tap plants a sign with the name, the reward
 * and the one button to go (data-battle, which keeps the store gate and select-battle as they were).
 */
export function battleRoadHtml(profile: Profile, state: BattleState, pick: number = profile.enemyAge): string {
 const reached = profile.furthestBattle, ready = state.phase === 'ready';
 const path = SPOTS.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
 const places = ERAS.map((_, index) => {
  const locked = index > reached || !ready, stage = index < reached ? 'road-done' : index === reached ? 'road-next' : 'road-mist';
  const [x, y] = SPOTS[index];
  const lamp = index < reached ? '<img class="road-lamp" src="/art/storybook/props/lantern.webp" alt=""/>' : '';
  const veil = index > reached ? '<i class="road-veil" aria-hidden="true"></i>' : '';
  return `<button class="road-place ${stage}${index === profile.enemyAge ? ' road-here' : ''}${index === pick ? ' road-picked' : ''}" data-road-pick="${index}" data-command="road-pick-${index}" style="left:${x}%;top:${y}%" aria-label="${chapterPresentation(index).title}" aria-current="${index === profile.enemyAge}" ${locked ? 'disabled' : ''}>${lamp}<strong>${index + 1}</strong>${veil}</button>`;
 }).join('');
 const chosen = pick >= 0 && pick < ERAS.length ? pick : profile.enemyAge;
 const open = chosen <= reached && ready;
 const scale = battleCoinScale({age: profile.age, enemyAge: chosen});
 const status = chosen > reached ? tr('LOCKED', 'مقفل') : chosen === profile.enemyAge ? tr('CURRENT BATTLE', 'المعركة الحالية') : tr('AVAILABLE TO REPLAY', 'متاحة للإعادة');
 const sign = `<aside class="road-sign" aria-live="off"><span class="road-sign-number">${n(chosen + 1)}</span><h3>${chapterPresentation(chosen).title}</h3><p class="road-sign-status">${status}<br>${tr(`Coins ×${scale.toLocaleString('en-US')}`, `النقود ${n(`×${scale.toLocaleString('en-US')}`)}`)}</p>${masteryMarksHtml(profile, chosen)}${open ? `<button class="big-button green" data-battle="${chosen}">${tr('Go to battle', 'اذهب إلى المعركة')}</button>` : ''}</aside>`;
 return `<span class="eyebrow">${tr(`TIMELINE ${profile.timeline}`, `الخطّ الزمنيّ ${n(profile.timeline)}`)}</span><h2 id="dialog-title">${tr('Choose a battle', 'اختر معركة')}</h2>${state.phase === 'ready' ? '' : `<p>${tr('Finish this battle before choosing another opponent.', 'أنهِ هذه المعركة قبل أن تختار خصماً آخر.')}</p>`}<div class="road-valley"><img class="road-landscape" src="${chapterLandscape(profile.enemyAge)}" alt=""/><div class="road-map"><svg class="road-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${path}"/></svg>${places}</div></div>${sign}<footer class="road-foot"><button class="big-button secondary" data-command="journey">${tr('Company journal', 'دفتر السريّة')}</button></footer>`;
}
