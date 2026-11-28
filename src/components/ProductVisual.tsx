import React, { useState } from 'react';
import { Product } from '../types';

interface ProductVisualProps {
  product: Pick<Product, 'name' | 'category' | 'images' | 'svgIllustration'>;
  imageIndex?: number;
  className?: string;
}

function BespokeStudioSvg({ variant, category }: { variant?: string; category: string }) {
  if (variant === 'cuticle-elixir' || category === 'Nail Care Products') {
    return (
      <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="bg-care" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F8F4F6" />
            <stop offset="100%" stopColor="#ECE3E8" />
          </linearGradient>
          <linearGradient id="bottle-elixir" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E9C7CE" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#C48A9B" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <rect width="320" height="240" fill="url(#bg-care)" />
        <ellipse cx="160" cy="196" rx="56" ry="10" fill="#D9CED5" />
        <rect x="130" y="96" width="60" height="94" rx="14" fill="url(#bottle-elixir)" stroke="#8E3A59" strokeOpacity="0.25" strokeWidth="1.5" />
        <rect x="138" y="122" width="44" height="46" rx="4" fill="#FAF9FA" fillOpacity="0.88" />
        <text x="160" y="143" textAnchor="middle" fill="#1F171A" fontSize="9" fontFamily="serif" letterSpacing="1.5">MEHAK</text>
        <text x="160" y="156" textAnchor="middle" fill="#8E3A59" fontSize="7" letterSpacing="1">ELIXIR</text>
        <rect x="148" y="74" width="24" height="22" rx="3" fill="#D4B499" />
        <path d="M150 74 C150 48, 170 48, 170 74 Z" fill="#1F171A" />
      </svg>
    );
  }

  if (variant === 'base-top-duo') {
    return (
      <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="bg-duo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F5F2F4" />
            <stop offset="100%" stopColor="#E9E2E6" />
          </linearGradient>
        </defs>
        <rect width="320" height="240" fill="url(#bg-duo)" />
        <ellipse cx="122" cy="194" rx="38" ry="8" fill="#D6CCD2" />
        <ellipse cx="198" cy="194" rx="38" ry="8" fill="#D6CCD2" />
        {/* Bottle 1 - Silk Base */}
        <rect x="94" y="106" width="56" height="84" rx="10" fill="#FFFFFF" stroke="#D5C8D0" strokeWidth="1.5" />
        <rect x="111" y="54" width="22" height="52" rx="3" fill="#C9A882" />
        <text x="122" y="146" textAnchor="middle" fill="#1F171A" fontSize="8.5" fontFamily="serif" letterSpacing="1">SILK</text>
        <text x="122" y="158" textAnchor="middle" fill="#63565C" fontSize="7" letterSpacing="1">BASE</text>
        {/* Bottle 2 - Glass Top */}
        <rect x="170" y="106" width="56" height="84" rx="10" fill="#1F171A" />
        <rect x="187" y="54" width="22" height="52" rx="3" fill="#C9A882" />
        <text x="198" y="146" textAnchor="middle" fill="#FAF9FA" fontSize="8.5" fontFamily="serif" letterSpacing="1">GLASS</text>
        <text x="198" y="158" textAnchor="middle" fill="#E6DEE4" fontSize="7" letterSpacing="1">TOP</text>
      </svg>
    );
  }

  if (variant === 'cateye-gel') {
    return (
      <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="bg-cat" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F6F1F4" />
            <stop offset="100%" stopColor="#E6DCE2" />
          </linearGradient>
          <linearGradient id="velvet-sheen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8E3A59" />
            <stop offset="50%" stopColor="#D7A1B4" />
            <stop offset="100%" stopColor="#4A1D2F" />
          </linearGradient>
        </defs>
        <rect width="320" height="240" fill="url(#bg-cat)" />
        <ellipse cx="142" cy="196" rx="44" ry="8" fill="#D4C7CF" />
        <rect x="110" y="104" width="64" height="88" rx="12" fill="url(#velvet-sheen)" />
        <rect x="130" y="52" width="24" height="52" rx="3" fill="#C9A882" />
        <text x="142" y="149" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontFamily="serif" letterSpacing="1.4">VELVET</text>
        <text x="142" y="161" textAnchor="middle" fill="#F8EFF3" fontSize="6.5" letterSpacing="1">CAT-EYE</text>
        {/* Magnet Wand */}
        <rect x="204" y="76" width="16" height="114" rx="4" fill="#1F171A" />
        <rect x="204" y="76" width="16" height="22" rx="2" fill="#B9B2B6" />
        <circle cx="212" cy="176" r="11" fill="#8E3A59" opacity="0.25" />
      </svg>
    );
  }

  // Default / Manicure tools
  return (
    <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="bg-tools" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F7F5F6" />
          <stop offset="100%" stopColor="#EAE3E7" />
        </linearGradient>
      </defs>
      <rect width="320" height="240" fill="url(#bg-tools)" />
      <rect x="56" y="48" width="208" height="144" rx="12" fill="#FFFFFF" stroke="#E6DEE4" strokeWidth="1.5" />
      {/* Precision Cuticle Nipper */}
      <path d="M112 168 C108 134, 118 104, 128 84 L132 82 L134 106 C126 126, 124 148, 126 168" fill="none" stroke="#1F171A" strokeWidth="3" strokeLinecap="round" />
      <path d="M148 168 C152 134, 142 104, 132 84 L128 82 L126 106 C134 126, 136 148, 134 168" fill="none" stroke="#8E3A59" strokeWidth="2.5" strokeLinecap="round" />
      {/* Crescent File */}
      <path d="M180 76 C198 102, 198 142, 180 168 C192 168, 206 142, 206 122 C206 100, 192 76, 180 76 Z" fill="#E6DEE4" stroke="#63565C" strokeWidth="1" />
      {/* Pusher */}
      <rect x="224" y="78" width="6" height="90" rx="3" fill="#C9A882" />
    </svg>
  );
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  product,
  imageIndex = 0,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const src = product.images && product.images.length > 0 ? product.images[imageIndex] || product.images[0] : '';

  if (!src || imgFailed) {
    return (
      <div className={`w-full h-full bg-[#F3EFF2] overflow-hidden ${className}`}>
        <BespokeStudioSvg variant={product.svgIllustration} category={product.category} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={product.name}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};
