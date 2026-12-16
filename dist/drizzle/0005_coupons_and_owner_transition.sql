CREATE TABLE `coupon_redemptions` (
	`order_id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `coupons` (
	`code` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`value` integer NOT NULL,
	`min_subtotal` integer DEFAULT 0 NOT NULL,
	`max_discount` integer,
	`usage_limit` integer,
	`uses` integer DEFAULT 0 NOT NULL,
	`expires_at` text,
	`active` integer DEFAULT 1 NOT NULL,
	`created` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `owner_transitions` (
	`old_email` text PRIMARY KEY NOT NULL,
	`new_email` text NOT NULL,
	`applied_at` text NOT NULL
);
--> statement-breakpoint
ALTER TABLE `orders` ADD `discount` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `coupon_code` text;
--> statement-breakpoint
CREATE TRIGGER coupon_claim BEFORE INSERT ON coupon_redemptions
BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM coupons c JOIN orders o ON o.id=NEW.order_id
  WHERE c.code=NEW.code AND c.active=1 AND (c.usage_limit IS NULL OR c.uses<c.usage_limit)
  AND (c.expires_at IS NULL OR c.expires_at>strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  AND o.subtotal>=c.min_subtotal AND o.coupon_code=c.code
 ) THEN RAISE(ABORT,'coupon_unavailable') END;
 UPDATE coupons SET uses=uses+1 WHERE code=NEW.code;
END;
--> statement-breakpoint
CREATE TRIGGER coupon_release AFTER DELETE ON coupon_redemptions
BEGIN
 UPDATE coupons SET uses=MAX(0,uses-1) WHERE code=OLD.code;
END;
--> statement-breakpoint
CREATE TRIGGER order_cancel_coupon AFTER UPDATE OF status ON orders
WHEN NEW.status='cancelled' AND OLD.status<>'cancelled'
BEGIN
 DELETE FROM coupon_redemptions WHERE order_id=NEW.id;
END;
