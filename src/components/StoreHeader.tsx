import {useEffect,useRef,useState} from 'react';
import {ArrowRight,BookOpen,Headphones,Heart,LampDesk,Menu,MessageCircle,ShoppingCart,Sparkles,Truck,UserRound,Watch,X,Clock} from 'lucide-react';
import {Brand} from './UI';
import {ThemeToggle} from './ThemeToggle';
import {StoreSearch} from './StoreSearch';
import type {Product} from '../lib/types';
import {messenger} from '../lib/api';
const links=[
  {label:'Shop all',icon:ShoppingCart,href:'/shop'},
  {label:'Audio & tech',icon:Headphones,href:'/shop?category=Audio'},
  {label:'Home & lighting',icon:LampDesk,href:'/shop?category=Smart%20Home'},
  {label:'Wearables',icon:Watch,href:'/shop?category=Wearables'},
  {label:'Lifestyle',icon:Sparkles,href:'/shop?category=Lifestyle'},
  {label:'New arrivals',icon:Clock,href:'/shop?sort=new'},
  {label:'Our story',icon:BookOpen,href:'/about'},
];
export function StoreHeader({route,count,wishlistCount,onBag,navigate,products}:{products:Product[];route:string;count:number;wishlistCount:number;onBag:()=>void;navigate:(path:string)=>void}){
  const [mobile,setMobile]=useState(false);const header=useRef<HTMLElement>(null);
  useEffect(()=>setMobile(false),[route]);
  useEffect(()=>{if(!mobile)return;const close=(e:KeyboardEvent)=>{if(e.key==='Escape')setMobile(false);};const outside=(e:PointerEvent)=>{if(e.target instanceof Node&&!header.current?.contains(e.target))setMobile(false);};document.addEventListener('keydown',close);document.addEventListener('pointerdown',outside);return()=>{document.removeEventListener('keydown',close);document.removeEventListener('pointerdown',outside);};},[mobile]);
  return <>
    <div className="store-announcement"><div className="wrap"><span>Thoughtful finds. Delivered across Bangladesh.</span><span>Free delivery on orders ৳3,000+ <ArrowRight size={13}/></span><a href={messenger} target="_blank" rel="noreferrer">Let’s talk<MessageCircle size={13}/></a></div></div>
    <header className="store-header" ref={header}>
      <div className="wrap store-header-inner">
        <button className="icon-btn store-menu-toggle" aria-label={mobile?'Close navigation':'Open navigation'} aria-expanded={mobile} aria-controls="store-navigation" onClick={()=>setMobile(!mobile)}>{mobile?<X size={22}/>:<Menu size={22}/>}</button>
        <Brand/>
        <StoreSearch products={products} route={route} navigate={navigate}/>
        <div className="store-header-actions"><ThemeToggle/>
          <a className="icon-btn store-account" href="/account" aria-label="My account"><UserRound size={21}/><span>Account</span></a>
          <a className="icon-btn" href="/wishlist" aria-label={'Wishlist, '+wishlistCount+' saved items'}><Heart size={21}/>{wishlistCount>0&&<span className="bubble light">{wishlistCount}</span>}</a>
          <button className="icon-btn" aria-label={'Shopping cart, '+count+' items'} onClick={onBag}><ShoppingCart size={20}/><span className="bubble">{count}</span></button>
        </div>
      </div>
      <div className={'store-nav-rail '+(mobile?'menu-open':'')}>
        <div className="wrap store-nav-inner">
          <nav id="store-navigation" className="store-navigation" aria-label="Main navigation">
            {links.map(link=><a key={link.label} href={link.href} className={route===link.href?'active':''} aria-current={route===link.href?'page':undefined} onClick={()=>setMobile(false)}><link.icon className="store-menu-icon" size={17}/><span>{link.label}</span></a>)}
            <a className="store-mobile-account" href="/account" onClick={()=>setMobile(false)}><UserRound className="store-menu-icon" size={17}/><span>My account</span></a>
          </nav>
          <a className="store-delivery-note" href="/policy/shipping"><Truck size={16}/>A little lovely, nationwide</a>
        </div>
      </div>
    </header>
  </>;
}
