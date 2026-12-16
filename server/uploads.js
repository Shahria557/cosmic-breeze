import {AppError} from './domain.js';
export const MAX_IMAGE_BYTES=10*1024*1024;
export async function readImageBody(request){
  const declared=Number(request.headers.get('content-length'));
  if(declared>MAX_IMAGE_BYTES)throw new AppError('Choose an image smaller than 10 MB.',413);
  if(!request.body)throw new AppError('Choose an image to upload.');
  const reader=request.body.getReader();const chunks=[];let size=0;
  while(true){const part=await reader.read();if(part.done)break;size+=part.value.byteLength;if(size>MAX_IMAGE_BYTES){await reader.cancel();throw new AppError('Choose an image smaller than 10 MB.',413);}chunks.push(part.value);}
  const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
  return bytes;
}
export function identifyImage(bytes,type){
  const mime=type?.split(';')[0].trim().toLowerCase().replace('image/jpg','image/jpeg');
  let detected=null;
  if(bytes.length>=12&&bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff)detected={type:'image/jpeg',extension:'jpg'};
  else if(bytes.length>=24&&[137,80,78,71,13,10,26,10].every((n,i)=>bytes[i]===n))detected={type:'image/png',extension:'png'};
  else if(bytes.length>=16&&String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP')detected={type:'image/webp',extension:'webp'};
  if(!detected||detected.type!==mime)throw new AppError('Choose a valid JPG, PNG or WebP image. SVG and other file types are not accepted.',415);
  return detected;
}
export async function uploadProductImage(request,env,userId){
  if(!env.BUCKET)throw new AppError('Image storage is not configured. Please try again after deployment.',503);
  const bytes=await readImageBody(request);const image=identifyImage(bytes,request.headers.get('content-type'));
  const key=crypto.randomUUID()+'.'+image.extension;
  await env.BUCKET.put('products/'+key,bytes,{httpMetadata:{contentType:image.type,cacheControl:'public, max-age=31536000, immutable'},customMetadata:{uploadedBy:userId}});
  return{url:'/images/uploads/'+key,type:image.type,size:bytes.length};
}
export async function serveProductImage(url,env){
  const file=url.pathname.slice('/images/uploads/'.length);
  if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.(jpg|png|webp)$/.test(file)||!env.BUCKET)return new Response('Image not found',{status:404});
  const object=await env.BUCKET.get('products/'+file);
  if(!object)return new Response('Image not found',{status:404});
  return new Response(object.body,{headers:{'Content-Type':object.httpMetadata?.contentType||'application/octet-stream','Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'",...(object.httpEtag?{'ETag':object.httpEtag}:{})}});
}
