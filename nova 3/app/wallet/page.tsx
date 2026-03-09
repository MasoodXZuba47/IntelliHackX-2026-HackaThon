"use client";

import React, { useEffect, useState } from 'react';
import { useUser } from '@/lib/UserContext';
import { Button } from '@/components/ui/button';

export default function WalletPage() {
  const { state, fetchWallet, redeemCoins } = useUser();
  const [loading, setLoading] = useState(false);
  const [redeemAmount, setRedeemAmount] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (state.user) fetchWallet(state.user.id);
  }, [state.user]);

  if (!state.user) {
    return (
      <div className="p-6">
        <h2 className="text-lg font-semibold">NovaCoin Wallet</h2>
        <p className="mt-3">Please sign in to view your NovaCoin balance and transactions.</p>
      </div>
    );
  }

  const balance = (state.user as any).novacoin_balance || 0;
  const rupee = (balance / 10).toFixed(2);

  const handleRedeem = async () => {
    setMessage(null);
    setLoading(true);
    const success = await redeemCoins(state.user!.id, redeemAmount);
    setLoading(false);
    if (success) {
      setMessage('Redeemed successfully');
      setRedeemAmount(0);
      await fetchWallet(state.user!.id);
    } else {
      setMessage('Redeem failed');
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold">NovaCoin Wallet</h2>
      <div className="mt-4 p-4 border rounded-lg inline-block">
        <div className="text-sm text-muted-foreground">Balance</div>
        <div className="text-2xl font-bold">🪙 {balance}</div>
        <div className="text-sm">Equivalent: ₹{rupee}</div>
      </div>

      <div className="mt-6">
        <h3 className="font-medium">Redeem</h3>
        <div className="flex items-center gap-2 mt-2">
          <input
            type="number"
            value={redeemAmount}
            onChange={(e) => setRedeemAmount(parseInt(e.target.value || '0'))}
            className="border px-2 py-1 rounded"
            min={1}
            max={balance}
          />
          <Button onClick={handleRedeem} disabled={loading || redeemAmount <= 0 || redeemAmount > balance}>
            Redeem
          </Button>
        </div>
        {message && <div className="mt-2 text-sm">{message}</div>}
      </div>

      <div className="mt-6">
        <h3 className="font-medium">Transaction History</h3>
        <div className="mt-2 space-y-2">
          {((state.user as any).transaction_history || []).map((t: any) => (
            <div key={t.id} className="p-2 border rounded">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">{t.product_name}</div>
                  <div className="text-xs text-muted-foreground">{t.platform} • {new Date(t.timestamp).toLocaleString()}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">{t.type === 'redeem' ? '-' : '+'}{t.coins_earned} 🪙</div>
                  <div className="text-xs text-muted-foreground">{t.type}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
