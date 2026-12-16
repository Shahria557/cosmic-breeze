import {AppError} from './domain.js';
const COOKIE='__Host-cb_admin';
const SESSION_SECONDS=8*60*60;
const ITERATIONS=100000;
const encoder=new TextEncoder();
const identity=request=>({id:request.headers.get('oai-authenticated-user-id'),email:request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase()});
export function isStoreOwner(request,env){const user=identity(request);return !!user.id&&!!user.email&&!!env.ADMIN_OWNER_EMAIL&&user.email===env.ADMIN_OWNER_EMAIL.trim().toLowerCase();}
async function syncOwnerTransition(env){
 const previous=env.ADMIN_RETIRED_EMAIL?.trim().toLowerCase();const current=env.ADMIN_OWNER_EMAIL?.trim().toLowerCase();
 if(!env.DB||!previous||!current||previous===current)return;
 if(await env.DB.prepare('SELECT old_email FROM owner_transitions WHERE old_email=? AND new_email=?').bind(previous,current).first())return;
 const condition='NOT EXISTS(SELECT 1 FROM owner_transitions WHERE old_email=? AND new_email=?)';
 await env.DB.batch([
  env.DB.prepare('DELETE FROM admin_sessions WHERE email=? AND '+condition).bind(previous,previous,current),
  env.DB.prepare('DELETE FROM admin_credentials WHERE email=? AND '+condition).bind(previous,previous,current),
  env.DB.prepare('DELETE FROM admin_access WHERE email=? AND '+condition).bind(previous,previous,current),
  env.DB.prepare('INSERT INTO owner_transitions(old_email,new_email,applied_at) VALUES(?,?,?) ON CONFLICT(old_email) DO UPDATE SET new_email=excluded.new_email,applied_at=excluded.applied_at').bind(previous,current,new Date().toISOString())
 ]);
}
export async function isAdminCandidate(request,env){
 await syncOwnerTransition(env);
 const user=identity(request);if(!user.id||!user.email)return false;if(isStoreOwner(request,env))return true;
 const access=env.DB?await env.DB.prepare('SELECT active FROM admin_access WHERE email=?').bind(user.email).first():null;
 if(access)return access.active===1;
 return !!env.ADMIN_EMAIL&&env.ADMIN_EMAIL.trim().toLowerCase()===user.email;
}
const hex=bytes=>Array.from(new Uint8Array(bytes),value=>value.toString(16).padStart(2,'0')).join('');
const fromHex=value=>Uint8Array.from(value.match(/.{2}/g)||[],part=>parseInt(part,16));
async function tokenHash(token){return hex(await crypto.subtle.digest('SHA-256',encoder.encode(token)));}
function readCookie(request){const token=request.headers.get('cookie')?.split(';').map(value=>value.trim()).find(value=>value.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);return token&&/^[a-f0-9]{64}$/.test(token)?token:null;}
function cookie(token,maxAge=SESSION_SECONDS){return `${COOKIE}=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;}
function response(data,cookieValue,status=200){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...(cookieValue?{'Set-Cookie':cookieValue}:{})}});}
async function derive(password,salt,iterations=ITERATIONS){const key=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:fromHex(salt),iterations},key,256));}
function equal(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;}
export async function hasAdminSession(request,env){
  if(!env.DB||!await isAdminCandidate(request,env))return false;
  const token=readCookie(request);if(!token)return false;
  const user=identity(request);
  const session=await env.DB.prepare('SELECT s.token_hash FROM admin_sessions s JOIN admin_credentials c ON c.email=s.email AND c.version=s.credential_version WHERE s.token_hash=? AND s.email=? AND s.user_id=? AND s.expires>?').bind(await tokenHash(token),user.email,user.id,Math.floor(Date.now()/1000)).first();
  return !!session;
}
export async function adminSessionStatus(request,env){
  const eligible=await isAdminCandidate(request,env);const owner=isStoreOwner(request,env);
  const configured=eligible&&env.DB?!!await env.DB.prepare('SELECT email FROM admin_credentials WHERE email=?').bind(identity(request).email).first():false;
  return{admin:configured?await hasAdminSession(request,env):false,adminEligible:eligible,adminPasswordConfigured:configured,owner,ownerName:env.ADMIN_OWNER_NAME||'Store owner'};
}
async function newSession(request,env,version){
  const token=hex(crypto.getRandomValues(new Uint8Array(32)));const user=identity(request);const now=Math.floor(Date.now()/1000);
  const statements=[env.DB.prepare('DELETE FROM admin_sessions WHERE expires<=?').bind(now)];
  const old=readCookie(request);if(old)statements.push(env.DB.prepare('DELETE FROM admin_sessions WHERE token_hash=?').bind(await tokenHash(old)));
  statements.push(env.DB.prepare('INSERT INTO admin_sessions(token_hash,email,user_id,expires,credential_version) VALUES(?,?,?,?,?)').bind(await tokenHash(token),user.email,user.id,now+SESSION_SECONDS,version));
  await env.DB.batch(statements);return cookie(token);
}
export async function handleAdminAuth(request,env,path,readBody){
  if(path==='/api/admin-auth/status'&&request.method==='GET')return response(await adminSessionStatus(request,env));
  if(request.method!=='POST')throw new AppError('Not found.',404);
  if(path==='/api/admin-auth/logout'){
    const token=readCookie(request);if(token)await env.DB.prepare('DELETE FROM admin_sessions WHERE token_hash=?').bind(await tokenHash(token)).run();
    return response({ok:true},cookie('',0));
  }
  if(!await isAdminCandidate(request,env))throw new AppError('Sign in with an authorized store account first.',403);
  const data=await readBody(request);const user=identity(request);const email=typeof data.email==='string'?data.email.trim().toLowerCase():'';
  const password=typeof data.password==='string'?data.password:'';
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254)throw new AppError('Enter a valid admin sign-in email.');
  if(path==='/api/admin-auth/setup'){
    if(password.length<12||password.length>128)throw new AppError('Choose a store admin password between 12 and 128 characters.');
    if(password!==data.confirmPassword)throw new AppError('The passwords do not match.');
    if(await env.DB.prepare('SELECT email FROM admin_credentials WHERE email=?').bind(user.email).first())throw new AppError('An admin password is already configured. Please log in.',409);
    const salt=hex(crypto.getRandomValues(new Uint8Array(16)));const hash=await derive(password,salt);
    try{await env.DB.prepare('INSERT INTO admin_credentials(email,login_email,salt,password_hash,iterations,version,created) VALUES(?,?,?,?,?,1,?)').bind(user.email,email,salt,hash,ITERATIONS,new Date().toISOString()).run();}catch(error){if(String(error).includes('UNIQUE'))throw new AppError('This administrator or sign-in email is already configured.',409);throw error;}
    return response({ok:true},await newSession(request,env,1),201);
  }
  if(path==='/api/admin-auth/login'||path==='/api/admin-auth/email'){
    if(!password||password.length>128)throw new AppError('Email or admin password is incorrect.',401);
    const account=await env.DB.prepare('SELECT * FROM admin_credentials WHERE email=?').bind(user.email).first();
    if(!account||!equal(await derive(password,account.salt,account.iterations),account.password_hash))throw new AppError('Email or admin password is incorrect.',401);
    if(path==='/api/admin-auth/email'){
      if(!await hasAdminSession(request,env))throw new AppError('Sign in to administration before changing your email.',403);
      const conflict=await env.DB.prepare('SELECT email FROM admin_credentials WHERE COALESCE(login_email,email)=? AND email<>?').bind(email,user.email).first();
      if(conflict)throw new AppError('That admin sign-in email is already in use.',409);
      await env.DB.batch([env.DB.prepare('UPDATE admin_credentials SET login_email=?,version=version+1 WHERE email=?').bind(email,user.email),env.DB.prepare('DELETE FROM admin_sessions WHERE email=?').bind(user.email)]);
      return response({ok:true},await newSession(request,env,account.version+1));
    }
    if(email!==(account.login_email||account.email))throw new AppError('Email or admin password is incorrect.',401);
    return response({ok:true},await newSession(request,env,account.version));
  }
  throw new AppError('Not found.',404);
}

export async function verifyAdminPassword(request,env,password){
 if(typeof password!=='string'||!password||password.length>128)return false;
 const account=await env.DB.prepare('SELECT * FROM admin_credentials WHERE email=?').bind(identity(request).email).first();
 return !!account&&equal(await derive(password,account.salt,account.iterations),account.password_hash);
}
