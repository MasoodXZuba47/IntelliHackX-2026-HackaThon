import { NextResponse } from 'next/server';
import { saveClick } from '@/backend/novacoinStore';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, productId, productName, platform, purchaseAmount, productUrl } = body;
    if (!userId || !productId || !productName) {
      return NextResponse.json({ error: 'missing fields' }, { status: 400 });
    }

    const click = {
      id: `click-${Date.now()}`,
      userId,
      productId,
      productName,
      platform,
      purchaseAmount: purchaseAmount || 0,
      productUrl: productUrl || null,
      timestamp: new Date().toISOString(),
      rewarded: false,
    };

    saveClick(click);
    return NextResponse.json({ ok: true, clickId: click.id });
  } catch (e) {
    console.error('click error', e);
    return NextResponse.json({ error: 'internal' }, { status: 500 });
  }
}
