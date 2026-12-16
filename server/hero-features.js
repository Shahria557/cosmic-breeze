import {AppError} from './domain.js';
import {HERO_DEFAULTS} from '../shared/hero.js';
export async function heroFeatures(db){const result=await db.prepare('SELECT slot,product_id,image FROM hero_features').all();return Object.fromEntries(result.results.map(row=>[row.slot,{productId:row.product_id,image:row.image}]));}
export async function saveHeroFeature(env,data,products){
 if(!HERO_DEFAULTS.some(slot=>slot.slot===data.slot))throw new AppError('Choose an existing hero photo position.');
 if(!data.productId&&!data.image){await env.DB.prepare('DELETE FROM hero_features WHERE slot=?').bind(data.slot).run();return;}
 const product=products.find(item=>item.id===data.productId&&item.active);if(data.productId&&!product)throw new AppError('Choose an active product for this hero photo.');
 const image=data.image||product?.image;
 if(!product?.images.includes(image)){
  if(typeof image!=='string'||!/^\/images\/uploads\/[a-f0-9-]{36}\.(jpg|png|webp)$/.test(image)||!env.BUCKET||!await env.BUCKET.get('products/'+image.slice('/images/uploads/'.length)))throw new AppError('Choose a product photo or upload a valid image from your device.');
 }
 await env.DB.prepare('INSERT INTO hero_features(slot,product_id,image) VALUES(?,?,?) ON CONFLICT(slot) DO UPDATE SET product_id=excluded.product_id,image=excluded.image').bind(data.slot,product?.id||'',image).run();
}
