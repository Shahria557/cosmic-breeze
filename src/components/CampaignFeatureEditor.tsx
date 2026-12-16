import {useState} from 'react';
import {Check,RotateCcw} from 'lucide-react';
import {CAMPAIGN_DEFAULTS,type CampaignChoice} from '../../shared/campaigns';
import {ImageUploader} from './ImageUploader';
import {ImageDisplayEditor} from './ImageDisplayEditor';
type Change={slot:string;image?:string;display?:CampaignChoice['display'];reset?:boolean};
export function CampaignFeatureEditor({banner,saved,busy,onSave}:{banner:typeof CAMPAIGN_DEFAULTS[number];saved?:CampaignChoice;busy:boolean;onSave:(change:Change)=>Promise<boolean>}){
 const [image,setImage]=useState(saved?.image||banner.image);const [display,setDisplay]=useState(saved?.display||{fit:'cover' as const,x:50,y:50});const [uploading,setUploading]=useState(false);
 return <form className="campaign-feature-editor" onSubmit={event=>{event.preventDefault();if(!uploading&&!busy)onSave({slot:banner.slot,image,display});}}>
  <h3>{banner.label}</h3><p>{banner.title} {banner.accent}</p>
  <ImageUploader title="Upload or drop a banner photo" value={image.startsWith('/images/uploads/')?[image]:[]} onChange={images=>{setImage(images[0]||banner.image);setDisplay({fit:'cover',x:50,y:50});}} onBusyChange={setUploading} maxImages={1} replaceSingle/>
  <ImageDisplayEditor product={{images:[image],imageDisplay:{[image]:display}}} onChange={settings=>setDisplay(settings[image])} previewAspect="2 / 1"/>
  <div className="category-feature-actions"><button className="button dark" disabled={busy||uploading}>{uploading?'Uploading…':busy?'Saving…':'Save banner'}<Check size={14}/></button>{saved&&<button type="button" className="text-link" disabled={busy||uploading} onClick={()=>onSave({slot:banner.slot,reset:true})}>Restore original<RotateCcw size={13}/></button>}</div>
 </form>;
}
