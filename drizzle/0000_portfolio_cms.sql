CREATE TABLE `cms_state` (
	`id` integer PRIMARY KEY NOT NULL,
	`content_json` text NOT NULL,
	`updated_at` text NOT NULL,
	`updated_by` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `site_admins` (
	`email` text PRIMARY KEY NOT NULL,
	`created_at` text NOT NULL
);
