'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { useUser } from '@/lib/UserContext';

export function NovaCoinPill() {
  const { state } = useUser();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const balance = Math.round((state.user?.novacoin_balance || 0));
  const rupeesValue = Math.floor(balance / 10); // 10 coins = ₹1

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }

    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showDropdown]);

  if (!state.user) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 rounded-full transition-all duration-200 shadow-sm hover:shadow-md"
      >
        {/* Coin Icon */}
        <div className="flex items-center justify-center text-lg">
          🪙
        </div>
        {/* Balance */}
        <span className="font-semibold text-sm text-amber-950">
          {balance.toLocaleString()}
        </span>
        {/* Dropdown Chevron */}
        <ChevronDown 
          className={`h-3.5 w-3.5 text-amber-900 transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown Menu */}
      {showDropdown && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-40"
            onClick={() => setShowDropdown(false)}
          />
          
          {/* Dropdown Content */}
          <div className="absolute right-0 top-full mt-2 w-64 bg-card rounded-xl shadow-xl border border-border z-50 animate-slide-up overflow-hidden">
            {/* Balance Section */}
            <div className="p-4 border-b bg-gradient-to-r from-amber-50/50 to-orange-50/50 dark:from-amber-950/20 dark:to-orange-950/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground font-medium">NovaCoin Balance</span>
                <div className="text-xl">🪙</div>
              </div>
              <div className="text-2xl font-bold text-amber-700 dark:text-amber-400 mb-2">
                {balance.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">
                = ₹{rupeesValue.toLocaleString()} rupee value
              </div>
            </div>

            {/* Actions */}
            <div className="p-3 space-y-2">
              <a
                href="/wallet"
                onClick={() => setShowDropdown(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted transition-colors text-left text-sm font-medium group"
              >
                <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-muted group-hover:bg-primary/10 transition-colors">
                  <span className="text-lg">💳</span>
                </div>
                <span>View Wallet</span>
              </a>

              <div className="px-3 py-2.5 rounded-lg bg-muted/50">
                <div className="text-xs text-muted-foreground font-semibold mb-1">
                  How to Earn
                </div>
                <div className="text-xs space-y-1 text-muted-foreground">
                  <div>• Click affiliate links: +10 coins</div>
                  <div>• Set price alerts: +5 coins</div>
                  <div>• Share deals: +15 coins</div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-4 py-3 border-t bg-muted/30 text-center">
              <a
                href="/wallet"
                onClick={() => setShowDropdown(false)}
                className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors"
              >
                Redeem Coins →
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
