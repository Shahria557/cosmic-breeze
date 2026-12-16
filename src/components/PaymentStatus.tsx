import {useState} from 'react';
import {ArrowUpRight,RefreshCw} from 'lucide-react';
import {api} from '../lib/api';
import type {Order} from '../lib/types';
export function PaymentStatus({order,onUpdate}:{order:Order;onUpdate:(order:Order)=>void}){
 const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [checkout,setCheckout]=useState('');
 return <div className="payment-status-actions"><button className="button outline full" disabled={busy} onClick={async()=>{setBusy(true);setError('');try{const result=await api<{order:Order;checkoutUrl:string|null}>('payments/status','POST',{orderId:order.id,token:localStorage.getItem('cb-order-'+order.id)});onUpdate(result.order);setCheckout(result.checkoutUrl||'');if(result.order.status==='awaiting_payment')setError('Payment has not been confirmed yet. If you already paid, wait a moment and check again.');}catch(error){setError((error as Error).message);}finally{setBusy(false);}}}>{busy?'Checking payment…':'Check payment status'}<RefreshCw size={15}/></button>{checkout&&order.status==='awaiting_payment'&&<a href={checkout} className="button dark full">Continue secure payment<ArrowUpRight size={16}/></a>}{error&&<p role="status">{error}</p>}</div>;
}
