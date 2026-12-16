CREATE TABLE `admin_access` (
	`email` text PRIMARY KEY NOT NULL,
	`active` integer DEFAULT 1 NOT NULL,
	`added_by` text NOT NULL,
	`created` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `hero_features` (
	`slot` text PRIMARY KEY NOT NULL,
	`product_id` text NOT NULL,
	`image` text NOT NULL
);
