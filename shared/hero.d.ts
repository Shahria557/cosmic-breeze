import type {Product} from '../src/lib/types';
export type HeroChoice={productId:string;image:string};
export const HERO_DEFAULTS:{slot:string;label:string;id:string;category:string;image:string;name:string}[];
export function resolveHeroFeatures(products:Product[],saved?:Record<string,HeroChoice>):(typeof HERO_DEFAULTS[number]&{productId:string|null})[];
