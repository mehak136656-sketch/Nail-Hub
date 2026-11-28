import { ConsultationPreferences, Product, RecommendedProductItem } from '../types';

function budgetRange(tier: ConsultationPreferences['budgetTier']): [number, number] {
  switch (tier) {
    case 'Under $35':
      return [0, 38];
    case '$35 - $75':
      return [25, 80];
    case '$75 - $150':
      return [40, 155];
    case '$150+':
      return [30, 1000];
  }
}

function interestToCategories(interests: string[]): string[] {
  const map: Record<string, string[]> = {
    'Nail art tools': ['Nail Art Brushes', 'Nail Tools', 'Nail Art Accessories'],
    'Gel polish': ['Gel Nail Polishes', 'UV/LED Nail Lamps'],
    'Nail extensions': ['Nail Extensions', 'UV/LED Nail Lamps'],
    'Nail care': ['Nail Care Products', 'Nail Tools'],
    'Complete nail art kits': ['Nail Art Accessories', 'UV/LED Nail Lamps', 'Gel Nail Polishes'],
  };
  const categories = new Set<string>();
  for (const item of interests) {
    for (const c of map[item] || []) {
      categories.add(c);
    }
  }
  return Array.from(categories);
}

export function generateRecommendations(
  prefs: Omit<ConsultationPreferences, 'recommendedProductIds' | 'createdAt' | 'updatedAt'>,
  catalog: Product[]
): {
  primary: RecommendedProductItem[];
  complementary: RecommendedProductItem[];
  recommendedIds: string[];
} {
  const available = catalog.filter((p) => p.inStock);
  const [minPrice, maxPrice] = budgetRange(prefs.budgetTier);
  const desiredCategories = interestToCategories(prefs.productInterests);

  const ownsLamp = prefs.ownedProducts.includes('UV/LED Nail Lamp');
  const ownsBaseTop = prefs.ownedProducts.includes('Base & Top Coat');
  const wantsGelOrExtensions =
    prefs.productInterests.includes('Gel polish') ||
    prefs.productInterests.includes('Nail extensions') ||
    prefs.productInterests.includes('Complete nail art kits');

  const targetProduct = prefs.targetProductId
    ? available.find((p) => p.id === prefs.targetProductId) || null
    : null;

  const scored: RecommendedProductItem[] = available.map((product) => {
    let score = 0;
    const reasons: string[] = [];

    // 1. Target product match
    if (targetProduct && product.id === targetProduct.id) {
      score += 35;
      reasons.push(`Directly matches your selected focus product (${product.name}).`);
    }

    // 2. Category / interest match
    if (desiredCategories.includes(product.category)) {
      score += 24;
      reasons.push(`Aligned with your interest in ${product.category.toLowerCase()}.`);
    }

    // 3. Crucial dependency rule: Gel / Extensions without UV/LED Lamp
    if (product.category === 'UV/LED Nail Lamps' && wantsGelOrExtensions && !ownsLamp) {
      score += 36;
      reasons.push(
        'You selected gel nail products and do not yet own a curing lamp — essential to properly cure compatible gel layers.'
      );
    }

    // 4. Crucial dependency rule: Gel / Chrome without Base & Top Coat
    if (
      product.id === 'silk-base-top-duo' &&
      (wantsGelOrExtensions || prefs.preferredStyles.includes('Chrome')) &&
      !ownsBaseTop
    ) {
      score += 30;
      reasons.push(
        'Provides the HEMA-free rubber base and no-wipe glass top coat needed for 21-day wear and chrome finishes.'
      );
    }

    // 5. Nail Style match
    const matchedStyles = prefs.preferredStyles.filter((s) => product.styles.includes(s));
    if (matchedStyles.length > 0) {
      score += matchedStyles.length * 11;
      reasons.push(`Crafted for ${matchedStyles.join(', ')} nail artistry.`);
    }

    // 6. Color Palette match
    if (
      prefs.colorPalette === 'Iridescent Pearl & Chrome' &&
      (product.styles.includes('Chrome') || product.tags.includes('pearl'))
    ) {
      score += 14;
      reasons.push('Matches your Iridescent Pearl & Chrome palette.');
    } else if (
      (prefs.colorPalette === 'Sheer Nudes & Milky Rose' ||
        prefs.colorPalette === 'Deep Berry & Mulberry' ||
        prefs.colorPalette === 'Classic French & Ivory') &&
      product.id === 'atelier-gel-trio'
    ) {
      score += 16;
      reasons.push(`Features shades curated for your ${prefs.colorPalette} palette.`);
    }

    // 7. Experience level & audience match
    if (product.experienceLevels.includes(prefs.experienceLevel)) {
      score += 12;
      if (prefs.experienceLevel === 'Beginner') {
        reasons.push('Beginner-friendly control and forgiving formula.');
      } else if (prefs.experienceLevel === 'Professional') {
        reasons.push('Salon-grade endurance built for professional studio work.');
      }
    }

    if (
      prefs.recommendationAudience === 'Beginners' &&
      product.experienceLevels.includes('Beginner')
    ) {
      score += 6;
    } else if (
      prefs.recommendationAudience === 'Professionals' &&
      product.experienceLevels.includes('Professional')
    ) {
      score += 6;
    }

    // 8. Nail shape & length nuance
    if (product.nailShapes.includes(prefs.nailShape)) {
      score += 5;
    }
    if (
      (prefs.nailLength === 'Long' || prefs.nailShape === 'Coffin' || prefs.nailShape === 'Stiletto') &&
      product.category === 'Nail Extensions'
    ) {
      score += 12;
      reasons.push(`Ideal structure for ${prefs.nailLength.toLowerCase()} ${prefs.nailShape} silhouettes.`);
    }

    // 9. Budget alignment
    if (product.price >= minPrice && product.price <= maxPrice) {
      score += 12;
    } else if (product.price <= maxPrice + 15) {
      score += 4;
    } else {
      score -= 8;
    }

    // Deduplicate & fallback reason
    const uniqueReasons = Array.from(new Set(reasons));
    if (uniqueReasons.length === 0) {
      uniqueReasons.push(
        `Highly rated ${product.category.toLowerCase()} piece (${product.rating.toFixed(1)}★) compatible with your kit.`
      );
    }

    return {
      product,
      score,
      reasons: uniqueReasons.slice(0, 2),
      isComplementary: false,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  const primary = scored.slice(0, 4);
  const primaryIds = new Set(primary.map((item) => item.product.id));

  // Build complementary pairings from target product + top primary items
  const complementaryMap = new Map<string, RecommendedProductItem>();
  const seedSources = targetProduct
    ? [targetProduct, ...primary.map((p) => p.product)]
    : primary.map((p) => p.product);

  for (const source of seedSources) {
    for (const compId of source.complementaryProductIds) {
      if (primaryIds.has(compId) || complementaryMap.has(compId)) continue;
      const compProduct = available.find((p) => p.id === compId);
      if (!compProduct) continue;

      complementaryMap.set(compId, {
        product: compProduct,
        score: 0,
        reasons: [
          `Pairs directly with ${source.name} for complete cure, adhesion, and finish.`,
        ],
        isComplementary: true,
      });
    }
  }

  // Ensure at least 2 complementary suggestions if catalog permits
  if (complementaryMap.size < 2) {
    for (const candidate of scored.slice(4)) {
      if (!primaryIds.has(candidate.product.id) && !complementaryMap.has(candidate.product.id)) {
        complementaryMap.set(candidate.product.id, {
          ...candidate,
          reasons: [
            `Complements your primary routine (${candidate.product.compatibilityNotes}).`,
          ],
          isComplementary: true,
        });
      }
      if (complementaryMap.size >= 3) break;
    }
  }

  const complementary = Array.from(complementaryMap.values()).slice(0, 3);
  const recommendedIds = [
    ...primary.map((p) => p.product.id),
    ...complementary.map((p) => p.product.id),
  ];

  return { primary, complementary, recommendedIds };
}
