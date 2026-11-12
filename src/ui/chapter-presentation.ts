import {storybookArt} from '../view/storybook-art.ts';
import type {UnitKind} from '../game/types.ts';
import {landscapeSvg} from '../view/world-illustrations.ts';
import {dataSvg} from '../view/illustration-kit.ts';
import {lang} from './i18n.ts';

interface ChapterPresentation {
 readonly title:string;
 readonly subtitle:string;
 readonly period:string;
 readonly units:readonly [string,string,string];
}
type Pair=readonly [en:string,ar:string];
/** Fictional presentation only: indices, prices, progression and saves stay in game/. English and Arabic pairs, picked at render time. */
const pairs:readonly {title:Pair;subtitle:Pair;period:Pair;units:readonly [Pair,Pair,Pair]}[]=[
 {title:['First Fires','النيران الأولى'],subtitle:['A warm threshold. A silent valley.','عتبةٌ دافئة، ووادٍ صامت.'],period:['EARLY SETTLEMENTS','المستوطنات الأولى'],units:[['Pathkeeper','حارس الدرب'],['Thrower','الرامي'],['Dino Rider','فارس الديناصور']]},
 {title:['Olive Terraces','مدرّجات الزيتون'],subtitle:['The last lamps above the fields.','آخر القناديل فوق الحقول.'],period:['FARMING COMMUNITIES','مجتمعات الزراعة'],units:[['Fieldhand','عامل الحقل'],['Slinger','المِقلاع'],['Harvester','الحصّاد']]},
 {title:['Harbor Watch','حراسة الميناء'],subtitle:['Quiet quays after the ships depart.','أرصفةٌ هادئة بعد رحيل السفن.'],period:['COASTAL ANTIQUITY','الساحل القديم'],units:[['Quay Guard','حارس الرصيف'],['Archer','النبّال'],['Rider','الفارس']]},
 {title:['Lantern Quarter','حيّ الفوانيس'],subtitle:['Shutters close around the courtyard.','تُغلَق النوافذ حول الساحة.'],period:['HISTORIC CRAFT TOWNS','مدن الحِرَف القديمة'],units:[['Gatekeeper','حارس البوّابة'],['Musketeer','حامل البندقية'],['Cannon','المدفع']]},
 {title:['Hillside Watch','حراسة التلّة'],subtitle:['One lit window above a sleeping town.','نافذةٌ مضاءة فوق بلدةٍ نائمة.'],period:['AN IMAGINED PRESENT','حاضرٌ متخيَّل'],units:[['Sentinel','الحارس'],['Scout','الكشّاف'],['Tank','الدبّابة']]},
 {title:['Courtyards Beyond','ساحاتٌ وراء الأفق'],subtitle:['Old thresholds beneath unfamiliar stars.','عتباتٌ قديمة تحت نجومٍ غريبة.'],period:['AN IMAGINED FUTURE','مستقبلٌ متخيَّل'],units:[['Light Guard','حارس النور'],['Trooper','الجنديّ'],['Sky Skimmer','زورق السماء']]},
];
/** One frozen table per language, so a chapter reads as the same object for the whole session. */
const table=(side:0|1):readonly ChapterPresentation[]=>Object.freeze(pairs.map(c=>Object.freeze({title:c.title[side],subtitle:c.subtitle[side],period:c.period[side],units:Object.freeze(c.units.map(u=>u[side])) as unknown as readonly [string,string,string]})));
const chapters={en:table(0),ar:table(1)} as const;
const chapterIndex=(age:number)=>Number.isInteger(age)&&age>=0&&age<pairs.length?age:0;
export function chapterPresentation(age:number):ChapterPresentation {return chapters[lang()][chapterIndex(age)];}
export function unitPresentationName(age:number,kind:UnitKind):string {
 return chapterPresentation(age).units[[0,1,2].includes(kind)?kind:0];
}
const landscapes=new Map<number,string>();
/** Same authored landscape as the battlefield, cached by the browser. */
export function chapterLandscape(age:number):string {
 const index=chapterIndex(age),art=storybookArt(index);
 if(art)return `${art.folder}/village.webp`;
 let image=landscapes.get(index);
 if(!image){image=dataSvg(landscapeSvg(index,false));landscapes.set(index,image);}
 return image;
}
