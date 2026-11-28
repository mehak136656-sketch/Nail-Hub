export type ProductCategory =
  | 'Nail Art Brushes'
  | 'UV/LED Nail Lamps'
  | 'Gel Nail Polishes'
  | 'Nail Extensions'
  | 'Nail Art Accessories'
  | 'Nail Care Products'
  | 'Nail Tools';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'UV/LED Nail Lamps',
  'Gel Nail Polishes',
  'Nail Art Brushes',
  'Nail Extensions',
  'Nail Art Accessories',
  'Nail Care Products',
  'Nail Tools',
];

export type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Professional';

export type NailStyle =
  | 'Minimal'
  | 'French tips'
  | 'Chrome'
  | 'Cat-eye'
  | 'Glitter'
  | 'Floral'
  | 'Ombre';

export type NailShape = 'Almond' | 'Square' | 'Coffin' | 'Oval' | 'Stiletto';

export type NailLength = 'Short' | 'Medium' | 'Long';

export type BudgetTier = 'Under $35' | '$35 - $75' | '$75 - $150' | '$150+';

export type ColorPalette =
  | 'Sheer Nudes & Milky Rose'
  | 'Deep Berry & Mulberry'
  | 'Iridescent Pearl & Chrome'
  | 'Classic French & Ivory'
  | 'Editorial Jewel Tones';

export type RecommendationAudience = 'Beginners' | 'Professionals' | 'Both';

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  shortDescription: string;
  description: string;
  price: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  featured: boolean;
  bestSeller: boolean;
  experienceLevels: ExperienceLevel[];
  styles: string[];
  nailShapes: string[];
  variants: string[];
  images: string[];
  svgIllustration?: string;
  specifications: string[];
  usageInstructions: string;
  compatibilityNotes: string;
  compatibleCategories: ProductCategory[];
  complementaryProductIds: string[];
  relatedProductIds: string[];
  tags: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ConsultationPreferences {
  id?: string;
  sessionId: string;
  userId: string | null;
  experienceLevel: ExperienceLevel;
  productInterests: string[];
  preferredStyles: NailStyle[];
  budgetTier: BudgetTier;
  ownedProducts: string[];
  targetProductId: string | null;
  nailShape: NailShape;
  nailLength: NailLength;
  colorPalette: ColorPalette;
  recommendationAudience: RecommendationAudience;
  recommendedProductIds: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  productInterest?: string;
  status: 'new' | 'reviewed' | 'resolved';
  adminNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProductReview {
  id: string;
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt?: unknown;
}

export interface CartItem {
  product: Product;
  variant: string;
  quantity: number;
}

export interface RecommendedProductItem {
  product: Product;
  score: number;
  reasons: string[];
  isComplementary: boolean;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'shop'; category?: ProductCategory | 'All' }
  | { page: 'product'; productId: string }
  | { page: 'consultation' }
  | { page: 'recommendations' }
  | { page: 'about' }
  | { page: 'contact'; prefillProduct?: string }
  | { page: 'admin' };
