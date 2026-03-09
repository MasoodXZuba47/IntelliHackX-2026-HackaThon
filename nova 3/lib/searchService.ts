// Enhanced Search Service with all features

import { NormalizedProduct, ProductGroup, SearchResult, Platform, SortOption, SearchFilters } from './types';
import { normalizeAmazon, normalizeFlipkart, normalizeMeesho } from './normalizer';
import { 
  mergeProducts, 
  buildProductGroups, 
  applyFilters,
  buildSearchResult 
} from './comparisonEngine';
import { 
  amazonDemoData, 
  flipkartDemoData, 
  meeshoDemoData, 
  findMatchingCategory 
} from './demoData';
import { fetchSearchResults } from './searchApi';

// Simple in-memory cache
const cache = new Map<string, { result: SearchResult; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/**
 * Fetch real Amazon products via API
 */
async function fetchAmazonProducts(query: string): Promise<NormalizedProduct[]> {
  try {
    const results = await fetchSearchResults(query);
    let amazonProducts = results.amazon || [];

    if (amazonProducts.length > 0) {
      const normalized = normalizeAmazon(amazonProducts);
      // if any normalized product lacks an image, try backend fetch
      const { fetchAmazonProductImage } = await import('@/backend/images');
      await Promise.all(normalized.map(async p => {
        if ((!p.image || p.image.length === 0) && p.id.startsWith('amazon-')) {
          const asin = p.id.replace('amazon-', '');
          const img = await fetchAmazonProductImage(asin);
          if (img) {
            p.image = img;
          }
        }
      }));
      return normalized;
    }
  } catch (error) {
    console.warn('Amazon API search failed, falling back to demo data:', error);
  }

  // Fallback to demo data
  const category = findMatchingCategory(query);
  if (category && amazonDemoData[category]) {
    return normalizeAmazon(amazonDemoData[category]);
  }

  return [];
}

/**
 * Fetch real Flipkart products via API
 */
async function fetchFlipkartProducts(query: string): Promise<NormalizedProduct[]> {
  try {
    const results = await fetchSearchResults(query);
    let flipkartProducts = results.flipkart || [];

    if (flipkartProducts.length > 0) {
      const normalized = normalizeFlipkart(flipkartProducts);
      const { fetchFlipkartProductImage } = await import('@/backend/images');
      await Promise.all(normalized.map(async p => {
        if ((!p.image || p.image.length === 0) && p.id.startsWith('flipkart-')) {
          const pid = p.id.replace('flipkart-', '');
          const img = await fetchFlipkartProductImage(pid);
          if (img) {
            p.image = img;
          }
        }
      }));
      return normalized;
    }
  } catch (error) {
    console.warn('Flipkart API search failed, falling back to demo data:', error);
  }

  // Fallback to demo data
  const category = findMatchingCategory(query);
  if (category && flipkartDemoData[category]) {
    return normalizeFlipkart(flipkartDemoData[category]);
  }

  return [];
}

/**
 * Fetch Meesho products (demo data only, no API available)
 */
async function fetchMeeshoProducts(query: string): Promise<NormalizedProduct[]> {
  // do not even look for Meesho items if query clearly points to smartphones
  const category = findMatchingCategory(query);
  const isPhoneCat = category === 'iphone' || category === 'samsung';
  if (isPhoneCat) {
    // optimization: Meesho doesn't stock phones, skip entirely
    console.log('[SEARCH] Skipping Meesho fetch for smartphone category');
    return [];
  }

  if (category && meeshoDemoData[category]) {
    return normalizeMeesho(meeshoDemoData[category]);
  }
  
  return [];
}

/**
 * Unified search function - fetches from all platforms in parallel
 */
export async function unifiedSearch(
  query: string,
  filters: SearchFilters = {}
): Promise<SearchResult> {
  const normalizedQuery = query.toLowerCase().trim();
  
  // Build cache key
  const cacheKey = JSON.stringify({ query: normalizedQuery, filters });
  const cached = cache.get(cacheKey);
  
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.result;
  }
  
  // determine category early so we can adjust platform behaviour
  const category = findMatchingCategory(normalizedQuery);
  const isPhoneCat = category === 'iphone' || category === 'samsung';

  // Fetch from all platforms in parallel (resilient)
  console.log(`[SEARCH] Fetching from all platforms for "${normalizedQuery}" category=${category}`);

  // if caller passed a platform list, remove meesho when under smartphones
  if (isPhoneCat && filters.platforms) {
    filters.platforms = filters.platforms.filter(p => p.toLowerCase() !== 'meesho');
  }

  const promises = [
    fetchAmazonProducts(normalizedQuery),
    fetchFlipkartProducts(normalizedQuery),
  ];
  // only try Meesho if the category isn't smartphones
  if (!isPhoneCat) {
    promises.push(fetchMeeshoProducts(normalizedQuery));
  }
  const settled = await Promise.allSettled(promises);
  const amazonProducts = settled[0];
  const flipkartProducts = settled[1];
  const meeshoProducts = !isPhoneCat ? settled[2] : { status: 'fulfilled', value: [] };
  
  // Extract successful results
  const amazon = amazonProducts.status === 'fulfilled' ? amazonProducts.value : [];
  const flipkart = flipkartProducts.status === 'fulfilled' ? flipkartProducts.value : [];
  const meesho = meeshoProducts.status === 'fulfilled' ? meeshoProducts.value : [];
  
  console.log(`[SEARCH] Results: Amazon=${amazon.length}, Flipkart=${flipkart.length}, Meesho=${meesho.length} (category=${category})`);
  
  // Merge all products
  let allProducts = mergeProducts(amazon, flipkart, meesho);
  // safety: drop meesho entries if category resolved to a phone keyword
  if (isPhoneCat) {
    allProducts = allProducts.filter(p => p.source.toLowerCase() !== 'meesho');
  }
  console.log(`[SEARCH] Merged total: ${allProducts.length} products`);
  
  // Build product groups
  let groups = buildProductGroups(allProducts);
  console.log(`[SEARCH] Ranking: ${groups.length} product groups ready for display`);
  
  // Apply filters
  groups = applyFilters(groups, filters);
  console.log(`[SEARCH] After filters: ${groups.length} groups, ${groups.reduce((sum, g) => sum + g.products.length, 0)} products`);
  
  // Build final result
  const result = buildSearchResult(query, groups, filters);
  
  // Cache result
  cache.set(cacheKey, { result, timestamp: Date.now() });
  
  return result;
}

/**
 * Get product by ID
 */
export function getProductFromGroups(
  groups: ProductGroup[],
  productId: string
): { product: NormalizedProduct; group: ProductGroup } | null {
  for (const group of groups) {
    const product = group.products.find(p => p.id === productId);
    if (product) {
      return { product, group };
    }
  }
  return null;
}

/**
 * Get all available categories for suggestions
 */
export function getSearchSuggestions(): string[] {
  return [
    'iPhone 15',
    'Samsung Galaxy S24',
    'Headphones',
    'MacBook Laptop',
    'Apple Watch',
  ];
}

/**
 * Get trending products (mock)
 */
export function getTrendingSearches(): string[] {
  return [
    'iPhone 15 Pro Max',
    'Samsung S24 Ultra',
    'Sony WH-1000XM5',
    'MacBook Air M3',
    'Apple Watch Series 9',
  ];
}
