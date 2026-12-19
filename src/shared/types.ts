export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type VisibilityStatus = 'published' | 'draft' | 'archived';

export interface SkillWorkflowStep {
  step: string;
  title: string;
  detail: string;
}

export interface SkillFaqItem {
  question: string;
  answer: string;
}

export interface SkillDocs {
  overview: string;
  whatYouCanCreate: string[];
  workflowSteps: SkillWorkflowStep[];
  installationRequirements: string[];
  systemRequirements: string[];
  limitations: string[];
  faq: SkillFaqItem[];
  license: string;
  draftNotice: string;
}

export interface ProductTrialConfig {
  id: number;
  productId: number;
  enabled: boolean;
  durationDays: number;
  accessLevel: string;
  downloadAllowance: number;
  label: string;
  summary: string;
}

export interface ProductVersionDTO {
  id: number;
  productId: number;
  version: string;
  changelog: string;
  packageFileName: string;
  packageSizeLabel: string;
  isLatest: boolean;
  releasedAt: string;
}

export interface ProductDTO {
  id: number;
  slug: string;
  numberCode: string;
  name: string;
  categorySlug: string;
  categoryLabel: string;
  shortDescription: string;
  coverImage: string;
  demoVideoUrl: string;
  capabilities: string[];
  compatibleTools: string[];
  difficulty: DifficultyLevel | string;
  requiredPlanSlug: string;
  requiredTierLevel: number;
  tags: string[];
  relatedSlugs: string[];
  mapX: number;
  mapY: number;
  isFeatured: boolean;
  featuredOrder: number;
  visibility: VisibilityStatus | string;
  isDraftDocumentation: boolean;
  popularityCount: number;
  docs: SkillDocs;
  trial: ProductTrialConfig | null;
  latestVersion: ProductVersionDTO | null;
  versions?: ProductVersionDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface CategoryDTO {
  id: number;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}

export interface PlanDTO {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  targetAudience: string;
  priceThb: number;
  billingInterval: string;
  tierLevel: number;
  stripePriceId: string;
  gracePeriodDays: number;
  downloadLimitPerMonth: number;
  features: string[];
  isHighlighted: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface ShowcaseItemDTO {
  id: number;
  title: string;
  category: string;
  skillSlug: string;
  imageUrl: string;
  caption: string;
  note: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface FaqDTO {
  id: number;
  question: string;
  answer: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface AnnouncementDTO {
  id: number;
  title: string;
  message: string;
  isActive: boolean;
  createdAt: string;
}

export interface BankSettingsDTO {
  id?: number;
  bankName: string;
  accountName: string;
  accountNumber: string;
  promptpayId: string;
  qrImageData: string;
  instructions: string;
  isConfigured: boolean;
  updatedAt?: string;
}

export interface PaymentSlipDTO {
  id: number;
  profileId?: number;
  orderId: number;
  planId: number;
  planName: string;
  amountThb: number;
  transferDate: string;
  transferTime: string;
  senderBank: string;
  referenceNote: string;
  slipImageData?: string;
  status: 'pending' | 'approved' | 'rejected' | string;
  adminNote: string;
  reviewedBy?: string;
  reviewedAt?: string | null;
  createdAt: string;
  userEmail?: string;
  userDisplayName?: string;
}

export interface UnlockedRepoDTO {
  id: number;
  group: 'animation_storytelling' | 'production_engine';
  groupLabel: string;
  name: string;
  url: string;
  cloneCommand: string;
  folderName: string;
  purpose: string;
  capabilities: string[];
  roleInStudio: string;
  status: string;
  licenseNote: string;
}

export interface MePayload {
  profile: {
    id: number;
    uid: string;
    email: string;
    displayName: string;
    avatarUrl: string;
    bio: string;
    preferredTools: string[];
    createdAt: string;
  };
  isAdmin: boolean;
  role: string | null;
  subscription: {
    id: number;
    planSlug: string;
    planName: string;
    tierLevel: number;
    priceThb: number;
    provider?: string;
    status: string;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
    graceUntil: string | null;
  } | null;
  effectiveTierLevel: number;
  effectivePlanSlug: string;
  effectivePlanName: string;
  hasRepoVaultAccess: boolean;
  savedProductIds: number[];
  trials: {
    id: number;
    productId: number;
    productSlug: string;
    productName: string;
    startedAt: string;
    expiresAt: string;
    downloadsUsed: number;
    downloadLimit: number;
    status: string;
  }[];
  downloads: {
    id: number;
    productId: number;
    productSlug: string;
    productName: string;
    versionLabel: string;
    accessSource: string;
    downloadedAt: string;
  }[];
  orders: {
    id: number;
    planName: string;
    amountThb: number;
    currency: string;
    status: string;
    provider: string;
    paymentMethodLabel: string;
    createdAt: string;
  }[];
  slips: PaymentSlipDTO[];
  stripeConfigured: boolean;
}

