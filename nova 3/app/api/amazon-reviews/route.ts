import { NextRequest, NextResponse } from 'next/server';

// proxy that delegates to backend/amazon.ts utilities
import { fetchAmazonReviewsRemote } from '@/backend';
import { demoAmazonReviews } from '@/lib/demoReviews';
// Expects query parameters `asin` and optional `country` (default US).
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const asin = searchParams.get('asin');
  const country = searchParams.get('country') || 'US';

  if (!asin) {
    return NextResponse.json({ error: 'asin query parameter is required' }, { status: 400 });
  }

  try {
    const data = await fetchAmazonReviewsRemote(asin, country);
    return NextResponse.json(data);
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.warn(`Amazon reviews API failed (${errorMsg}), using demo data`);
    
    // Return demo reviews as fallback
    return NextResponse.json({
      ...demoAmazonReviews,
      source: 'demo',
      message: 'Demo data - API temporarily unavailable',
    });
  }
}
