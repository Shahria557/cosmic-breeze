import {useState} from 'react';
import {ArrowLeft,ArrowUpRight,Eye,EyeOff,LockKeyhole,ShieldCheck} from 'lucide-react';
import {Brand} from '../components/UI';
import {api} from '../lib/api';
import type {Session} from '../lib/types';
export function AdminLogin({session}:{session:Session}){
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');const [confirm,setConfirm]=useState('');
  const [embedded]=useState(()=>window.self!==window.top);
  const [visible,setVisible]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  const authorized=session.admin;const eligible=session.adminEligible&&!!session.user;
  const setup=eligible&&!session.adminPasswordConfigured;
  return <section className="admin-login-page"><div className="admin-login-layout">
    <div className="admin-login-story"><Brand/><div><span>THE PEOPLE BEHIND THE LITTLE DETAILS</span><h1>A little care.<br/><em>Behind every order.</em></h1><p>Manage your products, keep orders moving, and make every delivery a little more lovely.</p></div><a href="/" className="text-link"><ArrowLeft size={15}/>Back to the storefront</a></div>
    <div className="admin-login-card"><div className="admin-login-icon"><LockKeyhole size={25}/></div><div className="eyebrow">COSMIC BREEZE / STORE ADMINISTRATION</div><h2>{authorized?(session.owner&&session.ownerName?'Welcome back, '+session.ownerName+'.':'Welcome back.'):setup?'Set your admin password':'Admin login'}</h2>
      <p>{authorized?'Your secure admin session is active.':eligible&&embedded?'Open the secure administration page to sign in with your email and store password.':setup?'Choose your admin sign-in email and a separate store password.':eligible?'Enter your custom admin email and store password to continue.':session.user?'This account does not have permission to manage this store.':'Verify your authorized store account before signing in to administration.'}</p>
      {authorized?<><a className="button dark full" href="/admin">Open administration<ArrowUpRight size={18}/></a><button className="admin-login-switch" disabled={busy} onClick={async()=>{setBusy(true);try{await api('admin-auth/logout','POST',{});location.assign('/admin/login');}catch(e){setError((e as Error).message);setBusy(false);}}}>Sign out of administration</button><AdminEmailSettings/></>:eligible&&embedded?<a className="button dark full" href="/admin/login" target="_top">Open secure admin login<ArrowUpRight size={18}/></a>:eligible?<form className="admin-password-form" onSubmit={async event=>{event.preventDefault();if(busy)return;setError('');if(setup&&password!==confirm){setError('The passwords do not match.');return;}setBusy(true);try{await api('admin-auth/'+(setup?'setup':'login'),'POST',{email,password,confirmPassword:confirm});setPassword('');setConfirm('');location.assign('/admin');}catch(e){setError((e as Error).message);setBusy(false);}}}>
        <label htmlFor="admin-email">Admin sign-in email<input id="admin-email" type="email" autoComplete="username" required value={email} maxLength={254} placeholder="Your chosen admin email" onChange={event=>setEmail(event.target.value)}/></label>
        <label htmlFor="admin-password">{setup?'Create store admin password':'Store admin password'}<span className="admin-password-input"><input id="admin-password" type={visible?'text':'password'} autoComplete={setup?'new-password':'current-password'} required minLength={setup?12:undefined} maxLength={128} value={password} onChange={event=>setPassword(event.target.value)}/><button type="button" aria-label={visible?'Hide password':'Show password'} onClick={()=>setVisible(!visible)}>{visible?<EyeOff size={18}/>:<Eye size={18}/>}</button></span></label>
        {setup&&<label htmlFor="admin-confirm">Confirm admin password<input id="admin-confirm" type={visible?'text':'password'} autoComplete="new-password" required minLength={12} maxLength={128} value={confirm} onChange={event=>setConfirm(event.target.value)}/></label>}
        <p className="admin-password-note">{setup?'Use at least 12 characters. Choose a separate store password; do not enter your Google/Gmail password.':'Use the store password you set here, rather than your Google/Gmail password.'}</p>
        {error&&<p className="inline-error" role="alert">{error}</p>}
        <button className="button dark full" disabled={busy}>{busy?'Please wait…':setup?'Set password & sign in':'Sign in to administration'}<ArrowUpRight size={18}/></button>
      </form>:<a className="button dark full" href={session.user?'/signout-with-chatgpt?return_to=/admin/login':'/signin-with-chatgpt?return_to=/admin/login'} target="_top">{session.user?'Verify a different account':'Verify authorized account'}<ArrowUpRight size={18}/></a>}
      {(!eligible||authorized)&&error&&<p className="inline-error" role="alert">{error}</p>}
      <div className="admin-login-security"><ShieldCheck size={15}/><span>Account verification plus a separate admin password. Access is checked on every protected action.</span></div>
    </div>
  </div></section>;
}

export function AdminEmailSettings(){
 const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [done,setDone]=useState(false);
 return <details className="admin-email-settings"><summary>Change admin sign-in email</summary><p>Choose the email you use with your store password. This stays connected to your verified administrator account.</p><form className="admin-password-form" onSubmit={async event=>{event.preventDefault();if(busy)return;setBusy(true);setError('');setDone(false);try{await api('admin-auth/email','POST',{email,password});setPassword('');setDone(true);}catch(error){setError((error as Error).message);}finally{setBusy(false);}}}><label>New admin email<input type="email" required autoComplete="username" maxLength={254} value={email} onChange={event=>{setEmail(event.target.value);setDone(false);}} placeholder="you@gmail.com"/></label><label>Current store password<input type="password" required autoComplete="current-password" maxLength={128} value={password} onChange={event=>setPassword(event.target.value)}/></label>{error&&<p className="inline-error" role="alert">{error}</p>}{done&&<p className="admin-email-success" role="status">Admin email updated. Use this address next time you sign in.</p>}<button className="button dark" disabled={busy}>{busy?'Saving…':'Save admin email'}</button></form></details>;
}
