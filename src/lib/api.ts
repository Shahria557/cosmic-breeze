import type {CustomerErrors} from '../../shared/customer';
export class ApiError extends Error {constructor(message:string,public fields?:CustomerErrors){super(message);this.name='ApiError';}}
export async function api<T>(path:string,method='GET',data?:unknown):Promise<T>{const r=await fetch('/api/'+path,{method,headers:data!==undefined?{'Content-Type':'application/json'}:undefined,body:data!==undefined?JSON.stringify(data):undefined});let result;try{result=await r.json();}catch{throw new Error('The shop could not be reached. Please try again.');}if(!r.ok)throw new ApiError(result.error||'Please try again.',result.fields);return result;}
export const money=(n:number)=>'৳'+new Intl.NumberFormat('en-BD').format(n);
export const messenger='https://m.me/61590900757648';
export const whatsapp='https://wa.me/8801615048705';
