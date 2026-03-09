'use client';

import { useState, useCallback } from 'react';
import { SearchBar } from '@/components/SearchBar';
import { unifiedSearch } from '@/lib/searchService';
import { SearchResult, Platform, NormalizedProduct } from '@/lib/types';
import { cn } from '@/lib/utils';
import { formatPrice } from '@/lib/scoreEngines';
import { bestSaleMonth, predictTrend } from '@/components/PriceInsights';
import dynamic from 'next/dynamic';
const PriceInsights = dynamic(() => import('@/components/PriceInsights'), { ssr: false });
import { Button } from '@/components/ui/button';
import { useUser } from '@/lib/UserContext';

const CATEGORIES = ['Mobile', 'Laptop', 'Audio'];

export default function InsightsPage() {
  const { addRecentSearch, state } = useUser();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [compareList, setCompareList] = useState<SearchResult['groups']>([]);

  const handleSearch = useCallback(async (q: string) => {
    setLoading(true);
    addRecentSearch(q);
    try {
      const r = await unifiedSearch(q, {});
      setResult(r);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [addRecentSearch]);

  const filteredGroups = result?.groups.filter(g => {
    if (!category) return true;
    return g.title.toLowerCase().includes(category.toLowerCase());
  }) || [];

  const toggleCompare = (group: typeof filteredGroups[0]) => {
    setCompareList((prev) => {
      const exists = prev.find(p => p.groupId === group.groupId);
      if (exists) return prev.filter(p => p.groupId !== group.groupId);
      if (prev.length >= 2) return prev; // max 2
      return [...prev, group];
    });
  };

  return (
    <div className="min-h-screen dark bg-gray-900 text-gray-100">
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold mb-4">AI Insights Dashboard</h1>
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
            <SearchBar
              onSearch={(q) => { setQuery(q); handleSearch(q); }}
              suggestions={[...state.recentSearches]}
              className="w-full"
            />
          </div>
          <div className="flex items-center gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(category === cat ? null : cat)}
                className={cn(
                  'px-4 py-2 rounded-full text-sm transition',
                  category === cat ? 'bg-primary text-primary-foreground' : 'bg-muted'
                )}
              >{cat}</button>
            ))}
          </div>
        </div>

        {loading && <p>Loading insights…</p>}

        {compareList.length === 2 && (
          <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {compareList.map((g) => {
              const prod = g.cheapest;
              return (
                <div key={g.groupId} className="bg-card/60 backdrop-blur rounded-2xl p-6 shadow">
                  <h3 className="text-lg font-semibold mb-2 truncate">{g.title}</h3>
                  <div className="space-y-2 text-sm">
                    <div>Current: {formatPrice(prod.price)}</div>
                    <div>Lowest: {formatPrice(prod.priceHistory.lowestPrice)}</div>
                    <div>Highest: {formatPrice(prod.priceHistory.highestPrice)}</div>
                    {bestSaleMonth(prod.priceHistory.history) && (
                      <div>Best Sale: {bestSaleMonth(prod.priceHistory.history)?.month}</div>
                    )}
                    <div>AI Score: {Math.round(prod.valueScore)}</div>
                    <div>Prediction: {predictTrend(prod.priceHistory.history,5).trend}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && filteredGroups.length === 0 && query && (
          <p className="text-center text-muted-foreground">No insights found for &quot;{query}&quot;</p>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredGroups.map((group) => {
            const prod = group.cheapest;
            const selected = compareList.some(p => p.groupId === group.groupId);
            return (
              <div
                key={group.groupId}
                className="relative bg-card/60 backdrop-blur rounded-2xl p-6 shadow hover:shadow-2xl transition-shadow"
              >
                <label className="absolute top-3 right-3 flex items-center gap-1 text-xs">
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => toggleCompare(group)}
                    className="accent-primary"
                  />
                  <span>Select</span>
                </label>
                <h2 className="text-xl font-semibold mb-2 line-clamp-1">{group.title}</h2>
                <PriceInsights priceHistory={prod.priceHistory} dealScore={Math.round(prod.valueScore)} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
