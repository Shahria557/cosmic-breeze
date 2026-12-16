export const DEFAULT_IMAGE_DISPLAY={fit:'cover',x:50,y:50};
export function normalizeImageDisplay(value,images){
 if(value===undefined)return {};
 if(!value||typeof value!=='object'||Array.isArray(value))throw new TypeError('Invalid photo display settings.');
 return Object.fromEntries([...new Set(images)].filter(src=>Object.hasOwn(value,src)).map(src=>{
  const item=value[src];
  if(!item||!['cover','contain'].includes(item.fit)||!Number.isFinite(item.x)||!Number.isFinite(item.y)||item.x<0||item.x>100||item.y<0||item.y>100)throw new TypeError('Choose a photo fit and a position between 0 and 100.');
  return [src,{fit:item.fit,x:Math.round(item.x),y:Math.round(item.y)}];
 }));
}
export function getImageDisplay(settings,src){return settings?.[src]||DEFAULT_IMAGE_DISPLAY;}
