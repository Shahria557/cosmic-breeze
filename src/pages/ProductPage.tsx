import {productImageStyle} from '../lib/image-display';
import {useEffect,useState,type ReactNode} from 'react';
import {ArrowRight,ArrowUpRight,ChevronLeft,ChevronRight,Heart,MessageCircle,Plus,ShieldCheck,ShoppingCart,Truck} from 'lucide-react';
import {Empty,Qty,SectionHead,Skeleton} from '../components/UI';
import {balanceCategories} from '../../shared/merchandising';
import {messenger,money,whatsapp} from '../lib/api';
import type {Product} from '../lib/types';
type Props={product:Product|undefined;loading:boolean;saved:boolean;toggle:()=>void;add:(product:Product,color:string,qty:number)=>boolean;related:Product[];renderCard:(product:Product)=>ReactNode;navigate:(path:string)=>void};
export function ProductPage({product:p,loading,saved,toggle,add,related,renderCard,navigate}:Props){
  const [image,setImage]=useState(0);const [color,setColor]=useState('');const [qty,setQty]=useState(1);
  useEffect(()=>{setImage(0);setColor(p?.colors[0]?.name||'');setQty(1);},[p?.id]);
  useEffect(()=>{if(p)setQty(current=>Math.min(current,Math.max(1,p.stock)));},[p?.stock]);
  if(loading)return <div className="wrap section"><Skeleton/></div>;
  if(!p)return <Empty type="search" title="This find is no longer here." description="Explore the collection for something else you’ll love."/>;
  const subtotal=p.price*qty;
  const suggestions=balanceCategories(related.filter(product=>product.id!==p.id),4);
  return <div className="wrap product-page product-page-refined">
    <div className="breadcrumb"><a href="/">Home</a><ChevronRight size={12}/><a href={'/shop?category='+encodeURIComponent(p.category)}>{p.category}</a><ChevronRight size={12}/><span>{p.name}</span></div>
    <div className="product-detail">
      <div className="gallery">
        <div className="gallery-heading"><span>Product images</span><span>{image+1} / {p.images.length}</span></div>
        <div className="gallery-main"><img style={productImageStyle(p,p.images[image])} src={p.images[image]} alt={p.name+', image '+(image+1)} width="700" height="700" fetchPriority="high"/>{p.images.length>1&&<><button className="gallery-prev icon-btn" onClick={()=>setImage((image+p.images.length-1)%p.images.length)} aria-label="Previous product photo"><ChevronLeft size={21}/></button><button className="gallery-next icon-btn" onClick={()=>setImage((image+1)%p.images.length)} aria-label="Next product photo"><ChevronRight size={21}/></button></>}</div>
        <div className="thumbnails">{p.images.map((src,index)=><button key={src} className={image===index?'selected':''} onClick={()=>setImage(index)} aria-label={'View product photo '+(index+1)} aria-pressed={image===index}><img style={productImageStyle(p,src)} src={src} alt="" loading="lazy" width="80" height="80"/></button>)}</div>
        <div className="gallery-assurance"><span><ShieldCheck size={16}/>Warranty confirmed before dispatch</span><span><Truck size={17}/>Nationwide delivery</span></div>
      </div>
      <div className="product-info">
        <div className="eyebrow">{p.category}{p.badge?' / '+p.badge:''}</div><h1>{p.name}</h1>
        <div className="detail-rating"><span className="stars" aria-label={'Rated '+p.rating+' out of 5'}>★★★★★</span><strong>{p.rating.toFixed(1)}</strong><a href="#product-reviews" onClick={event=>{event.preventDefault();document.getElementById('product-more')?.setAttribute('open','');document.getElementById('product-reviews')?.scrollIntoView({behavior:'smooth'});}}>{p.reviews} store ratings</a></div>
        <section className="product-overview" aria-labelledby="product-details-heading"><h2 id="product-details-heading">Product details</h2><p>{p.description}</p></section>
        <section className="product-order-box" aria-labelledby="product-order-heading">
          <div className="product-order-heading"><h2 id="product-order-heading">Order details</h2><span className={'order-stock '+(!p.stock?'sold-out':'')}>{p.stock?(p.stock<6?`Only ${p.stock} left`:'In stock'):'Sold out'}</span></div>
          <div className="detail-price"><strong>{money(p.price)}</strong>{p.oldPrice&&<><del>{money(p.oldPrice)}</del><span>Save {money(p.oldPrice-p.price)}</span></>}</div>
          <div className="color-select"><p>Color: <strong>{color}</strong></p><div>{p.colors.map(item=><button key={item.name} className={color===item.name?'selected':''} aria-label={'Select '+item.name} aria-pressed={color===item.name} onClick={()=>setColor(item.name)}><span style={{background:item.hex}}/>{item.name}</button>)}</div></div>
          <div className="product-quantity-row"><span>Quantity</span><Qty qty={qty} max={Math.min(20,p.stock)} onChange={setQty}/><button className={'icon-btn detail-heart '+(saved?'saved':'')} onClick={toggle} aria-label={saved?'Remove from wishlist':'Save to wishlist'} aria-pressed={saved}><Heart size={19} fill={saved?'currentColor':'none'}/></button></div>
          <dl className="product-order-totals"><div><dt>Item subtotal <small>({qty} {qty===1?'item':'items'})</small></dt><dd aria-live="polite">{money(subtotal)}</dd></div><div><dt>Delivery</dt><dd>{p.tags.includes('Free Delivery')||subtotal>=3000?'Free delivery':'Calculated at checkout'}</dd></div></dl>
          <div className="product-order-actions"><button className="button dark full" disabled={!p.stock} onClick={()=>add(p,color,qty)}><ShoppingCart size={17}/>Add to Cart</button><button className="button outline full" disabled={!p.stock} onClick={()=>{if(add(p,color,qty))navigate('/checkout');}}>Buy now<ArrowRight size={17}/></button></div>
          <p className="product-cod-note"><ShoppingCart size={13}/>Cash on delivery available</p>
        </section>
        <a className="text-link product-question" href={whatsapp+'?text='+encodeURIComponent('Hi Cosmic Breeze! I’d like to know more about '+p.name+' in '+color+'.')} target="_blank" rel="noreferrer">Ask about this product<MessageCircle size={16}/></a>
        <details className="product-delivery-details"><summary>Delivery, warranty & exchanges<Plus size={16}/></summary><p>Delivery is ৳80 within Dhaka and ৳130 outside Dhaka. Orders of ৳3,000+ qualify for free delivery. Our team confirms specifications and applicable warranty before dispatch. Contact us with your order number for exchange support.</p></details>
      </div>
    </div>
    <div className="mobile-purchase-bar"><div><small>{color} · {qty} {qty===1?'item':'items'}</small><strong>{money(subtotal)}</strong></div><button className="button dark" disabled={!p.stock} onClick={()=>add(p,color,qty)}><ShoppingCart size={17}/>{p.stock?'Add to Cart':'Sold out'}</button></div>
    <details id="product-more" className="product-more"><summary>Customer ratings & related finds<Plus size={17}/></summary><section id="product-reviews" className="section ratings-section"><div><div className="eyebrow">FROM THE ORIGINAL STORE</div><h2>A little customer love.</h2><p>Product rating carried over from the original Cosmic Breeze catalog.</p></div><div><strong>{p.rating.toFixed(1)}</strong><span className="stars">★★★★★</span><small>Based on {p.reviews} catalog ratings</small><a className="text-link" href={messenger} target="_blank" rel="noreferrer">Share feedback with our team<ArrowUpRight size={15}/></a></div></section>
    {suggestions.length>0&&<section className="section"><SectionHead eyebrow="GOOD COMPANY" title="You might love these, too."/><div className="product-grid">{suggestions.map(renderCard)}</div></section>}</details>
  </div>;
}
