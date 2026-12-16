export const CAMPAIGN_DEFAULTS=[
 {slot:'audio',label:'Audio promo banner',image:'/images/external-10.webp',alt:'Portable speaker for everyday listening',href:'/shop?category=Audio',eyebrow:'THE SOUND EDIT',title:'Your sound.',accent:'Your little escape.',link:'Discover audio'},
 {slot:'home',label:'Home promo banner',image:'/images/retro-night.webp',alt:'A warm retro lamp in a thoughtfully styled room',href:'/shop?category=Smart%20Home',eyebrow:'HOME, THOUGHTFULLY CURATED',title:'Slow down.',accent:'Set the mood.',link:'Make yourself at home'},
];
export function resolveCampaigns(saved={}){return CAMPAIGN_DEFAULTS.map(banner=>({...banner,image:saved[banner.slot]?.image||banner.image,display:saved[banner.slot]?.display||{fit:'cover',x:50,y:50}}));}
