CREATE TABLE `profiles` (
	`id` text PRIMARY KEY DEFAULT 'default' NOT NULL,
	`name` text NOT NULL,
	`avatar_url` text NOT NULL,
	`headline_roles` text NOT NULL,
	`bio` text NOT NULL,
	`location` text NOT NULL,
	`status` text NOT NULL,
	`email` text,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `visitor_analytics` (
	`id` text PRIMARY KEY NOT NULL,
	`path` text DEFAULT '/' NOT NULL,
	`visitor_hash` text NOT NULL,
	`country` text DEFAULT 'Unknown',
	`city` text DEFAULT 'Unknown',
	`device` text DEFAULT 'Desktop',
	`browser` text DEFAULT 'Chrome',
	`referrer` text DEFAULT 'Direct',
	`duration_seconds` integer DEFAULT 0,
	`created_at` text NOT NULL
);
--> statement-breakpoint
ALTER TABLE `experiences` ADD `employment_type` text DEFAULT 'Full-time';--> statement-breakpoint
ALTER TABLE `experiences` ADD `duration` text DEFAULT '1 yr';--> statement-breakpoint
ALTER TABLE `experiences` ADD `location` text DEFAULT 'Batam, ID';--> statement-breakpoint
ALTER TABLE `experiences` ADD `skills` text DEFAULT '[]';--> statement-breakpoint
ALTER TABLE `gallery` ADD `description` text;--> statement-breakpoint
ALTER TABLE `gallery` ADD `images` text;--> statement-breakpoint
ALTER TABLE `projects` ADD `images` text;--> statement-breakpoint
ALTER TABLE `projects` ADD `modal_type` text DEFAULT 'youtube';--> statement-breakpoint
ALTER TABLE `projects` ADD `custom_text` text;