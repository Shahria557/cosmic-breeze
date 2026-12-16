import {useEffect,useRef,useState,type ChangeEvent,type DragEvent} from 'react';
import {ArrowUp,ImagePlus,LoaderCircle,RefreshCw,UploadCloud,X} from 'lucide-react';
import {ApiError} from '../lib/api';
const MAX_SIZE=10*1024*1024;
type Job={id:string;file:File;preview:string;state:'queued'|'uploading'|'failed'|'done';error?:string};
export function ImageUploader({value,onChange,onBusyChange,maxImages=8,replaceSingle=false,title="Product images"}:{value:string[];onChange:(images:string[])=>void;onBusyChange:(busy:boolean)=>void;maxImages?:number;replaceSingle?:boolean;title?:string}){
  const replacing=maxImages===1&&replaceSingle;
  const input=useRef<HTMLInputElement>(null);
  const images=useRef(value.filter(Boolean));
  const change=useRef(onChange);const busyChange=useRef(onBusyChange);
  const queue=useRef(Promise.resolve());const locked=useRef(new Set<string>());const active=useRef(true);const pending=useRef(0);
  const controllers=useRef(new Set<AbortController>());const previews=useRef(new Set<string>());
  const [jobs,setJobs]=useState<Job[]>([]);const [dragging,setDragging]=useState(false);const [error,setError]=useState('');
  useEffect(()=>{images.current=value.filter(Boolean);change.current=onChange;busyChange.current=onBusyChange;},[value,onChange,onBusyChange]);
  useEffect(()=>{active.current=true;return()=>{active.current=false;controllers.current.forEach(c=>c.abort());previews.current.forEach(url=>URL.revokeObjectURL(url));busyChange.current(false);};},[]);
  const update=(id:string,patch:Partial<Job>)=>{if(active.current)setJobs(items=>items.map(item=>item.id===id?{...item,...patch}:item));};
  const run=(job:Job)=>{
    if(locked.current.has(job.id))return;locked.current.add(job.id);
    pending.current++;busyChange.current(true);
    queue.current=queue.current.then(async()=>{
      if(!active.current)return;
      update(job.id,{state:'uploading',error:undefined});
      const controller=new AbortController();controllers.current.add(controller);
      try{
        if(!replacing&&images.current.length>=maxImages)throw new Error(`Use up to ${maxImages} image${maxImages===1?'':'s'}. Remove an image before retrying.`);
        const response=await fetch('/api/admin/uploads',{method:'POST',headers:{'Content-Type':job.file.type==='image/jpg'?'image/jpeg':job.file.type},body:job.file,signal:controller.signal});
        const result=await response.json();if(!response.ok)throw new ApiError(result.error||'Upload failed. Please try again.');
        if(active.current){const next=replacing?[result.url]:[...images.current,result.url];images.current=next;change.current(next);update(job.id,{state:'done'});URL.revokeObjectURL(job.preview);previews.current.delete(job.preview);}
      }catch(err){if(active.current)update(job.id,{state:'failed',error:(err as Error).message});}
      finally{controllers.current.delete(controller);locked.current.delete(job.id);pending.current--;if(active.current&&pending.current===0)busyChange.current(false);}
    });
  };
  const select=(files:File[])=>{
    setError('');const accepted:Job[]=[];let remaining=(replacing?1:maxImages-images.current.length)-pending.current;
    for(const file of files){
      if(remaining<=0){setError(`Use up to ${maxImages} image${maxImages===1?'':'s'}.`);break;}
      if(!['image/jpeg','image/jpg','image/png','image/webp'].includes(file.type)){setError('Choose JPG, PNG or WebP images.');continue;}
      if(file.size>MAX_SIZE){setError('Each image must be smaller than 10 MB.');continue;}
      if(!file.size){setError('This image is empty. Please choose another file.');continue;}
      const preview=URL.createObjectURL(file);previews.current.add(preview);accepted.push({id:crypto.randomUUID(),file,preview,state:'queued'});remaining--;
    }
    setJobs(items=>[...items,...accepted]);accepted.forEach(run);
  };
  const picked=(e:ChangeEvent<HTMLInputElement>)=>{select(Array.from(e.target.files||[]));e.target.value='';};
  const dropped=(e:DragEvent<HTMLDivElement>)=>{e.preventDefault();setDragging(false);select(Array.from(e.dataTransfer.files));};
  const remove=(index:number)=>{const next=images.current.filter((_,i)=>i!==index);images.current=next;change.current(next);};
  const primary=(index:number)=>{const next=[images.current[index],...images.current.filter((_,i)=>i!==index)];images.current=next;change.current(next);};
  return <div className="product-image-manager">
    <div className="image-manager-title"><strong>{title}</strong><span>{value.filter(Boolean).length} / {maxImages}</span></div>
    <div className={'image-dropzone '+(dragging?'dragging':'')} onDragOver={e=>{e.preventDefault();setDragging(true);}} onDragLeave={e=>{if(!(e.relatedTarget instanceof Node)||!e.currentTarget.contains(e.relatedTarget))setDragging(false);}} onDrop={dropped} aria-label="Drop product images here">
      <UploadCloud size={24}/><div className="image-dropzone-copy"><h3>Drop images here</h3><p>or choose from your device</p></div><button className="button outline" type="button" onClick={()=>input.current?.click()} disabled={replacing?pending.current>0:value.filter(Boolean).length+pending.current>=maxImages}><ImagePlus size={16}/>{maxImages===1?(value.length?'Replace image':'Choose image'):'Choose images'}</button><input ref={input} className="sr-only" tabIndex={-1} type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" multiple={maxImages>1} onChange={picked}/><small>JPG, PNG or WebP · Up to 10 MB per image</small>
    </div>
    {error&&<p className="field-error" role="alert">{error}</p>}
    {value.filter(Boolean).length>0&&<div className="uploaded-image-grid">{value.filter(Boolean).map((url,index)=><div className="uploaded-image" key={url+index}><img src={url} alt={'Product image '+(index+1)}/><button type="button" className="remove-image" aria-label={'Remove image '+(index+1)} onClick={()=>remove(index)}><X size={13}/></button>{index===0?<span className="primary-image-label">Primary</span>:<button type="button" className="make-primary" onClick={()=>primary(index)}><ArrowUp size={11}/>Make primary</button>}</div>)}</div>}
    {jobs.some(job=>job.state!=='done')&&<div className="upload-jobs" aria-live="polite">{jobs.filter(job=>job.state!=='done').map(job=><div className={'upload-job '+(job.state==='failed'?'failed':'')} key={job.id}><img src={job.preview} alt=""/><div><strong>{job.file.name}</strong><small>{job.state==='failed'?job.error:job.state==='queued'?'Queued for upload':'Uploading…'}</small></div>{job.state==='failed'?<button type="button" className="icon-btn" aria-label={'Retry upload of '+job.file.name} onClick={()=>{update(job.id,{state:'queued'});run(job);}}><RefreshCw size={15}/></button>:<LoaderCircle className="spin" size={17}/>}</div>)}</div>}
  </div>;
}
