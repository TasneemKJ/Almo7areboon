import { CARD_DEFS, type CardRarity, availableSummonOdds, cardDescription, cardName, cardBonuses, cardPackCost, cardProgress, summonLevel } from '../game/cards.ts';
import { cardBonus } from '../game/data.ts';
import type { Profile } from '../game/types.ts';
import { cardIllustration } from '../view/card-illustrations.ts';
import { icon } from '../view/icons.ts';
import { compactNumber } from './battle-hud.ts';
import { n, plural, tr } from './i18n.ts';

/** The stat multiplier this one card contributes alone, so its level has a visible payoff. */
function cardEffect(index: number, copies: number): number {
  const owned = CARD_DEFS.map((_, i) => (i === index ? copies : 0));
  return cardBonuses(owned)[CARD_DEFS[index].stat];
}

export function multiplier(value: number): string {
  const fixed = Number.isFinite(value) ? value.toFixed(2) : '0.00';
  // 999.999 rounds to 1000.00: hand it to the compact formatter so it reads 1k.
  return Number(fixed) < 1000 ? fixed : compactNumber(value);
}

export type CardQuantity = 1|10|50;

const CARD_WORDS = { en: ['card', 'cards'] as [string, string], ar: ['بطاقة', 'بطاقتان', 'بطاقات', 'بطاقة'] as [string, string, string, string] };
const cardsWord = (count: number) => plural(count, CARD_WORDS.en, CARD_WORDS.ar);
const gemsWord = (count: number) => plural(count, ['gems', 'gems'], ['جوهرة', 'جوهرتان', 'جواهر', 'جوهرة']);
const rarityName = (rarity: CardRarity) => ({ common: tr('COMMON', 'شائعة'), rare: tr('RARE', 'نادرة'), epic: tr('EPIC', 'ملحمية'), legendary: tr('LEGENDARY', 'أسطورية') })[rarity];
const statName = (stat: 'damage' | 'health') => stat === 'damage' ? tr('damage', 'الضرر') : tr('health', 'الصحّة');

/** Read-only purchase preview. Settlement remains the canonical summon action. */
export function cardPackPreview(profile:Profile,count:CardQuantity) {
  const cost=cardPackCost(count);
  const available=CARD_DEFS.reduce((sum,_,i)=>sum+Math.max(0,1000-profile.cards[i]),0);
  return {text:tr(`${count} ${count===1?'card':'cards'} · ${cost.toLocaleString('en-US')} gems`,`${count} ${cardsWord(count)} · ${cost.toLocaleString('en-US')} ${gemsWord(cost)}`),
    label:tr(`Summon ${count} ${count===1?'card':'cards'} for ${cost} gems`,`استدعِ ${count} ${cardsWord(count)} مقابل ${cost} ${gemsWord(cost)}`),
    disabled:profile.gems<cost||available<count||!availableSummonOdds(profile.summonCount,profile.cards).some(odds=>odds>0)};
}

export function cardsScreenHtml(profile: Profile, quantity:CardQuantity=1): string {
  const bonus = cardBonus(profile), summon = summonLevel(profile.summonCount);
  const odds = availableSummonOdds(profile.summonCount, profile.cards);
  const pack=cardPackPreview(profile,quantity);
  const found=profile.cards.filter(count=>count>0).length;
  return `<div class="screen-heading"><span class="eyebrow">${tr('PERMANENT POWER','قوّة دائمة')}</span><h2 id="secondary-title" tabindex="-1">${tr('Cards','البطاقات')}</h2><p>${tr('Your collection strengthens every battle.','مجموعتك تقوّيك في كلّ معركة.')}</p></div>
  <div class="bonus-strip"><span>${icon('battle')} ${tr('Damage','الضرر')} <b>${tr(`×${multiplier(bonus.damage)}`,n(`×${multiplier(bonus.damage)}`))}</b></span><span>${icon('heart')} ${tr('Health','الصحّة')} <b>${tr(`×${multiplier(bonus.health)}`,n(`×${multiplier(bonus.health)}`))}</b></span></div>
  <details class="collection-details"><summary>${tr('Food, base and coin bonuses','مكافآت المؤونة والحصن والنقود')}</summary><p>${tr(`Food ×${multiplier(bonus.food)} · Base ×${multiplier(bonus.base)} · Coins ×${multiplier(bonus.coins)}`,`المؤونة ${n(`×${multiplier(bonus.food)}`)} · الحصن ${n(`×${multiplier(bonus.base)}`)} · النقود ${n(`×${multiplier(bonus.coins)}`)}`)}</p></details>
  <section class="summon-panel" aria-label="${tr('Summon cards','استدعاء البطاقات')}"><h3>${tr(`Summon level ${summon.level}`,`مستوى الاستدعاء ${n(summon.level)}`)}</h3><p>${summon.required ? tr(`${summon.progress} / ${summon.required} draws to the next level`,`${n(`${summon.progress} / ${summon.required}`)} سحبات حتى المستوى التالي`) : tr('Maximum summon level','أعلى مستوى للاستدعاء')}</p>
  <div class="card-pack-choice"><label for="card-quantity">${tr('Quantity','العدد')}</label><select id="card-quantity" data-card-quantity aria-describedby="card-pack-preview">${([1,10,50] as const).map(count=>`<option value="${count}"${count===quantity?' selected':''}>${tr(`${count} ${count===1?'card':'cards'}`,`${count} ${cardsWord(count)}`)}</option>`).join('')}</select></div>
  <p id="card-pack-preview" class="card-pack-preview">${pack.text}</p><button id="card-summon" class="big-button blue card-summon" data-pack="${quantity}" ${pack.disabled?'disabled':''} aria-label="${pack.label}">${tr('Summon','استدعِ')}</button>
  <details class="collection-details"><summary>${tr('Current draw odds','فرص السحب الحالية')}</summary><p>${(['common','rare','epic','legendary'] as const).map((rarity,i)=>tr(`${['Common','Rare','Epic','Legendary'][i]} ${Number(odds[i].toFixed(2))}%`,`${rarityName(rarity)} ${n(`${Number(odds[i].toFixed(2))}%`)}`)).join(' · ')}</p><p>${tr('Odds improve as you summon. Full cards are excluded. No real-money purchases.','تتحسّن الفرص كلّما استدعيت. البطاقات المكتملة لا تُسحب. لا شراء بمال حقيقي.')}</p></details></section>
  <p class="collection-summary">${tr(`${found} / ${CARD_DEFS.length} discovered · All bonuses apply automatically.`,`اكتشفت ${n(`${found} / ${CARD_DEFS.length}`)} · كلّ المكافآت تُطبَّق تلقائياً.`)}</p>
  <div class="collection-grid">${CARD_DEFS.map((card,i)=>{
    const progress=cardProgress(profile.cards[i]),effect=multiplier(cardEffect(i,profile.cards[i]));
    const level=progress.level?tr(`LEVEL ${progress.level} · ×${effect} ${card.stat}`,`المستوى ${n(progress.level)} · ${statName(card.stat)} ${n(`×${effect}`)}`):tr('NOT DISCOVERED','لم تُكتشف بعد');
    const copies=profile.cards[i]>=1000?tr('COLLECTION LIMIT','بلغت الحدّ الأقصى'):tr(`${progress.owned} / ${progress.required} copies to next level`,`${n(`${progress.owned} / ${progress.required}`)} نسخ حتى المستوى التالي`);
    return `<article class="collection-card ${progress.level?'owned':'unowned'}" data-rarity="${card.rarity}" style="--card-color:${card.color}"><div class="rarity">${tr(card.rarity.toUpperCase(),rarityName(card.rarity))}</div><div class="card-art"><img alt="" loading="lazy" src="${cardIllustration(i)}"/></div><h3>${cardName(card)}</h3><p>${cardDescription(card)}</p><div class="card-level">${level}</div><small class="card-copies">${copies}${progress.level>=100?tr(' · bonus cap 100',` · سقف المكافأة ${n(100)}`):''}</small></article>`;
  }).join('')}</div>`;
}

