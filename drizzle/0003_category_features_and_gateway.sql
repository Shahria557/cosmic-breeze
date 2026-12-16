CREATE TABLE `category_features` (
	`category` text PRIMARY KEY NOT NULL,
	`product_id` text NOT NULL,
	`image` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `gateway_sessions` (
	`order_id` text PRIMARY KEY NOT NULL,
	`session_key` text,
	`checkout_url` text,
	`created` text NOT NULL
);
