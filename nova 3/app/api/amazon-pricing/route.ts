import { NextRequest, NextResponse } from 'next/server';
import { fetchAmazonPricingInfo } from '@/backend/amazon';

export async function GET(request: NextRequest) {
  const asin = request.nextUrl.searchParams.get('asin');
  const domain = request.nextUrl.searchParams.get('domain') || 'de';

  if (!asin) {
    return NextResponse.json({ success: false, error: 'Missing asin parameter' }, { status: 400 });
  }

  try {
    const data = await fetchAmazonPricingInfo(asin, domain);
    if (!data) {
      return NextResponse.json({ success: false, error: 'No data returned' }, { status: 502 });
    }
    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error('pricing route error', err);
    return NextResponse.json({ success: false, error: 'Internal error' }, { status: 500 });
  }
}
