import { NextRequest, NextResponse } from 'next/server';
import { fetchProductDetailsWithCache } from '@/backend/productDetails';
import { handleAPIError } from '@/app/api/errorHandler';

/**
 * Proxy endpoint for fetching product details from RapidAPI.
 * Expects: GET /api/product-details?url={encoded-product-url}
 *
 * Example:
 *   GET /api/product-details?url=https%3A%2F%2Fwww.amazon.in%2Fs%3Fk%3Diphone
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const productUrl = searchParams.get('url');

    if (!productUrl) {
      return NextResponse.json(
        { error: 'url query parameter is required' },
        { status: 400 }
      );
    }

    const data = await fetchProductDetailsWithCache(productUrl);
    
    // Check if the response has an error field
    if (data && typeof data === 'object' && 'error' in data && !('image' in data)) {
      return NextResponse.json(
        { 
          error: data.error || 'Failed to fetch product details',
          details: data.details || undefined
        },
        { status: data.statusCode || 503 }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    return handleAPIError(error, 'ProductDetails');
  }
}
