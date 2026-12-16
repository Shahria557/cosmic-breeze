export type ImageDisplay={fit:'cover'|'contain';x:number;y:number};
export const DEFAULT_IMAGE_DISPLAY:ImageDisplay;
export function normalizeImageDisplay(value:unknown,images:string[]):Record<string,ImageDisplay>;
export function getImageDisplay(settings:Record<string,ImageDisplay>|undefined,src:string):ImageDisplay;
