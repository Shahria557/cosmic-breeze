import {AppError,clean} from './domain.js';
import {isStoreOwner,verifyAdminPassword} from './admin-auth.js';
export async function handleAdminAccess(request,env,readBody){
 if(!isStoreOwner(request,env))throw new AppError('Only the store owner can manage administrator access.',403);
 const owner=env.ADMIN_OWNER_EMAIL.trim().toLowerCase();
 if(request.method==='GET'){
  const result=await env.DB.prepare('SELECT a.email,a.active,a.created,c.email AS configured FROM admin_access a LEFT JOIN admin_credentials c ON c.email=a.email ORDER BY a.created DESC').all();
  const rows=result.results.filter(row=>row.email!==owner);const base=env.ADMIN_EMAIL?.trim().toLowerCase();
  if(base&&base!==owner&&!rows.some(row=>row.email===base)){const configured=!!await env.DB.prepare('SELECT email FROM admin_credentials WHERE email=?').bind(base).first();rows.push({email:base,active:1,created:null,configured});}
  return {owner,ownerName:env.ADMIN_OWNER_NAME||'Store owner',admins:rows.filter(row=>row.active===1).map(row=>({email:row.email,configured:!!row.configured,created:row.created}))};
 }
 if(request.method!=='POST')throw new AppError('Method not allowed.',405);
 const data=await readBody(request);const email=clean(data.email,254).toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new AppError('Enter a valid Gmail or account email.');
 if(email===owner)throw new AppError('The store owner’s access cannot be changed here.',403);
 if(!['add','remove'].includes(data.action))throw new AppError('Choose add or remove.');
 if(!await verifyAdminPassword(request,env,data.password))throw new AppError('Confirm your current store admin password.',401);
 if(data.action==='add'){
  const count=await env.DB.prepare('SELECT COUNT(*) AS n FROM admin_access WHERE active=1').first();
  const existing=await env.DB.prepare('SELECT active FROM admin_access WHERE email=?').bind(email).first();
  if(count.n>=20&&!existing?.active)throw new AppError('A store can have up to 20 additional administrators.');
  await env.DB.prepare('INSERT INTO admin_access(email,active,added_by,created) VALUES(?,1,?,?) ON CONFLICT(email) DO UPDATE SET active=1,added_by=excluded.added_by,created=excluded.created').bind(email,owner,new Date().toISOString()).run();
 }else{
  await env.DB.batch([env.DB.prepare('INSERT INTO admin_access(email,active,added_by,created) VALUES(?,0,?,?) ON CONFLICT(email) DO UPDATE SET active=0').bind(email,owner,new Date().toISOString()),env.DB.prepare('DELETE FROM admin_sessions WHERE email=?').bind(email),env.DB.prepare('DELETE FROM admin_credentials WHERE email=?').bind(email)]);
 }
 return {ok:true};
}
