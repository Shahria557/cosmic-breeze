import {sqliteTable,text,integer,check} from 'drizzle-orm/sqlite-core';
import {sql} from 'drizzle-orm';
export const products=sqliteTable('products',{id:text('id').primaryKey(),data:text('data').notNull(),stock:integer('stock').notNull(),active:integer('active').notNull().default(1)},t=>[check('stock_nonnegative',sql`${t.stock} >= 0`)]);
export const categories=sqliteTable('categories',{name:text('name').primaryKey()});
export const orders=sqliteTable('orders',{id:text('id').primaryKey(),userId:text('user_id'),token:text('token').notNull(),idempotency:text('idempotency').notNull().unique(),customer:text('customer').notNull(),items:text('items').notNull(),subtotal:integer('subtotal').notNull(),shipping:integer('shipping').notNull(),total:integer('total').notNull(),discount:integer('discount').notNull().default(0),couponCode:text('coupon_code'),status:text('status').notNull().default('pending'),payment:text('payment').notNull().default('cod'),paymentRef:text('payment_ref'),created:text('created').notNull()});
export const profiles=sqliteTable('profiles',{userId:text('user_id').primaryKey(),data:text('data').notNull()});
export const wishlists=sqliteTable('wishlists',{userId:text('user_id').primaryKey(),items:text('items').notNull()});
export const subscribers=sqliteTable('subscribers',{email:text('email').primaryKey(),created:text('created').notNull()});
export const events=sqliteTable('payment_events',{id:text('id').primaryKey(),created:text('created').notNull()});
export const customers=sqliteTable('customers',{phone:text('phone').primaryKey(),note:text('note').notNull().default(''),blocked:integer('blocked').notNull().default(0)});

export const rateLimits=sqliteTable('rate_limits',{key:text('key').primaryKey(),count:integer('count').notNull(),expires:integer('expires').notNull()});

export const adminCredentials=sqliteTable('admin_credentials',{email:text('email').primaryKey(),loginEmail:text('login_email').unique(),salt:text('salt').notNull(),passwordHash:text('password_hash').notNull(),iterations:integer('iterations').notNull().default(100000),version:integer('version').notNull().default(1),created:text('created').notNull()});
export const adminSessions=sqliteTable('admin_sessions',{tokenHash:text('token_hash').primaryKey(),email:text('email').notNull(),userId:text('user_id').notNull(),expires:integer('expires').notNull(),credentialVersion:integer('credential_version').notNull()});
export const categoryFeatures=sqliteTable('category_features',{category:text('category').primaryKey(),productId:text('product_id').notNull(),image:text('image').notNull()});
export const gatewaySessions=sqliteTable('gateway_sessions',{orderId:text('order_id').primaryKey(),sessionKey:text('session_key'),checkoutUrl:text('checkout_url'),created:text('created').notNull()});
export const adminAccess=sqliteTable('admin_access',{email:text('email').primaryKey(),active:integer('active').notNull().default(1),addedBy:text('added_by').notNull(),created:text('created').notNull()});
export const heroFeatures=sqliteTable('hero_features',{slot:text('slot').primaryKey(),productId:text('product_id').notNull(),image:text('image').notNull()});
export const coupons=sqliteTable('coupons',{code:text('code').primaryKey(),kind:text('kind').notNull(),value:integer('value').notNull(),minSubtotal:integer('min_subtotal').notNull().default(0),maxDiscount:integer('max_discount'),usageLimit:integer('usage_limit'),uses:integer('uses').notNull().default(0),expiresAt:text('expires_at'),active:integer('active').notNull().default(1),created:text('created').notNull()});
export const couponRedemptions=sqliteTable('coupon_redemptions',{orderId:text('order_id').primaryKey(),code:text('code').notNull()});
export const ownerTransitions=sqliteTable('owner_transitions',{oldEmail:text('old_email').primaryKey(),newEmail:text('new_email').notNull(),appliedAt:text('applied_at').notNull()});

export const campaignFeatures=sqliteTable('campaign_features',{slot:text('slot').primaryKey(),data:text('data').notNull()});