const RARITY_RANK={common:0,rare:1,epic:2,legendary:3} as const;

/** Explain only this card's contribution; collection totals remain in Cards. */
function summonLearning(index:number,before:number,after:number):string {
  const progress=cardProgress(after),previous=multiplier(cardEffect(index,before)),current=multiplier(cardEffect(index,after)),health=CARD_DEFS[index].stat==='health';
  const change=cardEffect(index,after)>cardEffect(index,before)?tr(`This card: ${health?'Health':'Damage'} ×${previous} → ×${current}.`,`هذه البطاقة: ${health?'الصحّة':'الضرر'} ${n(`×${previous} → ×${current}`)}.`):'';
  const next=after>=1000?tr('Collection limit reached.','بلغت الحدّ الأقصى للمجموعة.'):progress.level>=100?tr('Bonus cap reached.','بلغت سقف المكافأة.'):!change?tr(`Next level: ${progress.owned} / ${progress.required} copies.`,`المستوى التالي: ${n(`${progress.owned} / ${progress.required}`)} نسخ.`):'';
  return `<p class="summon-learning">${[change,next].filter(Boolean).join(' ')}</p>`;
}

/** Best pulls first, so the rare card is never hidden below the scroll; first-time cards are marked NEW. */
export function summonedCardsHtml(before: readonly number[], profile: Profile): string {
  const changed=CARD_DEFS.map((card,index)=>({card,index,gained:profile.cards[index]-(before[index]??0)})).filter(item=>item.gained>0).sort((a,b)=>RARITY_RANK[b.card.rarity]-RARITY_RANK[a.card.rarity]||b.gained-a.gained||a.index-b.index);
  const total=changed.reduce((sum,item)=>sum+item.gained,0);
  return `<span class="eyebrow">${tr('PERMANENT POWER','قوّة دائمة')}</span><h2 id="dialog-title">${tr(`${total} ${total===1?'card':'cards'} summoned`,`استدعيت ${n(total)} ${cardsWord(total)}`)}</h2><p>${tr('Already added to your collection. Bonuses apply automatically. Cards stay through evolution and new timelines.','أُضيفت إلى مجموعتك، ومكافآتها تُطبَّق تلقائياً. تبقى البطاقات معك بعد الارتقاء وفي كلّ خطّ زمني جديد.')}</p><div class="summon-results">${changed.map(({card,index,gained})=>{
    const level=cardProgress(profile.cards[index]).level,fresh=(before[index]??0)===0;
    return `<article data-rarity="${card.rarity}"><span style="background:${card.color}"><img alt="" src="${cardIllustration(index)}"/></span><div><strong>${cardName(card)}</strong><small>${tr(`${card.rarity.toUpperCase()} · LEVEL ${level}${fresh?' · NEW':''}`,`${rarityName(card.rarity)} · المستوى ${n(level)}${fresh?' · جديدة':''}`)}</small>${summonLearning(index,before[index]??0,profile.cards[index])}</div><b>${tr(`+${gained}`,n(`+${gained}`))}</b></article>`;
  }).join('')}</div><button class="big-button blue" data-command="close">${tr('BACK TO COLLECTION','رجوع إلى المجموعة')}</button>`;
}
