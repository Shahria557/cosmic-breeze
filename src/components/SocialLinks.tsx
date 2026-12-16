import {messenger,whatsapp} from '../lib/api';
export const socials=[
  {name:'Facebook',icon:'facebook',href:'https://www.facebook.com/61590900757648'},
  {name:'Instagram',icon:'instagram',href:'https://www.instagram.com/cosmic_breeze_bd/'},
  {name:'WhatsApp',icon:'whatsapp',href:whatsapp},
];
export function SocialLinks({hero=false}:{hero?:boolean}){return <div className={'brand-socials '+(hero?'hero-socials':'')} aria-label="Follow Cosmic Breeze">{hero&&<span>A little closer.</span>}<div>{socials.map(social=><a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={'Cosmic Breeze on '+social.name} title={social.name}><img src={'/brand/'+social.icon+'.svg'} alt="" width="18" height="18"/></a>)}{hero&&<a className="hero-messenger" aria-label="Chat with Cosmic Breeze on Messenger" href={messenger} target="_blank" rel="noopener noreferrer"><img src="/brand/messenger.svg" alt="" width="17" height="17"/><span>Let’s chat</span></a>}</div></div>}
