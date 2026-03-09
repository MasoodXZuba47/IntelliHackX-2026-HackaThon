import { NextResponse } from 'next/server';
import { getUserBalance, getUserTransactions } from '@/backend/novacoinStore';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const userId = url.searchParams.get('userId');
    if (!userId) return NextResponse.json({ error: 'missing userId' }, { status: 400 });
    const balance = getUserBalance(userId);
    const transactions = getUserTransactions(userId);
    return NextResponse.json({ ok: true, balance, transactions });
  } catch (e) {
    console.error('wallet error', e);
    return NextResponse.json({ error: 'internal' }, { status: 500 });
  }
}
