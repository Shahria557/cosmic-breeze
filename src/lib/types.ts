import type {ImageDisplay} from '../../shared/image-display';
export type Product={imageDisplay?:Record<string,ImageDisplay>;id:string;name:string;category:string;price:number;oldPrice:number|null;stock:number;rating:number;reviews:number;badge:string;image:string;images:string[];tags:string[];colors:{name:string;hex:string}[];description:string;position:number;active:number};
export type CartItem={id:string;color:string;qty:number};
export type Customer={name:string;phone:string;email:string;address:string;city:string;zone:string;notes:string};
export type Order={id:string;customer:Customer;items:(CartItem&{name:string;price:number;image:string})[];subtotal:number;shipping:number;total:number;discount?:number;couponCode?:string|null;status:string;payment:string;created:string};
export type Session={user:{id:string;email:string;name:string}|null;admin:boolean;owner:boolean;adminEligible:boolean;adminPasswordConfigured:boolean;stripe:boolean;ownerName?:string;payments?:{enabled:boolean;mode:string;methods:string[]}};
