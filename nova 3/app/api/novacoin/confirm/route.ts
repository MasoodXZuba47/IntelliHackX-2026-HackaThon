import { NextResponse } from 'next/server';
import { getClickById, markClickRewarded, saveTransaction, getUserBalance, getUserTransactions } from '@/backend/novacoinStore';

function computeCoins(amount: number, model: string = 'percent') {
  if (model === 'flat') {
    if (amount >= 10000) return 500;
    if (amount >= 100) return 100;
    return 0;
  }
  // percent model: 2% of price, then convert ₹ to coins (10 coins = ₹1)
  // coins = amount * 0.02 * 10 = amount * 0.2
  return Math.round(amount * 0.2);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { clickId, userId, purchaseAmount, model } = body;
    if (!userId) return NextResponse.json({ error: 'missing userId' }, { status: 400 });

    let amount = purchaseAmount || 0;
    let click = null;
    if (clickId) {
      click = getClickById(clickId);
      if (!click) return NextResponse.json({ error: 'click not found' }, { status: 404 });
      if (click.rewarded) return NextResponse.json({ error: 'already rewarded' }, { status: 409 });
      amount = amount || click.purchaseAmount || 0;
    }

    const coins = computeCoins(amount, model || 'percent');
    const tx = {
      id: `tx-${Date.now()}`,
      userId,
      product_name: (click && click.productName) || 'purchase',
      platform: (click && click.platform) || 'Amazon',
      purchase_amount: amount,
      coins_earned: coins,
      type: 'earn' as const,
      timestamp: new Date().toISOString(),
    };

    saveTransaction(tx);
    if (clickId) markClickRewarded(clickId);

    const balance = getUserBalance(userId);
    const transactions = getUserTransactions(userId);
    return NextResponse.json({ ok: true, balance, transactions, transaction: tx });
  } catch (e) {
    console.error('confirm error', e);
    return NextResponse.json({ error: 'internal' }, { status: 500 });
  }
}
