import { NextResponse } from 'next/server';
import { redeemUserCoins, saveTransaction, getUserBalance, getUserTransactions } from '@/backend/novacoinStore';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, coins } = body;
    if (!userId || typeof coins !== 'number') return NextResponse.json({ error: 'missing fields' }, { status: 400 });

    const ok = redeemUserCoins(userId, coins);
    if (!ok) return NextResponse.json({ error: 'insufficient balance' }, { status: 400 });

    const tx = {
      id: `tx-${Date.now()}`,
      userId,
      product_name: 'redeem',
      platform: 'Multi',
      purchase_amount: 0,
      coins_earned: coins,
      type: 'redeem' as const,
      timestamp: new Date().toISOString(),
    };

    saveTransaction(tx);
    const balance = getUserBalance(userId);
    const transactions = getUserTransactions(userId);
    return NextResponse.json({ ok: true, balance, transactions });
  } catch (e) {
    console.error('redeem error', e);
    return NextResponse.json({ error: 'internal' }, { status: 500 });
  }
}
