import { NextRequest, NextResponse } from 'next/server';
import { searchAmazonProducts, searchFlipkartProducts } from '@/backend/search';
import { amazonDemoData, flipkartDemoData, meeshoDemoData, findMatchingCategory } from '@/lib/demoData';
import { normalizeAmazon, normalizeFlipkart, normalizeMeesho } from '@/lib/normalizer';
import { handleAPIError } from '@/app/api/errorHandler';

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.get('q');

    if (!query || query.trim().length === 0) {
      return NextResponse.json(
        { error: 'Query parameter required' },
        { status: 400 }
      );
    }

    // if query looks like "iphone <num>", expand to include adjacent models
    function expandQuery(q: string): string[] {
      const m = q.match(/(iphone)\s*(\d+)/i);
      if (m) {
        const base = m[1];
        const num = parseInt(m[2], 10);
        const variants = new Set<string>();
        // include num-1, num, num+1, maybe num-2/num+2
        [num - 2, num - 1, num, num + 1, num + 2].forEach((n) => {
          if (n > 0) variants.add(`${base} ${n}`);
        });
        return Array.from(variants);
      }
      return [q];
    }

    const queries = expandQuery(query);
    console.log('[SEARCH] expanded queries:', queries);

    // perform searches for each variant and merge results
    let amazonResults: any[] = [];
    let flipkartResults: any[] = [];
    
    try {
      const results = await Promise.allSettled([
        (async () => {
          const results: any[] = [];
          for (const q of queries) {
            try {
              const res = await searchAmazonProducts(q);
              results.push(...res);
            } catch (err) {
              console.warn(`[SEARCH] Amazon search failed for query "${q}":`, err);
            }
          }
          return results;
        })(),
        (async () => {
          const results: any[] = [];
          for (const q of queries) {
            try {
              const res = await searchFlipkartProducts(q);
              results.push(...res);
            } catch (err) {
              console.warn(`[SEARCH] Flipkart search failed for query "${q}":`, err);
            }
          }
          return results;
        })()
      ]);
      
      if (results[0].status === 'fulfilled') amazonResults = results[0].value;
      if (results[1].status === 'fulfilled') flipkartResults = results[1].value;
    } catch (err) {
      console.error('[SEARCH] Promise settlement error:', err);
      // Continue with empty results, will fall back to demo data
    }

    // dedupe by asin/productId
    const uniqBy = (arr: any[], key: string) => {
      const seen = new Set();
      return arr.filter(item => {
        const v = item[key];
        if (seen.has(v)) return false;
        seen.add(v);
        return true;
      });
    };
    amazonResults = uniqBy(amazonResults, 'asin');
    flipkartResults = uniqBy(flipkartResults, 'productId');

    let amazonProducts = amazonResults;
    let flipkartProducts = flipkartResults;
    let meeshoProducts: any[] = [];

    // Fallback to demo data if real APIs returned nothing
    if (amazonProducts.length === 0) {
      console.log(`[SEARCH] Using Amazon demo data fallback for "${query}"`);
      const category = findMatchingCategory(query);
      if (category && amazonDemoData[category as keyof typeof amazonDemoData]) {
        const demoRaw = amazonDemoData[category as keyof typeof amazonDemoData] as any[];
        const normalized = normalizeAmazon(demoRaw);
        // Show all available demo products
        amazonProducts = normalized.map(p => ({
          asin: p.id.replace('amazon-', ''),
          product_title: p.title,
          product_price: String(p.price),
          product_original_price: p.originalPrice ? String(p.originalPrice) : undefined,
          product_star_rating: String(p.rating),
          product_num_ratings: String(p.reviewCount),
          product_url: p.productUrl,
          product_photo: p.image,
        }));
        console.log(`[SEARCH] Amazon: ${amazonProducts.length} products loaded`);
      }
    }

    if (flipkartProducts.length === 0) {
      console.log(`[SEARCH] Using Flipkart demo data fallback for "${query}"`);
      const category = findMatchingCategory(query);
      if (category && flipkartDemoData[category as keyof typeof flipkartDemoData]) {
        const demoRaw = flipkartDemoData[category as keyof typeof flipkartDemoData] as any[];
        const normalized = normalizeFlipkart(demoRaw);
        // Show all available demo products
        flipkartProducts = normalized.map(p => ({
          productTitle: p.title,
          productPrice: String(p.price),
          productOriginalPrice: p.originalPrice ? String(p.originalPrice) : undefined,
          productRating: String(p.rating),
          productImageUrl: p.image,
          productUrl: p.productUrl,
          productId: p.id.replace('flipkart-', ''),
        }));
        console.log(`[SEARCH] Flipkart: ${flipkartProducts.length} products loaded`);
      }
    }

    // Meesho data (demo only, no API available). skip if query targets phones
    const category = findMatchingCategory(query);
    const isPhoneCat = category === 'iphone' || category === 'samsung';
    if (!isPhoneCat) {
      console.log(`[SEARCH] Loading Meesho demo data for "${query}"`);
      if (category && meeshoDemoData[category as keyof typeof meeshoDemoData]) {
        const demoRaw = meeshoDemoData[category as keyof typeof meeshoDemoData] as any[];
        const normalized = normalizeMeesho(demoRaw);
        // Show all available demo products
        meeshoProducts = normalized.map(p => ({
          productId: p.id.replace('meesho-', ''),
          title: p.title,
          price: String(p.price),
          originalPrice: p.originalPrice ? String(p.originalPrice) : undefined,
          rating: String(p.rating),
          reviewCount: String(p.reviewCount),
          imageUrl: p.image,
          url: p.productUrl,
        }));
      console.log(`[SEARCH] Meesho: ${meeshoProducts.length} products loaded`);
    }
  }

    const totalResults = amazonProducts.length + flipkartProducts.length + meeshoProducts.length;
    console.log(`[SEARCH] Total results for "${query}": ${totalResults} (Amazon: ${amazonProducts.length}, Flipkart: ${flipkartProducts.length}, Meesho: ${meeshoProducts.length})`);

    return NextResponse.json({
      query,
      amazon: amazonProducts,
      flipkart: flipkartProducts,
      meesho: meeshoProducts,
      totalResults,
    });
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json(
      { error: 'Search failed' },
      { status: 500 }
    );
  }
}
