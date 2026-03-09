import { NextRequest, NextResponse } from 'next/server';
import { fetchAmazonReviewsRemote } from '@/backend/amazon';

export async function GET(req: NextRequest) {
  try {
    const asin = req.nextUrl.searchParams.get('asin');
    const country = req.nextUrl.searchParams.get('country') || 'US';
    
    if (!asin) {
      return NextResponse.json(
        { error: 'asin parameter required' },
        { status: 400 }
      );
    }

    const data = await fetchAmazonReviewsRemote(asin, country);
    return NextResponse.json({ ok: true, data });
  } catch (error: any) {
    console.error('Amazon reviews route error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}
