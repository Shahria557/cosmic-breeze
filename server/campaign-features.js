import {AppError} from './domain.js';
import {CAMPAIGN_DEFAULTS} from '../shared/campaigns.js';
import {normalizeImageDisplay,DEFAULT_IMAGE_DISPLAY} from '../shared/image-display.js';
export async function campaignFeatures(db){const rows=await db.prepare('SELECT slot,data FROM campaign_features').all();return Object.fromEntries(rows.results.map(row=>[row.slot,JSON.parse(row.data)]));}
export async function saveCampaignFeature(env,data){
 const original=CAMPAIGN_DEFAULTS.find(banner=>banner.slot===data?.slot);
 if(!original)throw new AppError('Choose an existing promo banner.');
 if(data.reset===true){await env.DB.prepare('DELETE FROM campaign_features WHERE slot=?').bind(data.slot).run();return;}
 const image=data.image;
 if(image!==original.image){
  if(typeof image!=='string'||!/^\/images\/uploads\/[a-f0-9-]{36}\.(jpg|png|webp)$/.test(image)||!env.BUCKET||!await env.BUCKET.get('products/'+image.slice('/images/uploads/'.length)))throw new AppError('Upload a valid banner image from your device.');
 }
 let display;try{display=normalizeImageDisplay({[image]:data.display??DEFAULT_IMAGE_DISPLAY},[image])[image];}catch(error){throw new AppError(error.message);}
 await env.DB.prepare('INSERT INTO campaign_features(slot,data) VALUES(?,?) ON CONFLICT(slot) DO UPDATE SET data=excluded.data').bind(data.slot,JSON.stringify({image,display})).run();
}
