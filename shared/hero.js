export const HERO_DEFAULTS=[
 {slot:'audio',label:'Main feature photo',id:'orbit-buds-pro',category:'Audio',image:'/images/external-0.webp',name:'Orbit Buds Pro'},
 {slot:'home',label:'Upper feature photo',id:'camping-retro-nightlight-rechargeable-lamp',category:'Smart Home',image:'/images/retro-nightlight.webp',name:'Retro Rechargeable Lamp'},
 {slot:'watch',label:'Lower feature photo',id:'pulse-watch-x',category:'Wearables',image:'/images/external-3.webp',name:'Pulse Watch X'},
];
export function resolveHeroFeatures(products,saved={}){
 return HERO_DEFAULTS.map(slot=>{
  const custom=saved[slot.slot];const selected=products.find(product=>product.id===custom?.productId&&product.active);
  const unlinked=!!custom&&!custom.productId&&!!custom.image;
  const product=unlinked?null:selected||products.find(product=>product.id===slot.id&&product.active)||products.find(product=>product.category===slot.category&&product.active);
  return {...slot,category:unlinked?'':slot.category,productId:product?.id||null,name:unlinked?'Cosmic Breeze collection':product?.name||slot.name,image:unlinked||selected?custom.image:product?.image||slot.image};
 });
}
