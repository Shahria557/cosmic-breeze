import {useEffect,useRef,useState} from 'react';
import {ArrowRight,ArrowUpRight,Search,X} from 'lucide-react';
import {money} from '../lib/api';
import type {Product} from '../lib/types';
import {suggestProducts} from '../../shared/search';
export function StoreSearch({products,route,navigate}:{products:Product[];route:string;navigate:(path:string)=>void}){
  const [query,setQuery]=useState('');const [open,setOpen]=useState(false);const [active,setActive]=useState(-1);const root=useRef<HTMLFormElement>(null);
  const suggestions=suggestProducts(products,query,5);const show=open;
  useEffect(()=>{setOpen(false);setActive(-1);},[route]);
  useEffect(()=>{const outside=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false);};document.addEventListener('pointerdown',outside);return()=>document.removeEventListener('pointerdown',outside);},[]);
  const choose=(path:string)=>{setOpen(false);setActive(-1);navigate(path);};
  return <form className="store-search" ref={root} role="search" onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node))setOpen(false);}} onSubmit={event=>{event.preventDefault();choose('/shop?search='+encodeURIComponent(query.trim()));}}>
    <Search size={18} aria-hidden="true"/>
    <label className="sr-only" htmlFor="store-product-search">Search the collection</label>
    <input id="store-product-search" role="combobox" aria-autocomplete="list" aria-expanded={show} aria-controls="store-search-suggestions" aria-activedescendant={show&&active>=0?'suggestion-'+active:undefined} autoComplete="off" value={query} onFocus={()=>setOpen(true)} onChange={event=>{setQuery(event.target.value);setOpen(true);setActive(-1);}} onKeyDown={event=>{
      if(event.key==='Escape'){setOpen(false);setActive(-1);}
      if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();setOpen(true);setActive(index=>!suggestions.length?-1:index<0?(event.key==='ArrowDown'?0:suggestions.length-1):(index+(event.key==='ArrowDown'?1:-1)+suggestions.length)%suggestions.length);}
      if(event.key==='Enter'&&show&&active>=0&&suggestions[active]){event.preventDefault();choose('/product/'+suggestions[active].id);}
    }} placeholder="Search your next everyday favorite…" maxLength={150}/>
    {query&&<button type="button" className="search-clear" aria-label="Clear search" onClick={()=>{setQuery('');setActive(-1);root.current?.querySelector('input')?.focus();}}><X size={15}/></button>}
    <button type="submit" aria-label="Search products"><ArrowRight size={18}/></button>
    {show&&<div className="store-search-dropdown"><div className="suggestions-heading">{query.trim()?'Suggested finds':'A few favorites to discover'}<span>{query.trim()?'Live results':'Explore the collection'}</span></div><div id="store-search-suggestions" role="listbox" aria-label="Product suggestions">{suggestions.map((product,index)=><button type="button" role="option" aria-selected={active===index} id={'suggestion-'+index} tabIndex={-1} className={'store-search-suggestion '+(active===index?'active':'')} key={product.id} onPointerMove={()=>setActive(index)} onMouseDown={event=>event.preventDefault()} onClick={()=>choose('/product/'+product.id)}><img src={product.image} alt="" width="45" height="45"/><span><strong>{product.name}</strong><small>{product.category} · {product.stock?'In stock':'Sold out'}</small></span><b>{money(product.price)}</b><ArrowUpRight size={14}/></button>)}</div>{!suggestions.length&&<p className="suggestions-empty">No matches yet. Try “lamp”, “buds” or a category.</p>}<div className="suggestion-categories">{['Audio','Smart Home','Wearables'].map(category=><button type="button" key={category} onClick={()=>choose('/shop?category='+encodeURIComponent(category))}>{category==='Smart Home'?'Home & lighting':category}</button>)}</div><button className="suggestions-view-all" type="button" onClick={()=>choose('/shop?search='+encodeURIComponent(query.trim()))}>View {query.trim()?'all results':'the collection'}<ArrowRight size={15}/></button><span className="sr-only" role="status">{suggestions.length} product suggestions</span></div>}
  </form>;
}
