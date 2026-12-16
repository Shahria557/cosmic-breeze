import {AppError} from './domain.js';
export const ONLINE_METHODS=['bkash','nagad','card'];
export function gatewayConfig(env){
 const mode=env.SSLCOMMERZ_MODE==='live'?'live':'sandbox';
 const methods=(env.SSLCOMMERZ_METHODS||'').split(',').map(value=>value.trim()).filter(value=>ONLINE_METHODS.includes(value));
 const enabled=env.SSLCOMMERZ_ENABLED==='true'&&!!env.SSLCOMMERZ_STORE_ID&&!!env.SSLCOMMERZ_STORE_PASSWORD&&methods.length>0&&(mode==='sandbox'||env.SSLCOMMERZ_LIVE_VERIFIED==='true');
 return {enabled,mode,methods:enabled?[...new Set(methods)]:[]};
}
function base(env){return env.SSLCOMMERZ_MODE==='live'?'https://securepay.sslcommerz.com':'https://sandbox.sslcommerz.com';}
function assertConfigured(env){if(!gatewayConfig(env).enabled)throw new AppError('Online payment is not available yet. Please choose cash on delivery.',503);}
function safeGatewayURL(value,env){try{const url=new URL(value);return url.protocol==='https:'&&url.hostname===new URL(base(env)).hostname&&!url.username&&!url.password?url.href:null;}catch{return null;}}
async function provider(env,path,parameters,method='GET'){
 const params=new URLSearchParams({...parameters,store_id:env.SSLCOMMERZ_STORE_ID,store_passwd:env.SSLCOMMERZ_STORE_PASSWORD,format:'json'});
 try{const response=await fetch(base(env)+path+(method==='GET'?'?'+params:''),{method,redirect:'error',signal:AbortSignal.timeout(12000),...(method==='POST'?{headers:{'Content-Type':'application/x-www-form-urlencoded'},body:params}:{} )});if(!response.ok)throw new Error('provider unavailable');return await response.json();}catch{throw new AppError('The payment provider could not be reached. Your order is saved; check its payment status before trying again.',502);}
}
async function release(db,order){
 await db.batch([...JSON.parse(order.items).map(item=>db.prepare("UPDATE products SET stock=stock+? WHERE id=? AND EXISTS(SELECT 1 FROM orders WHERE id=? AND status='awaiting_payment')").bind(item.qty,item.id,order.id)),db.prepare("UPDATE orders SET status='cancelled' WHERE id=? AND status='awaiting_payment'").bind(order.id)]);
}
export async function startGateway(env,order,origin){
 assertConfigured(env);const customer=JSON.parse(order.customer);
 // The gateway_sessions row is created atomically with the order, fencing duplicate initiation.
 const callback=origin+'/api/payments/sslcommerz/return?order='+encodeURIComponent(order.id)+'&key='+encodeURIComponent(order.token);
 let result;try{result=await provider(env,'/gwprocess/v4/api.php',{total_amount:String(order.total),currency:'BDT',tran_id:order.id,success_url:callback,fail_url:callback,cancel_url:callback,ipn_url:origin+'/api/payments/sslcommerz/ipn',cus_name:customer.name,cus_email:customer.email,cus_add1:customer.address,cus_city:customer.city,cus_country:'Bangladesh',cus_phone:customer.phone,shipping_method:'Courier',ship_name:customer.name,ship_add1:customer.address,ship_city:customer.city,ship_country:'Bangladesh',num_of_item:String(JSON.parse(order.items).reduce((sum,item)=>sum+item.qty,0)),product_name:'Cosmic Breeze order '+order.id,product_category:'General',product_profile:'physical-goods',value_a:order.id,value_b:order.payment},'POST');}catch{return {checkoutUrl:null,paymentPending:true};}
 if(result.status!=='SUCCESS'){
  // Only an explicit gateway rejection permits release; an uncertain network result does not.
  if(result.status==='FAILED'){await release(env.DB,order);return {checkoutUrl:null,paymentPending:false};}
  return {checkoutUrl:null,paymentPending:true};
 }
 const checkoutUrl=safeGatewayURL(result.GatewayPageURL,env);const sessionKey=typeof result.sessionkey==='string'?result.sessionkey:null;
 if(sessionKey)await env.DB.prepare('UPDATE gateway_sessions SET session_key=?,checkout_url=? WHERE order_id=?').bind(sessionKey,checkoutUrl,order.id).run();
 return {checkoutUrl:sessionKey?checkoutUrl:null,paymentPending:!sessionKey||!checkoutUrl};
}
async function verifiedPayment(env,order,valId){
 const value=await provider(env,'/validator/api/validationserverAPI.php',{val_id:valId});
 if(!['VALID','VALIDATED'].includes(value.status)||value.tran_id!==order.id||value.currency!=='BDT'||(value.currency_type&&value.currency_type!=='BDT')||!Number.isFinite(Number(value.amount))||Number(value.amount)!==order.total||(value.store_id&&value.store_id!==env.SSLCOMMERZ_STORE_ID))throw new AppError('Payment verification did not match this order.',400);
 const status=String(value.risk_level)==='0'?'confirmed':'payment_review';
 await env.DB.batch([env.DB.prepare('INSERT OR IGNORE INTO payment_events(id,created) VALUES(?,?)').bind('ssl:'+valId,new Date().toISOString()),env.DB.prepare("UPDATE orders SET status=CASE WHEN status='cancelled' THEN 'payment_review' ELSE ? END,payment_ref=? WHERE id=? AND status IN ('awaiting_payment','payment_review','cancelled')").bind(status,String(value.bank_tran_id||valId),order.id)]);
 return status;
}
export async function reconcileGateway(env,order){
 assertConfigured(env);if(!ONLINE_METHODS.includes(order.payment)||!['awaiting_payment','payment_review','cancelled'].includes(order.status))return order;
 const session=await env.DB.prepare('SELECT * FROM gateway_sessions WHERE order_id=?').bind(order.id).first();
 if(session?.session_key){
  const value=await provider(env,'/validator/api/merchantTransIDvalidationAPI.php',{sessionkey:session.session_key});
  if(['VALID','VALIDATED'].includes(value.status)&&value.val_id&&value.tran_id===order.id)await verifiedPayment(env,order,value.val_id);
  else if(value.status==='FAILED'&&value.tran_id===order.id&&value.sessionkey===session.session_key&&order.status==='awaiting_payment')await release(env.DB,order);
 }else{
  // Recover a charge even when the initiation response was lost. Never start a second session.
  const value=await provider(env,'/validator/api/merchantTransIDvalidationAPI.php',{tran_id:order.id});
  const transaction=Array.isArray(value.element)?value.element.find(item=>item.tran_id===order.id&&['VALID','VALIDATED'].includes(item.status)&&item.val_id):null;
  if(transaction)await verifiedPayment(env,order,transaction.val_id);
 }
 return await env.DB.prepare('SELECT * FROM orders WHERE id=?').bind(order.id).first();
}
export async function gatewayCallback(request,env,url){
 assertConfigured(env);const bucket=Math.floor(Date.now()/60000);const key='ssl-callback:'+(request.headers.get('cf-connecting-ip')||'gateway')+':'+bucket;const limit=await env.DB.prepare('INSERT INTO rate_limits(key,count,expires) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count').bind(key,bucket+2).first();if(limit.count>120)throw new AppError('Too many payment notifications. Please retry shortly.',429);if(!['GET','POST'].includes(request.method))throw new AppError('Method not allowed.',405);
 if(Number(request.headers.get('content-length'))>16384)throw new AppError('Request too large.',413);
 const raw=request.method==='POST'?await request.text():'';if(raw.length>16384)throw new AppError('Request too large.',413);
 const fields=new URLSearchParams(raw);const ipn=url.pathname.endsWith('/ipn');
 const id=ipn?fields.get('tran_id'):url.searchParams.get('order');
 const order=await env.DB.prepare('SELECT * FROM orders WHERE id=?').bind(id||'').first();
 if(!order||!ONLINE_METHODS.includes(order.payment))throw new AppError('Payment order not found.',404);
 if(!ipn&&url.searchParams.get('key')!==order.token)throw new AppError('Invalid payment return.',403);
 const valId=fields.get('val_id')||url.searchParams.get('val_id');
 if(valId){if(valId.length>100)throw new AppError('Invalid payment reference.');await verifiedPayment(env,order,valId);}
 else if(ipn){await reconcileGateway(env,order);}else{try{await reconcileGateway(env,order);}catch(error){if(error.status!==502)throw error;}}
 if(ipn)return new Response(JSON.stringify({received:true}),{headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
 return new Response(null,{status:303,headers:{Location:url.origin+'/?order='+encodeURIComponent(order.id)+'&token='+encodeURIComponent(order.token),'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
}
