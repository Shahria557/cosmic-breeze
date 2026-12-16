import {AppError,clean} from './domain.js';
export async function categoryFeatures(db){const rows=await db.prepare('SELECT category,product_id,image FROM category_features').all();return Object.fromEntries(rows.results.map(row=>[row.category,{productId:row.product_id,image:row.image}]));}
export async function saveCategoryFeature(db,data,products,bucket){
 const category=clean(data.category,60);if(!category||!await db.prepare('SELECT name FROM categories WHERE name=?').bind(category).first())throw new AppError('Choose an existing category.');
 if(!data.productId&&!data.image){await db.prepare('DELETE FROM category_features WHERE category=?').bind(category).run();return;}
 const product=products.find(item=>item.id===data.productId&&item.active&&item.category===category);if(data.productId&&!product)throw new AppError('Choose an active product from this category.');
 const image=data.image||product?.image;if(!product?.images.includes(image)){if(typeof image!=='string'||!/^\/images\/uploads\/[a-f0-9-]{36}\.(jpg|png|webp)$/.test(image)||!bucket||!await bucket.get('products/'+image.slice('/images/uploads/'.length)))throw new AppError('Choose a gallery photo or upload an image from your device.');}
 await db.prepare('INSERT INTO category_features(category,product_id,image) VALUES(?,?,?) ON CONFLICT(category) DO UPDATE SET product_id=excluded.product_id,image=excluded.image').bind(category,product?.id||'',image).run();
}
