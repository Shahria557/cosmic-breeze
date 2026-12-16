ALTER TABLE `admin_credentials` ADD `login_email` text;--> statement-breakpoint
CREATE UNIQUE INDEX `admin_credentials_login_email_unique` ON `admin_credentials` (`login_email`);