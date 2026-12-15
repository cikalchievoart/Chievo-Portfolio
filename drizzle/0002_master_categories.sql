CREATE TABLE `categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`section` text NOT NULL,
	`description` text DEFAULT '',
	`order` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
ALTER TABLE `projects` ADD `category` text DEFAULT 'IT & Software';--> statement-breakpoint
ALTER TABLE `skills` ADD `description` text;