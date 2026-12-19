import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// 1. User profiles linked to Firebase Auth UID
export const profiles = pgTable(
  'profiles',
  {
    id: serial('id').primaryKey(),
    uid: text('uid').notNull().unique(),
    email: text('email').notNull(),
    displayName: text('display_name').notNull().default(''),
    avatarUrl: text('avatar_url').default(''),
    bio: text('bio').default(''),
    preferredTools: jsonb('preferred_tools').$type<string[]>().notNull().default([]),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('profiles_uid_idx').on(table.uid), index('profiles_email_idx').on(table.email)],
);

// 2. Admin roles (verified server-side for RBAC)
export const adminRoles = pgTable(
  'admin_roles',
  {
    id: serial('id').primaryKey(),
    email: text('email').notNull().unique(),
    userUid: text('user_uid'),
    role: text('role').notNull().default('admin'), // 'super_admin' | 'admin'
    grantedBy: text('granted_by').default('system'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('admin_roles_email_idx').on(table.email)],
);

// 3. Product categories
export const productCategories = pgTable('product_categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').default(''),
  sortOrder: integer('sort_order').notNull().default(0),
});

// 4. Subscription plans (editable from Admin)
export const subscriptionPlans = pgTable('subscription_plans', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(), // 'free_explorer' | 'creator' | 'pro_studio'
  name: text('name').notNull(),
  tagline: text('tagline').notNull().default(''),
  targetAudience: text('target_audience').notNull().default(''),
  priceThb: integer('price_thb').notNull().default(0),
  billingInterval: text('billing_interval').notNull().default('month'),
  tierLevel: integer('tier_level').notNull().default(0), // 0=Free, 1=Creator, 2=Pro Studio
  stripePriceId: text('stripe_price_id').default(''),
  gracePeriodDays: integer('grace_period_days').notNull().default(3),
  downloadLimitPerMonth: integer('download_limit_per_month').notNull().default(3),
  features: jsonb('features').$type<string[]>().notNull().default([]),
  isHighlighted: boolean('is_highlighted').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export interface SkillDocs {
  overview: string;
  whatYouCanCreate: string[];
  workflowSteps: { step: string; title: string; detail: string }[];
  installationRequirements: string[];
  systemRequirements: string[];
  limitations: string[];
  faq: { question: string; answer: string }[];
  license: string;
  draftNotice: string;
}

// 5. Products (AI creative skills)
export const products = pgTable(
  'products',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    numberCode: text('number_code').notNull().default('01'),
    name: text('name').notNull(),
    categorySlug: text('category_slug').notNull(),
    categoryLabel: text('category_label').notNull(),
    shortDescription: text('short_description').notNull(),
    coverImage: text('cover_image').notNull(),
    demoVideoUrl: text('demo_video_url').default(''),
    capabilities: jsonb('capabilities').$type<string[]>().notNull().default([]),
    compatibleTools: jsonb('compatible_tools').$type<string[]>().notNull().default([]),
    difficulty: text('difficulty').notNull().default('Intermediate'), // Beginner | Intermediate | Advanced
    requiredPlanSlug: text('required_plan_slug').notNull().default('creator'),
    requiredTierLevel: integer('required_tier_level').notNull().default(1),
    tags: jsonb('tags').$type<string[]>().notNull().default([]),
    relatedSlugs: jsonb('related_slugs').$type<string[]>().notNull().default([]),
    mapX: integer('map_x').notNull().default(50),
    mapY: integer('map_y').notNull().default(50),
    isFeatured: boolean('is_featured').notNull().default(false),
    featuredOrder: integer('featured_order').notNull().default(0),
    visibility: text('visibility').notNull().default('published'), // 'published' | 'draft' | 'archived'
    isDraftDocumentation: boolean('is_draft_documentation').notNull().default(true),
    popularityCount: integer('popularity_count').notNull().default(0),
    docs: jsonb('docs').$type<SkillDocs>().notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('products_slug_idx').on(table.slug),
    index('products_category_idx').on(table.categorySlug),
    index('products_visibility_idx').on(table.visibility),
  ],
);

