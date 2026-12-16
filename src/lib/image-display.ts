import type {CSSProperties} from 'react';
import {getImageDisplay} from '../../shared/image-display';
import type {Product} from './types';
export function productImageStyle(product:Pick<Product,'imageDisplay'>|undefined,src:string):CSSProperties{
 const setting=getImageDisplay(product?.imageDisplay,src);
 return {objectFit:setting.fit,objectPosition:`${setting.x}% ${setting.y}%`};
}
