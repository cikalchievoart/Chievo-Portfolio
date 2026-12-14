import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

// 1. Users Table (Admin authentication)
export const users = sqliteTable('users', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').default('admin').notNull(),
  createdAt: text('created_at').$defaultFn(() => new Date().toISOString()).notNull(),
  updatedAt: text('updated_at').$defaultFn(() => new Date().toISOString()).notNull(),
});

// 2. Projects Table (Dynamic portfolio showcase)
export const projects = sqliteTable('projects', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description').notNull(),
  details: text('details'),
  techStack: text('tech_stack', { mode: 'json' }).$type<string[]>().notNull(),
  imageUrl: text('image_url').notNull(),
  images: text('images', { mode: 'json' }).$type<string[]>(),
  demoUrl: text('demo_url'),
  githubUrl: text('github_url'),
  featured: integer('featured', { mode: 'boolean' }).default(false).notNull(),
  order: integer('order').default(0).notNull(),
  createdAt: text('created_at').$defaultFn(() => new Date().toISOString()).notNull(),
  updatedAt: text('updated_at').$defaultFn(() => new Date().toISOString()).notNull(),
});

// 3. Gallery Table (Exhibition items)
export const gallery = sqliteTable('gallery', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: text('title').notNull(),
  description: text('description'),
  category: text('category').notNull(),
  dimensions: text('dimensions'),
  imageUrl: text('image_url').notNull(),
  images: text('images', { mode: 'json' }).$type<string[]>(),
  aspectRatio: text('aspect_ratio').default('16/9'),
  order: integer('order').default(0).notNull(),
  createdAt: text('created_at').$defaultFn(() => new Date().toISOString()).notNull(),
});

// 4. Skills Table (Technical skills matrix)
export const skills = sqliteTable('skills', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull(),
  category: text('category').notNull(),
  proficiency: integer('proficiency').notNull(),
  iconName: text('icon_name'),
  order: integer('order').default(0).notNull(),
});

// 5. Experiences Table (Work timeline history)
export const experiences = sqliteTable('experiences', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  role: text('role').notNull(),
  company: text('company').notNull(),
  period: text('period').notNull(),
  description: text('description').notNull(),
  achievements: text('achievements', { mode: 'json' }).$type<string[]>().default([]).notNull(),
  order: integer('order').default(0).notNull(),
});

// 6. Contact Messages Table (OTP submissions)
export const contactMessages = sqliteTable('contact_messages', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  senderName: text('sender_name').notNull(),
  senderEmail: text('sender_email').notNull(),
  subject: text('subject'),
  message: text('message').notNull(),
  verified: integer('verified', { mode: 'boolean' }).default(false).notNull(),
  otpCode: text('otp_code'),
  createdAt: text('created_at').$defaultFn(() => new Date().toISOString()).notNull(),
});

// 7. Media Assets Table (Cloudflare R2 Object Registry)
export const mediaAssets = sqliteTable('media_assets', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  fileName: text('file_name').notNull(),
  fileUrl: text('file_url').notNull(),
  mimeType: text('mime_type').notNull(),
  fileSize: integer('file_size').notNull(),
  uploadedBy: text('uploaded_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: text('created_at').$defaultFn(() => new Date().toISOString()).notNull(),
});

// 8. Visitor Analytics Table (Portfolio Traffic & Metrics)
export const visitorAnalytics = sqliteTable('visitor_analytics', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  path: text('path').notNull().default('/'),
  visitorHash: text('visitor_hash').notNull(),
  country: text('country').default('Unknown'),
  city: text('city').default('Unknown'),
  device: text('device').default('Desktop'),
  browser: text('browser').default('Chrome'),
  referrer: text('referrer').default('Direct'),
  durationSeconds: integer('duration_seconds').default(0),
  createdAt: text('created_at').$defaultFn(() => new Date().toISOString()).notNull(),
});

// Type exports
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;

export type GalleryItem = typeof gallery.$inferSelect;
export type NewGalleryItem = typeof gallery.$inferInsert;

export type Skill = typeof skills.$inferSelect;
export type NewSkill = typeof skills.$inferInsert;

export type Experience = typeof experiences.$inferSelect;
export type NewExperience = typeof experiences.$inferInsert;

export type ContactMessage = typeof contactMessages.$inferSelect;
export type NewContactMessage = typeof contactMessages.$inferInsert;

export type MediaAsset = typeof mediaAssets.$inferSelect;
export type NewMediaAsset = typeof mediaAssets.$inferInsert;

export type VisitorAnalytic = typeof visitorAnalytics.$inferSelect;
export type NewVisitorAnalytic = typeof visitorAnalytics.$inferInsert;

