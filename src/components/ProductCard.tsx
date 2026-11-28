import React from 'react';
import { Star } from 'lucide-react';
import { AppRoute, Product } from '../types';
import { useStore } from '../context/StoreContext';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  onNavigate: (route: AppRoute) => void;
  recommendationReason?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onNavigate,
  recommendationReason,
}) => {
  const { addToCart } = useStore();

  return (
    <article className="group bg-white border border-[#E6DEE4] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => onNavigate({ page: 'product', productId: product.id })}
        className="relative aspect-[4/3] w-full bg-[#F3EFF2] overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8E3A59]"
      >
        <ProductVisual
          product={product}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          {/* Unboxed quiet metadata */}
          <div className="flex items-center justify-between gap-2 text-xs text-[#63565C]">
            <span className="truncate">{product.category}</span>
            <span className="inline-flex items-center gap-1 shrink-0 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-[#8E3A59] text-[#8E3A59]" aria-hidden="true" />
              <span>{product.rating.toFixed(1)}</span>
              <span aria-hidden="true">·</span>
              <span>{product.inStock ? 'In Stock' : 'Waitlist'}</span>
            </span>
          </div>

          <h3 className="font-display text-xl font-semibold text-[#1F171A] leading-snug">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'product', productId: product.id })}
              className="text-left hover:text-[#8E3A59] transition-colors focus-visible:outline-none focus-visible:underline"
            >
              {product.name}
            </button>
          </h3>

          <p className="text-sm text-[#63565C] leading-relaxed line-clamp-2">
            {product.shortDescription}
          </p>

          {recommendationReason && (
            <p className="pt-2 border-t border-[#E6DEE4] text-xs text-[#1F171A] leading-relaxed">
              <span className="font-semibold text-[#8E3A59]">Why recommended: </span>
              {recommendationReason}
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-[#F3EFF2] flex items-center justify-between gap-3">
          <span className="text-base font-semibold text-[#1F171A] tabular-nums">
            ${product.price.toFixed(2)}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'product', productId: product.id })}
              className="px-3 py-2 text-xs font-medium text-[#1F171A] border border-[#E6DEE4] rounded-lg hover:bg-[#F3EFF2] transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
            >
              View Details
            </button>
            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => addToCart(product)}
              className="px-3.5 py-2 text-xs font-medium text-white bg-[#8E3A59] rounded-lg hover:bg-[#742C47] disabled:bg-[#D5C8D0] disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
            >
              {product.inStock ? 'Add to Bag' : 'Sold Out'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
