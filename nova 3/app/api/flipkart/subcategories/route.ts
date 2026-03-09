import { NextRequest, NextResponse } from 'next/server';
import { fetchFlipkartSubcategoriesRemote } from '@/backend/flipkart';

export async function GET(req: NextRequest) {
  try {
    const categoryId = req.nextUrl.searchParams.get('categoryId');
    if (!categoryId) {
      return NextResponse.json(
        { error: 'categoryId parameter required' },
        { status: 400 }
      );
    }

    const data = await fetchFlipkartSubcategoriesRemote(categoryId);
    return NextResponse.json({ ok: true, data });
  } catch (error: any) {
    console.error('Flipkart subcategories route error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch subcategories' },
      { status: 500 }
    );
  }
}
