import type {ImageDisplay} from './image-display';
export type CampaignChoice={image:string;display:ImageDisplay};
export const CAMPAIGN_DEFAULTS:{slot:string;label:string;image:string;alt:string;href:string;eyebrow:string;title:string;accent:string;link:string}[];
export function resolveCampaigns(saved?:Record<string,CampaignChoice>):(typeof CAMPAIGN_DEFAULTS[number]&{display:ImageDisplay})[];
