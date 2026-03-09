import { NextRequest, NextResponse } from 'next/server';

// Proxy for Flipkart RapidAPI endpoint, now using backend helper
import { fetchFlipkartSubcategoriesRemote } from '@/backend';

// Demo subcategories for fallback
const demoSubcategories = {
  subcategories: [
    { name: 'Smartphones', id: 'subcategories-smartphones', count: 2500 },
    { name: 'Laptops', id: 'subcategories-laptops', count: 1200 },
    { name: 'Headphones', id: 'subcategories-headphones', count: 800 },
    { name: 'Smartwatches', id: 'subcategories-smartwatches', count: 450 },
    { name: 'Shoes', id: 'subcategories-shoes', count: 3100 },
  ],
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const categoryId = searchParams.get('categoryId');

  if (!categoryId) {
    return NextResponse.json({ error: 'categoryId query parameter required' }, { status: 400 });
  }

  try {
    const data = await fetchFlipkartSubcategoriesRemote(categoryId);
    return NextResponse.json(data);
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.warn(`Flipkart subcategories failed (${errorMsg}), using demo data`);
    
    // Return demo subcategories as fallback
    return NextResponse.json({
      ...demoSubcategories,
      source: 'demo',
      message: 'Demo data - API temporarily unavailable',
    });
  }
}
