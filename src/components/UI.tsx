import {productImageStyle} from '../lib/image-display';
import {useEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react';
import {X,ArrowRight,ShoppingCart,Heart,Minus,Plus,Sparkles} from 'lucide-react';
import {money} from '../lib/api';import type {Product} from '../lib/types';
export function Brand(){return <a className="brand" href="/" aria-label="Cosmic Breeze home"><img className="brand-logo" src="/brand/cosmic-breeze.png" alt="" width="44" height="44"/><span>cosmic<span className="brand-light">breeze</span></span></a>}
export function Modal({children,onClose,title,drawer=false,className=''}:{children:ReactNode;onClose:()=>void;title:string;drawer?:boolean;className?:string}){const ref=useRef<HTMLDivElement>(null);useEffect(()=>{const prev=document.activeElement as HTMLElement;const style=document.body.style.overflow;document.body.style.overflow='hidden';ref.current?.querySelector<HTMLElement>('button,a,input,select')?.focus();function key(e:KeyboardEvent){if(e.key==='Escape')onClose();if(e.key==='Tab'){const els=ref.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea,[tabindex="0"]');if(!els?.length)return;const first=els[0],last=els[els.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}}document.addEventListener('keydown',key);return()=>{document.body.style.overflow=style;document.removeEventListener('keydown',key);prev?.focus();};},[onClose]);return <div className={'overlay '+(drawer?'drawer-overlay':'')} onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><div ref={ref} className={(drawer?'drawer':'modal')+(className?' '+className:'')} role="dialog" aria-modal="true" aria-label={title}><div className="modal-head"><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close dialog"><X size={22}/></button></div>{children}</div></div>}
export function Qty({qty,onChange,max=20}:{qty:number;onChange:(n:number)=>void;max?:number}){return <div className="qty"><button aria-label="Decrease quantity" disabled={qty<=1} onClick={()=>onChange(qty-1)}><Minus size={14}/></button><span aria-live="polite">{qty}</span><button aria-label="Increase quantity" disabled={qty>=max} onClick={()=>onChange(qty+1)}><Plus size={14}/></button></div>}
export function ProductCard({p,saved,toggle,add}:{p:Product;saved:boolean;toggle:()=>void;add:(color:string)=>void}){
  const [selectedColor,setSelectedColor]=useState(p.colors[0]?.name||'');
  useEffect(()=>{if(!p.colors.some(c=>c.name===selectedColor))setSelectedColor(p.colors[0]?.name||'');},[p.colors,selectedColor]);
  const off=p.oldPrice?Math.round((1-p.price/p.oldPrice)*100):0;
  const alternate=[...p.images].reverse().find(src=>src!==p.image&&!/poster|mini\.webp/.test(src));
  return <article className="product-card">
    <div className="product-photo">
      <a href={'/product/'+p.id} tabIndex={-1} aria-label={'View '+p.name}>
        <img className="card-primary-image" style={productImageStyle(p,p.image)} src={p.image} alt={p.name} loading="lazy" width="600" height="720"/>
        {alternate&&<img className="card-alternate-image" style={productImageStyle(p,alternate)} src={alternate} alt="" aria-hidden="true" loading="lazy" width="600" height="720"/>}
      </a>
      <div className="product-labels">{p.badge&&<span className={'tag '+(p.badge==='New'?'blue':'')}>{p.badge==='Best Seller'?'Bestseller':p.badge}</span>}{!p.stock&&<span className="tag">Sold out</span>}</div>
      <button className={'wish-btn '+(saved?'saved':'')} aria-label={(saved?'Remove ':'Save ')+p.name+(saved?' from wishlist':' to wishlist')} aria-pressed={saved} onClick={toggle}><Heart size={18} fill={saved?'currentColor':'none'}/></button>
    </div>
    <div className="product-meta"><span>{p.category==='Fan'?'Fans & cooling':p.category==='Smart Home'?'Home & lighting':p.category}</span><span className="rating"><span>★</span> {p.rating.toFixed(1)} <small>({p.reviews})</small></span></div>
    <a className="product-name" href={'/product/'+p.id}>{p.name}</a>
    <div className="product-bottom"><div className="prices"><strong>{money(p.price)}</strong>{p.oldPrice&&<del>{money(p.oldPrice)}</del>}{off>0&&<small>Save {off}%</small>}</div></div>
    <div className="card-color-row"><div className="mini-colors" role="group" aria-label={'Choose a color for '+p.name}>{p.colors.map(c=><button style={{'--swatch':c.hex} as CSSProperties} className={selectedColor===c.name?'selected':''} aria-label={c.name} aria-pressed={selectedColor===c.name} title={c.name} key={c.name} onClick={()=>setSelectedColor(c.name)}><span/></button>)}</div><span>{selectedColor}</span></div>
    <button type="button" className="card-add-to-cart" disabled={!p.stock} onClick={()=>add(selectedColor)} aria-label={'Add '+p.name+' in '+selectedColor+' to cart'}><ShoppingCart size={16}/><span>{p.stock?'Add to Cart':'Out of stock'}</span></button>
  </article>;
}
export function SectionHead({eyebrow,title,description,link='/shop',linkText='Explore the collection'}:{eyebrow?:string;title:string;description?:string;link?:string;linkText?:string}){return <div className="section-head"><div>{eyebrow&&<div className="eyebrow">{eyebrow}</div>}<h2>{title}</h2>{description&&<p>{description}</p>}</div>{link&&<a className="text-link" href={link}>{linkText}<ArrowRight size={17}/></a>}</div>}
export function Empty({type,title,description}:{type:'bag'|'wishlist'|'search';title:string;description:string}){return <div className="empty"><div className="empty-icon">{type==='bag'?<ShoppingCart/>:type==='wishlist'?<Heart/>:<Sparkles/>}</div><h2>{title}</h2><p>{description}</p><a className="button dark" href="/shop">Find your next favorite <ArrowRight size={17}/></a></div>}
export function Skeleton(){return <div className="product-grid">{[1,2,3,4].map(x=><div key={x} className="skeleton-card"><div/><span/><span/></div>)}</div>}
