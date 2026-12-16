import {useEffect,useState} from 'react';
import {api} from './api';
import type {CartItem} from './types';
type Quote={code:string;discount:number;subtotal:number;shipping:number;total:number};
export function useCoupon(items:CartItem[],zone:string){
 const [input,setInput]=useState('');const [code,setCode]=useState('');const [attempt,setAttempt]=useState(0);const [quote,setQuote]=useState<(Quote&{key:string})|null>(null);const [busy,setBusy]=useState(false);const [error,setError]=useState('');const key=JSON.stringify(items)+'|'+zone;
 useEffect(()=>{let current=true;if(!code||!items.length){setQuote(null);setBusy(false);setError('');return;}setBusy(true);setError('');api<Quote>('coupons/preview','POST',{code,items,zone}).then(value=>{if(current)setQuote({...value,key});}).catch(error=>{if(current){setQuote(null);setError((error as Error).message);}}).finally(()=>{if(current)setBusy(false);});return()=>{current=false;};},[code,key,attempt]);
 const ready=!code||!!quote&&quote.key===key&&quote.code===code&&!error;
 return {input,setInput,code,busy,error,ready,discount:ready?quote?.discount||0:0,apply(){const value=input.trim().toUpperCase();if(!value)return;setCode(value);setAttempt(value=>value+1);},remove(){setInput('');setCode('');setQuote(null);setError('');}};
}
