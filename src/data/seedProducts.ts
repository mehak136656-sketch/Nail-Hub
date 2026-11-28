import seedData from './seedProducts.json';
import { Product } from '../types';

export const HERO_ATELIER_IMAGE: string = seedData.assets.heroAtelierImage;
export const INSPIRATION_HANDS_IMAGE: string = seedData.assets.inspirationHandsImage;
export const SEED_PRODUCTS: Product[] = seedData.products as Product[];
