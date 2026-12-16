import {useEffect,useRef,useState} from 'react';
import {getImageDisplay,type ImageDisplay} from '../../shared/image-display';
import {productImageStyle} from '../lib/image-display';
import type {Product} from '../lib/types';
import './image-display-editor.css';
export function ImageDisplayEditor({product,onChange,previewAspect='4 / 3'}:{product:Pick<Product,'images'|'imageDisplay'>;previewAspect?:string;onChange:(settings:Record<string,ImageDisplay>)=>void}){
 const images=product.images.filter(Boolean);const [selected,setSelected]=useState(images[0]||'');const previous=useRef(images);
 useEffect(()=>{const added=images.filter(src=>!previous.current.includes(src));if(added.length)setSelected(added[added.length-1]);else if(!images.includes(selected))setSelected(images[0]||'');previous.current=images;},[images.join('|'),selected]);
 if(!images.length)return null;
 const src=images.includes(selected)?selected:images[0];const setting=getImageDisplay(product.imageDisplay,src);
 const change=(patch:Partial<ImageDisplay>)=>onChange({...product.imageDisplay,[src]:{...setting,...patch}});
 return <section className="image-display-editor" aria-label="Adjust product photo display">
  <h3>Photo display</h3><p>Choose a photo, then adjust its framing. Changes apply after saving the product.</p>
  <label>Photo to adjust<select value={src} onChange={event=>setSelected(event.target.value)}>{images.map((image,index)=><option key={image} value={image}>Photo {index+1}{index===0?' · Primary':''}</option>)}</select></label>
  <div className="image-framing-layout"><div className="image-framing-preview" style={{aspectRatio:previewAspect}}><img src={src} alt="Live preview of selected product photo" style={productImageStyle(product,src)}/></div><div className="image-framing-controls">
   <label>Display mode<select value={setting.fit} onChange={event=>change({fit:event.target.value as ImageDisplay['fit']})}><option value="cover">Fill frame (crop edges)</option><option value="contain">Show complete image</option></select></label>
   <label>Horizontal position <output>{setting.x}%</output><input type="range" min="0" max="100" value={setting.x} onChange={event=>change({x:Number(event.target.value)})}/></label>
   <label>Vertical position <output>{setting.y}%</output><input type="range" min="0" max="100" value={setting.y} onChange={event=>change({y:Number(event.target.value)})}/></label>
   <button type="button" className="text-link" onClick={()=>change({fit:'cover',x:50,y:50})}>Reset framing</button>
  </div></div>
 </section>;
}
