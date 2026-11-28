import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  AppRoute,
  ExperienceLevel,
  PRODUCT_CATEGORIES,
  ProductCategory,
} from '../types';
import { ProductCard } from '../components/ProductCard';

interface ShopPageProps {
  initialCategory?: ProductCategory | 'All';
  onNavigate: (route: AppRoute) => void;
}

export const ShopPage: React.FC<ShopPageProps> = ({
  initialCategory = 'All',
  onNavigate,
}) => {
  const { products, productsLoading } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>(
    initialCategory
  );
  const [selectedLevel, setSelectedLevel] = useState<ExperienceLevel | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedLevel !== 'All' && !p.experienceLevels.includes(selectedLevel)) {
        return false;
      }
      if (q) {
        const haystack = [
          p.name,
          p.shortDescription,
          p.category,
          ...p.tags,
          ...p.styles,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, selectedCategory, selectedLevel, searchQuery, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#E6DEE4]">
        <div className="space-y-2">
          <p className="text-xs font-medium tracking-widest uppercase text-[#8E3A59]">
            Studio Catalog
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#1F171A]">
            Shop Nail Art &amp; Care
          </h1>
          <p className="text-sm text-[#63565C] max-w-xl">
            Filter by category, skill level, or finish. Need tailored pairings? Take our consultation anytime.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate({ page: 'consultation' })}
          className="px-4 py-2.5 text-xs font-medium text-[#1F171A] bg-[#F3EFF2] border border-[#E6DEE4] rounded-lg hover:bg-[#EAE2E7] transition-colors whitespace-nowrap self-start md:self-auto"
        >
          Find Your Perfect Nail Products
        </button>
      </div>

      {/* Interactive Filter Controls */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', ...PRODUCT_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-[#1F171A] text-white border-[#1F171A]'
                  : 'bg-white text-[#63565C] border-[#E6DEE4] hover:text-[#1F171A] hover:bg-[#F3EFF2]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6 relative">
            <Search
              className="w-4 h-4 text-[#63565C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search nail products"
              placeholder="Search gel polishes, UV lamps, chrome, brushes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E6DEE4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8E3A59]"
            />
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="skill-filter" className="sr-only">
              Skill level
            </label>
            <select
              id="skill-filter"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value as ExperienceLevel | 'All')}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6DEE4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8E3A59]"
            >
              <option value="All">All Skill Levels</option>
              <option value="Beginner">Beginner Friendly</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Professional">Professional</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="sort-products" className="sr-only">
              Sort products
            </label>
            <select
              id="sort-products"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'rating')
              }
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6DEE4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8E3A59]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {productsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-96 bg-white border border-[#E6DEE4] rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#E6DEE4] rounded-xl p-12 text-center space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#1F171A]">
            No matching products found
          </h2>
          <p className="text-sm text-[#63565C] max-w-md mx-auto">
            Try clearing your search or category filter to view the complete studio collection.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSelectedLevel('All');
              setSearchQuery('');
            }}
            className="px-5 py-2.5 bg-[#1F171A] text-white text-sm font-medium rounded-lg hover:bg-[#3A2B30] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </div>
  );
};
