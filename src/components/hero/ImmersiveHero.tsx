import {productImageStyle} from '../../lib/image-display';
import {useEffect,useRef,useState,type PointerEvent} from 'react';
import {ArrowRight,ArrowUpRight,Check,Pause,Play} from 'lucide-react';
import {SocialLinks} from '../SocialLinks';
import type {Product} from '../../lib/types';
import './hero.css';
import {resolveHeroFeatures,type HeroChoice} from '../../../shared/hero';
export function ImmersiveHero({products,saved={}}:{products:Product[];saved?:Record<string,HeroChoice>}){
 const stage=useRef<HTMLDivElement>(null);const frame=useRef(0);const [motion,setMotion]=useState(true);const [reduced,setReduced]=useState(false);
 const reset=()=>{cancelAnimationFrame(frame.current);frame.current=0;stage.current?.style.setProperty('--scene-x','0deg');stage.current?.style.setProperty('--scene-y','0deg');};
 useEffect(()=>{const media=window.matchMedia('(prefers-reduced-motion: reduce)');const sync=()=>{setReduced(media.matches);reset();};sync();media.addEventListener('change',sync);return()=>{media.removeEventListener('change',sync);cancelAnimationFrame(frame.current);};},[]);
 const move=(event:PointerEvent<HTMLDivElement>)=>{
  if(!motion||reduced||event.pointerType!=='mouse')return;
  const bounds=event.currentTarget.getBoundingClientRect();const x=Math.max(-1,Math.min(1,2*(event.clientX-bounds.left)/bounds.width-1));const y=Math.max(-1,Math.min(1,2*(event.clientY-bounds.top)/bounds.height-1));
  cancelAnimationFrame(frame.current);frame.current=requestAnimationFrame(()=>{stage.current?.style.setProperty('--scene-x',(-y*4).toFixed(2)+'deg');stage.current?.style.setProperty('--scene-y',(x*6).toFixed(2)+'deg');frame.current=0;});
 };
 return <section className="photo-hero wrap" aria-labelledby="photo-hero-title"><div className="photo-hero-panel">
  <div className="photo-hero-copy"><div className="photo-hero-eyebrow"><i/>THE ART OF EVERYDAY LIVING</div><h1 id="photo-hero-title">Good things.<br/><em>For every day.</em></h1><p><span className="hero-description-full">Audio, home, wearables, and little lifestyle upgrades. Thoughtful finds that make your world a little more you.</span><span className="hero-description-short">Thoughtful finds for your everyday.</span></p><div className="photo-hero-actions"><a className="photo-hero-primary" href="/shop"><span className="hero-cta-full">Discover the collection</span><span className="hero-cta-short">Shop collection</span><ArrowUpRight size={18}/></a><a className="photo-hero-secondary" href="/shop?sort=new">What’s new<ArrowRight size={16}/></a></div><div className="photo-hero-trust"><span><Check size={14}/>Cash on delivery</span><span><Check size={14}/>Across Bangladesh</span></div><SocialLinks hero/></div>
  <div className="photo-hero-visual" data-motion={motion&&!reduced?'on':'off'} onPointerMove={move} onPointerLeave={reset}>
   <div className="photo-hero-visual-head"><span>THE EVERYDAY EDIT</span>{!reduced&&<button className="photo-motion-control" aria-label={motion?'Pause product motion':'Play product motion'} aria-pressed={!motion} onClick={()=>{reset();setMotion(!motion);}}>{motion?<Pause size={12}/>:<Play size={12}/>}<span>{motion?'Pause motion':'Play motion'}</span></button>}</div>
   <div className="photo-hero-stage" ref={stage}>{resolveHeroFeatures(products,saved).map(feature=><div className={'photo-hero-float photo-hero-'+feature.slot} key={feature.slot}><a className="photo-hero-card" href={feature.productId?'/product/'+feature.productId:feature.category?'/shop?category='+encodeURIComponent(feature.category):'/shop'} aria-label={'Explore '+feature.name}><img style={productImageStyle(products.find(product=>product.id===feature.productId),feature.image)} src={feature.image} alt={feature.name} width="700" height="700" fetchPriority={feature.slot==='audio'?'high':'auto'} draggable={false}/></a></div>)}</div>
  </div>
 </div></section>;
}
