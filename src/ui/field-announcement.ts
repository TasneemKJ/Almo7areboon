import {isArabic} from './i18n.ts';

/** Speak a changed decision once. Full progress remains in the inspectable field cue. */
export function fieldAnnouncement(message:string):string {
 if(isArabic())return arabicAnnouncement(message);
 if(message.startsWith('Flour cart '))return 'Protect the flour cart as it moves.';
 if(message.startsWith('Scout returning home'))return 'Scout returning home.';
 if(message.startsWith('Free the scout ·'))return 'Free the scout. Stand beside the cage.';
 if(/^Lantern \d+\/18 seconds/.test(message))return 'Hold the lantern, then break the gate.';
 if(message.startsWith('Bell Keeper ·'))return 'Bell Keeper. Interrupt the bell with a heavy strike.';
 return message
  .replace(/Food is piling up \(\d+\)/,'Food is piling up')
  .replace(/or wait \d+s\./,'or wait for food.')
  .replace(/More food in \d+s\./,'More food soon.')
  .replace(/Ready in \d+s\./,'Ready when more food arrives.')
  .replace(/ · \d+(?:\.\d+)? seconds (?:left|to take it)/,'')
  .replace(/for \d+(?:\.\d+)? seconds?/,'until it is claimed')
  .replace(/Bell ringing in \d+s/,'Bell ringing soon')
  .replace(/Gathering \d+\/6/,'Gathering the company');
}

/**
 * The Arabic cue without its ticking numbers. The battle cues written here are matched exactly; Storybook objective
 * cues (written elsewhere) lose any " · " part that carries a count, so a countdown is never re-announced every second.
 */
function arabicAnnouncement(message:string):string {
 return message
  .replace(/المؤونة تتكدّس \(\d+\)/,'المؤونة تتكدّس')
  .replace(/أو انتظر \d+ ث\./,'أو انتظر المؤونة.')
  .replace(/مؤونة أكثر بعد \d+ ث\./,'مؤونة أكثر قريباً.')
  .replace(/جاهز بعد \d+ ث\./,'جاهز حين تصل مؤونة أكثر.')
  .split(' · ').filter((part,index)=>index===0||!/\d/.test(part)).join(' · ')
  .replace(/\s*\(\d+(?:\.\d+)?\)/g,'')
  .replace(/\s*\d+(?:\.\d+)?\s*[%٪]/g,'')
  .replace(/\s*\d+(?:\.\d+)?\s*\/\s*\d+/g,'')
  .replace(/\s*\d+(?:\.\d+)?\s*(?:ث|ثانية|ثوانٍ|ثوان|ثانيتين|ثانيتان)(?=[\s.،؛]|$)/g,'')
  .trim();
}