// 6. Product versions (downloadable skill releases)
export const productVersions = pgTable(
  'product_versions',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    version: text('version').notNull(),
    changelog: text('changelog').notNull().default(''),
    packageFileName: text('package_file_name').notNull(),
    packageSizeLabel: text('package_size_label').notNull().default('Draft Bundle'),
    storageKey: text('storage_key').default(''),
    isLatest: boolean('is_latest').notNull().default(true),
    releasedAt: timestamp('released_at').defaultNow().notNull(),
  },
  (table) => [index('product_versions_product_idx').on(table.productId)],
);

// 7. Product media assets
export const productAssets = pgTable('product_assets', {
  id: serial('id').primaryKey(),
  productId: integer('product_id')
    .references(() => products.id, { onDelete: 'cascade' })
    .notNull(),
  assetType: text('asset_type').notNull(), // 'cover' | 'gallery' | 'video'
  title: text('title').notNull().default(''),
  url: text('url').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
});

// 8. Per-product free trial configuration (editable from Admin)
export const trials = pgTable(
  'trials',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull()
      .unique(),
    enabled: boolean('enabled').notNull().default(true),
    durationDays: integer('duration_days').notNull().default(7),
    accessLevel: text('access_level').notNull().default('workflow_preview'), // 'demo_only' | 'workflow_preview' | 'full_draft'
    downloadAllowance: integer('download_allowance').notNull().default(1),
    label: text('label').notNull().default('Free Trial Available'),
    summary: text('summary').notNull().default(''),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('trials_product_idx').on(table.productId)],
);

