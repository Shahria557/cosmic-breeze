import {AppError} from './domain.js';
export const ORDER_FILTERS=['all','pending','confirmed','shipped','delivered','cancelled','awaiting_payment','payment_review','refunded','refund_pending'];
export async function listAdminOrders(db,url,publicOrder){
  const status=url.searchParams.get('status')||'all';
  const offset=Number(url.searchParams.get('offset')||0);
  if(!ORDER_FILTERS.includes(status))throw new AppError('Choose a valid order status.');
  if(!Number.isInteger(offset)||offset<0||offset>10000)throw new AppError('Invalid order page.');
  const summary=await db.prepare('SELECT status,COUNT(*) AS count FROM orders GROUP BY status').all();
  const counts={all:0};for(const row of summary.results){counts[row.status]=Number(row.count);counts.all+=Number(row.count);}
  const statement=status==='all'?db.prepare('SELECT * FROM orders ORDER BY created DESC,id DESC LIMIT 50 OFFSET ?').bind(offset):db.prepare('SELECT * FROM orders WHERE status=? ORDER BY created DESC,id DESC LIMIT 50 OFFSET ?').bind(status,offset);
  const result=await statement.all();const filteredTotal=counts[status]||0;
  return{orders:result.results.map(publicOrder),total:counts.all,awaitingAction:counts.pending||0,counts,filteredTotal,status,offset,nextOffset:offset+result.results.length<filteredTotal?offset+result.results.length:null};
}
