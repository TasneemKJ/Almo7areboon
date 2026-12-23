/** Authored chapters share raster assets across both teams; mirroring and halos identify sides. */
const chapters = [
 {folder:'/art/storybook',roles:['pathkeeper','thrower','rider'],frameWidth:256},
 {folder:'/art/storybook/olive',roles:['fieldhand','slinger','harvester'],frameWidth:224},
 {folder:'/art/storybook/harbor',roles:['quay-guard','archer','quay-rider'],frameWidth:224},
 {folder:'/art/storybook/lantern',roles:['gatekeeper','musketeer','cannon'],frameWidth:224},
 {folder:'/art/storybook/hillside',roles:['sentinel','scout','tank'],frameWidth:216},
 {folder:'/art/storybook/courtyards',roles:['light-guard','trooper','sky-skimmer'],frameWidth:216},
] as const;
/** Chapters whose rival has a gate of its own (docs/OBJECTS.md §2); elsewhere the shared gate is mirrored and reddened. */
export const rivalGate=(age:number):boolean=>age===0;
export function storybookArt(age:number){
 return Number.isInteger(age)&&age>=0&&age<chapters.length?chapters[age]:undefined;
}
