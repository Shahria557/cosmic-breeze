import {AppError} from './domain.js';
export function couponCode(value){return typeof value==='string'?value.trim().toUpperCase():'';}
export async function applyCoupon(db,code,order){
 const normalized=couponCode(code);if(!normalized)return {...order,discount:0,couponCode:null};
 if(!/^[A-Z0-9_-]{3,32}$/.test(normalized))throw new AppError('Enter a valid coupon code.');
 const coupon=await db.prepare('SELECT * FROM coupons WHERE code=?').bind(normalized).first();
 if(!coupon||!coupon.active)throw new AppError('This coupon is not available.');
 if(coupon.expires_at&&coupon.expires_at<=new Date().toISOString())throw new AppError('This coupon has expired.');
 if(coupon.usage_limit!==null&&coupon.uses>=coupon.usage_limit)throw new AppError('This coupon has reached its usage limit.');
 if(order.subtotal<coupon.min_subtotal)throw new AppError('This coupon requires a product subtotal of at least ৳'+coupon.min_subtotal+'.');
 let discount=coupon.kind==='percent'?Math.floor(order.subtotal*coupon.value/100):coupon.value;
 discount=Math.min(order.subtotal,discount,coupon.max_discount===null?order.subtotal:coupon.max_discount);
 return {...order,discount,couponCode:normalized,total:order.subtotal+order.shipping-discount};
}
function integer(value,min,max){return Number.isInteger(value)&&value>=min&&value<=max;}
export async function manageCoupons(request,db,readBody){
 if(request.method==='GET')return {coupons:(await db.prepare('SELECT * FROM coupons ORDER BY created DESC,code').all()).results};
 const data=await readBody(request);const code=couponCode(data.code);if(!/^[A-Z0-9_-]{3,32}$/.test(code))throw new AppError('Use 3–32 letters, numbers, underscores or hyphens for the coupon code.');
 if(request.method==='DELETE'){await db.prepare('UPDATE coupons SET active=0 WHERE code=?').bind(code).run();return {ok:true};}
 if(!['POST','PUT'].includes(request.method))throw new AppError('Method not allowed.',405);
 if(!['percent','fixed'].includes(data.kind)||!integer(data.value,1,data.kind==='percent'?100:1000000)||!integer(data.min_subtotal,0,100000000)||data.max_discount!==null&&!integer(data.max_discount,1,100000000)||data.usage_limit!==null&&!integer(data.usage_limit,1,1000000))throw new AppError('Enter a valid discount value, minimum subtotal and optional discount/usage limits.');
 let expires=null;if(data.expires_at){const date=new Date(data.expires_at);if(!Number.isFinite(date.getTime()))throw new AppError('Enter a valid coupon expiry date.');expires=date.toISOString();}
 if(request.method==='POST'){
  try{await db.prepare('INSERT INTO coupons(code,kind,value,min_subtotal,max_discount,usage_limit,expires_at,active,created) VALUES(?,?,?,?,?,?,?,?,?)').bind(code,data.kind,data.value,data.min_subtotal,data.max_discount,data.usage_limit,expires,data.active?1:0,new Date().toISOString()).run();}catch(error){if(String(error).includes('UNIQUE'))throw new AppError('This coupon code already exists.',409);throw error;}
 }else{
  const old=await db.prepare('SELECT uses FROM coupons WHERE code=?').bind(code).first();if(!old)throw new AppError('Coupon not found.',404);
  if(data.usage_limit!==null&&data.usage_limit<old.uses)throw new AppError('Usage limit cannot be lower than existing redemptions.');
  await db.prepare('UPDATE coupons SET kind=?,value=?,min_subtotal=?,max_discount=?,usage_limit=?,expires_at=?,active=? WHERE code=?').bind(data.kind,data.value,data.min_subtotal,data.max_discount,data.usage_limit,expires,data.active?1:0,code).run();
 }
 return {ok:true};
}
