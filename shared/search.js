const normalize=value=>String(value||'').normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');
export function suggestProducts(products,query,limit=5){
  const words=normalize(query).split(' ').filter(Boolean);
  return products.filter(product=>product.active!==0).map((product,index)=>{
    const name=normalize(product.name),text=normalize([product.name,product.category,product.description].join(' '));
    if(!words.every(word=>text.includes(word)))return null;
    const exact=name===normalize(query)?100:0;
    const prefix=words.length&&name.startsWith(normalize(query))?30:0;
    return {product,index,score:exact+prefix+words.filter(word=>name.includes(word)).length*10};
  }).filter(Boolean).sort((a,b)=>b.score-a.score||a.index-b.index).slice(0,limit).map(item=>item.product);
}
