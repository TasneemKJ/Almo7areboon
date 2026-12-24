import {storybookArt} from '../view/storybook-art.ts';
import type {UnitKind} from '../game/types.ts';
import {landscapeSvg} from '../view/world-illustrations.ts';
import {dataSvg} from '../view/illustration-kit.ts';
import {isArabic} from './i18n.ts';

interface ChapterPresentation {
 readonly title:string;
 readonly period:string;
 readonly units:readonly [string,string,string];
}
/** Fictional presentation only: indices, prices, progression and saves stay in game/. One frozen table per language. */
const freeze=(list:ChapterPresentation[]):readonly ChapterPresentation[]=>Object.freeze(list.map(chapter=>Object.freeze({...chapter,units:Object.freeze(chapter.units) as readonly [string,string,string]})));
const chaptersEn=freeze([
 {title:'First Fires',period:'EARLY SETTLEMENTS',units:['Pathkeeper','Thrower','Lizard Rider']},
 {title:'Olive Terraces',period:'FARMING COMMUNITIES',units:['Fieldhand','Slinger','Harvester']},
 {title:'Harbor Watch',period:'COASTAL ANTIQUITY',units:['Quay Guard','Archer','Rider']},
 {title:'Lantern Quarter',period:'HISTORIC CRAFT TOWNS',units:['Gatekeeper','Musketeer','Cannon']},
 {title:'Hillside Watch',period:'AN IMAGINED PRESENT',units:['Sentinel','Scout','Tank']},
 {title:'Courtyards Beyond',period:'AN IMAGINED FUTURE',units:['Light Guard','Trooper','Sky Skimmer']},
]);
const chaptersAr=freeze([
 {title:'النيران الأولى',period:'المستوطنات الأولى',units:['حارس الدرب','الرامي','فارس الضبّ']},
 {title:'مدرّجات الزيتون',period:'مجتمعات الزراعة',units:['عامل الحقل','رامي المقلاع','الحصّاد']},
 {title:'حراسة الميناء',period:'الساحل القديم',units:['حارس الرصيف','النبّال','الفارس']},
 {title:'حيّ الفوانيس',period:'مدن الحِرَف القديمة',units:['حارس البوّابة','حامل البندقية','المدفع']},
 {title:'حراسة التلّة',period:'حاضرٌ متخيَّل',units:['الحارس','الكشّاف','الدبّابة']},
 {title:'ساحاتٌ وراء الأفق',period:'مستقبلٌ متخيَّل',units:['حارس النور','الجنديّ','زورق السماء']},
]);
const chapterIndex=(age:number)=>Number.isInteger(age)&&age>=0&&age<chaptersEn.length?age:0;
/** Both languages at once (the victory postcard is written Arabic first, English under it). */
export function chapterInBothLanguages(age:number):{ar:ChapterPresentation;en:ChapterPresentation} {return {ar:chaptersAr[chapterIndex(age)],en:chaptersEn[chapterIndex(age)]};}
export function chapterPresentation(age:number):ChapterPresentation {return (isArabic()?chaptersAr:chaptersEn)[chapterIndex(age)];}
export function unitPresentationName(age:number,kind:UnitKind):string {
 return chapterPresentation(age).units[[0,1,2].includes(kind)?kind:0];
}
const landscapes=new Map<number,string>();
/** Same authored landscape as the battlefield, cached by the browser. */
export function chapterLandscape(age:number):string {
 const index=chapterIndex(age),art=storybookArt(index);
 // The DOM shows the HD copy exported from the original art (scripts/prepare-storybook-hd.cjs); the canvas keeps its packed texture.
 if(art)return `${art.folder}/village-hd.webp`;
 let image=landscapes.get(index);
 if(!image){image=dataSvg(landscapeSvg(index,false));landscapes.set(index,image);}
 return image;
}
