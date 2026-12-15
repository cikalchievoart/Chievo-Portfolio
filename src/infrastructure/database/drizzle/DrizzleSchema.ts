import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').default('admin').notNull(),
  createdAt: text('created_at')
    .$defaultFn(() => new Date().toISOString())
    .notNull(),
  updatedAt: text('updated_at')
    .$defaultFn(() => new Date().toISOString())
    .notNull(),
});

export const profiles = sqliteTable('profiles', {
  id: text('id').primaryKey().default('default'),
  name: text('name').notNull(),
  avatarUrl: text('avatar_url').notNull(),
  headlineRoles: text('headline_roles', { mode: 'json' }).$type<string[]>().notNull(),
  bio: text('bio').notNull(),
  location: text('location').notNull(),
  status: text('status').notNull(),
  email: text('email'),
  updatedAt: text('updated_at')
    .$defaultFn(() => new Date().toISOString())
    .notNull(),
});

export const categories = sqliteTable('categories', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull(),
  slug: text('slug').notNull(),
  section: text('section').notNull(),
  description: text('description').default(''),
  order: integer('order').default(0).notNull(),
  createdAt: text('created_at')
    .$defaultFn(() => new Date().toISOString())
    .notNull(),
});

export const projects = sqliteTable('projects', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  category: text('category').default('IT & Software'),
  description: text('description').notNull(),
  details: text('details'),
  techStack: text('tech_stack', { mode: 'json' }).$type<string[]>().notNull(),
  imageUrl: text('image_url').notNull(),
  images: text('images', { mode: 'json' }).$type<string[]>(),
  demoUrl: text('demo_url'),
  githubUrl: text('github_url'),
  modalType: text('modal_type').default('youtube'),
  customText: text('custom_text'),
  featured: integer('featured', { mode: 'boolean' }).default(false).notNull(),
  order: integer('order').default(0).notNull(),
  createdAt: text('created_at')
    .$defaultFn(() => new Date().toISOString())
    .notNull(),
  updatedAt: text('updated_at')
    .$defaultFn(() => new Date().toISOString())
    .notNull(),
});

export const gallery = sqliteTable('gallery', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  title: text('title').notNull(),
  description: text('description'),
  category: text('category').notNull(),
  dimensions: text('dimensions'),
  imageUrl: text('image_url').notNull(),
  images: text('images', { mode: 'json' }).$type<string[]>(),
  aspectRatio: text('aspect_ratio').default('16/9'),
  order: integer('order').default(0).notNull(),
  createdAt: text('created_at')
    .$defaultFn(() => new Date().toISOString())
    .notNull(),
});

export const skills = sqliteTable('skills', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull(),
  category: text('category').notNull(),
  description: text('description'),
  proficiency: integer('proficiency').notNull(),
  iconName: text('icon_name'),
  order: integer('order').default(0).notNull(),
});

export const experiences = sqliteTable('experiences', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  role: text('role').notNull(),
  company: text('company').notNull(),
  period: text('period').notNull(),
  description: text('description').notNull(),
  employmentType: text('employment_type').default('Full-time'),
  duration: text('duration').default('1 yr'),
  location: text('location').default('Batam, ID'),
  skills: text('skills', { mode: 'json' }).$type<string[]>().default([]),
  achievements: text('achievements', { mode: 'json' }).$type<string[]>().default([]).notNull(),
  order: integer('order').default(0).notNull(),
});

export const contactMessages = sqliteTable('contact_messages', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  senderName: text('sender_name').notNull(),
  senderEmail: text('sender_email').notNull(),
  subject: text('subject'),
  message: text('message').notNull(),
  verified: integer('verified', { mode: 'boolean' }).default(false).notNull(),
  otpCode: text('otp_code'),
  createdAt: text('created_at')
    .$defaultFn(() => new Date().toISOString())
    .notNull(),
});

export const mediaAssets = sqliteTable('media_assets', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  fileName: text('file_name').notNull(),
  fileUrl: text('file_url').notNull(),
  mimeType: text('mime_type').notNull(),
  fileSize: integer('file_size').notNull(),
  uploadedBy: text('uploaded_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: text('created_at')
    .$defaultFn(() => new Date().toISOString())
    .notNull(),
});

export const visitorAnalytics = sqliteTable('visitor_analytics', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  path: text('path').notNull().default('/'),
  visitorHash: text('visitor_hash').notNull(),
  country: text('country').default('Unknown'),
  city: text('city').default('Unknown'),
  device: text('device').default('Desktop'),
  browser: text('browser').default('Chrome'),
  referrer: text('referrer').default('Direct'),
  durationSeconds: integer('duration_seconds').default(0),
  createdAt: text('created_at')
    .$defaultFn(() => new Date().toISOString())
    .notNull(),
});

export type UserRow = typeof users.$inferSelect;
export type ProfileRow = typeof profiles.$inferSelect;
export type CategoryRow = typeof categories.$inferSelect;
export type ProjectRow = typeof projects.$inferSelect;
export type GalleryRow = typeof gallery.$inferSelect;
export type SkillRow = typeof skills.$inferSelect;
export type ExperienceRow = typeof experiences.$inferSelect;
export type VisitorAnalyticRow = typeof visitorAnalytics.$inferSelect;