// 9. Trial usage history (enforced unique per user + product server-side)
export const trialUsage = pgTable(
  'trial_usage',
  {
    id: serial('id').primaryKey(),
    profileId: integer('profile_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    startedAt: timestamp('started_at').defaultNow().notNull(),
    expiresAt: timestamp('expires_at').notNull(),
    downloadsUsed: integer('downloads_used').notNull().default(0),
    downloadLimit: integer('download_limit').notNull().default(1),
    status: text('status').notNull().default('active'), // 'active' | 'expired' | 'converted'
  },
  (table) => [
    uniqueIndex('trial_usage_profile_product_idx').on(table.profileId, table.productId),
    index('trial_usage_status_idx').on(table.status),
  ],
);

// 10. Subscriptions (synced strictly from verified Stripe webhooks)
export const subscriptions = pgTable(
  'subscriptions',
  {
    id: serial('id').primaryKey(),
    profileId: integer('profile_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    planId: integer('plan_id')
      .references(() => subscriptionPlans.id)
      .notNull(),
    provider: text('provider').notNull().default('stripe'),
    providerCustomerId: text('provider_customer_id').default(''),
    providerSubscriptionId: text('provider_subscription_id').unique(),
    status: text('status').notNull().default('inactive'), // 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete' | 'inactive'
    currentPeriodStart: timestamp('current_period_start'),
    currentPeriodEnd: timestamp('current_period_end'),
    cancelAtPeriodEnd: boolean('cancel_at_period_end').notNull().default(false),
    graceUntil: timestamp('grace_until'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('subscriptions_profile_idx').on(table.profileId), index('subscriptions_status_idx').on(table.status)],
);

// 11. Computed entitlements (server-managed only)
export const entitlements = pgTable(
  'entitlements',
  {
    id: serial('id').primaryKey(),
    profileId: integer('profile_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    source: text('source').notNull(), // 'subscription' | 'trial' | 'admin_grant'
    accessLevel: text('access_level').notNull().default('full'), // 'full' | 'trial'
    expiresAt: timestamp('expires_at'),
    active: boolean('active').notNull().default(true),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('entitlements_profile_product_source_idx').on(table.profileId, table.productId, table.source)],
);

// 12. Download history
export const downloads = pgTable(
  'downloads',
  {
    id: serial('id').primaryKey(),
    profileId: integer('profile_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    versionId: integer('version_id').references(() => productVersions.id, { onDelete: 'set null' }),
    versionLabel: text('version_label').notNull(),
    accessSource: text('access_source').notNull(), // 'subscription' | 'trial' | 'free' | 'admin'
    downloadedAt: timestamp('downloaded_at').defaultNow().notNull(),
  },
  (table) => [index('downloads_profile_idx').on(table.profileId), index('downloads_product_idx').on(table.productId)],
);

// 13. Verified webhook payment events (idempotency via unique providerEventId)
export const paymentEvents = pgTable(
  'payment_events',
  {
    id: serial('id').primaryKey(),
    provider: text('provider').notNull().default('stripe'),
    providerEventId: text('provider_event_id').notNull().unique(),
    eventType: text('event_type').notNull(),
    payloadSummary: jsonb('payload_summary').$type<Record<string, unknown>>().notNull().default({}),
    processedAt: timestamp('processed_at').defaultNow().notNull(),
    status: text('status').notNull().default('processed'), // 'processed' | 'ignored' | 'failed'
  },
  (table) => [uniqueIndex('payment_events_provider_id_idx').on(table.providerEventId)],
);

// 14. Billing orders & invoices (supports Stripe & future Thai payment gateways)
export const orders = pgTable(
  'orders',
  {
    id: serial('id').primaryKey(),
    profileId: integer('profile_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    planId: integer('plan_id').references(() => subscriptionPlans.id, { onDelete: 'set null' }),
    provider: text('provider').notNull().default('stripe'),
    providerSessionId: text('provider_session_id').unique(),
    amountThb: integer('amount_thb').notNull(),
    currency: text('currency').notNull().default('THB'),
    status: text('status').notNull().default('pending'), // 'pending' | 'paid' | 'failed' | 'refunded' | 'canceled'
    paymentMethodLabel: text('payment_method_label').default('Card (Recurring)'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('orders_profile_idx').on(table.profileId)],
);

// 15. Saved / bookmarked products
export const savedProducts = pgTable(
  'saved_products',
  {
    id: serial('id').primaryKey(),
    profileId: integer('profile_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('saved_products_unique_idx').on(table.profileId, table.productId)],
);

// 16. CMS Showcase items
export const showcaseItems = pgTable('showcase_items', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  skillSlug: text('skill_slug').notNull(),
  imageUrl: text('image_url').notNull(),
  caption: text('caption').notNull(),
  note: text('note').default('Studio demonstration study — not a commissioned client project.'),
  sortOrder: integer('sort_order').notNull().default(0),
  isPublished: boolean('is_published').notNull().default(true),
});

// 17. CMS FAQs
export const faqs = pgTable('faqs', {
  id: serial('id').primaryKey(),
  question: text('question').notNull(),
  answer: text('answer').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  isPublished: boolean('is_published').notNull().default(true),
});

// 18. CMS Announcements
export const announcements = pgTable('announcements', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  isActive: boolean('is_active').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 19. Thai Bank QR settings (managed exclusively by Admin)
export const bankSettings = pgTable('bank_settings', {
  id: serial('id').primaryKey(),
  bankName: text('bank_name').notNull().default(''),
  accountName: text('account_name').notNull().default(''),
  accountNumber: text('account_number').notNull().default(''),
  promptpayId: text('promptpay_id').notNull().default(''),
  qrImageData: text('qr_image_data').notNull().default(''),
  instructions: text('instructions')
    .notNull()
    .default('สแกน QR Code โอนเงินตามยอดแพ็กเกจ แล้วอัปโหลดรูปสลิปโอนเงิน ระบบจะเปิดสิทธิ์สมาชิกหลังจากผู้ดูแลตรวจสอบและอนุมัติแล้วเท่านั้น'),
  isConfigured: boolean('is_configured').notNull().default(false),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 20. Payment transfer slips uploaded by users for Admin approval
export const paymentSlips = pgTable(
  'payment_slips',
  {
    id: serial('id').primaryKey(),
    profileId: integer('profile_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    orderId: integer('order_id')
      .references(() => orders.id, { onDelete: 'cascade' })
      .notNull(),
    planId: integer('plan_id')
      .references(() => subscriptionPlans.id, { onDelete: 'set null' })
      .notNull(),
    amountThb: integer('amount_thb').notNull(),
    transferDate: text('transfer_date').notNull().default(''),
    transferTime: text('transfer_time').notNull().default(''),
    senderBank: text('sender_bank').notNull().default(''),
    referenceNote: text('reference_note').notNull().default(''),
    slipImageData: text('slip_image_data').notNull(),
    status: text('status').notNull().default('pending'), // 'pending' | 'approved' | 'rejected'
    adminNote: text('admin_note').notNull().default(''),
    reviewedBy: text('reviewed_by').default(''),
    reviewedAt: timestamp('reviewed_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('payment_slips_profile_idx').on(table.profileId),
    index('payment_slips_status_idx').on(table.status),
  ],
);

