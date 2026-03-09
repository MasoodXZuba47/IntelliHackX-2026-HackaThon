'use client';

import React from 'react';
import { PriceHistory } from '@/lib/types';
import { formatPrice } from '@/lib/scoreEngines';
import { cn } from '@/lib/utils';
import { ArrowDown, ArrowUp, Minus } from 'lucide-react';

function computeStats(history: { date: string; price: number }[]) {
  if (!history || history.length === 0) return null;
  const prices = history.map(h => h.price).filter(p => typeof p === 'number' && !Number.isNaN(p));
  if (prices.length === 0) return null;
  const lowest = Math.min(...prices);
  const highest = Math.max(...prices);
  const sum = prices.reduce((s, v) => s + v, 0);
  const avg = sum / prices.length;
  const current = prices[prices.length - 1];
  return { lowest, highest, avg, current };
}

function monthName(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleString('default', { month: 'long' });
}

const SALE_MAP: Record<string, string> = {
  January: 'Republic Day',
  August: 'Independence Day',
  October: 'Diwali',
  November: 'Black Friday',
};

function bestSaleMonth(history: { date: string; price: number }[]) {
  if (!history || history.length === 0) return null;
  // group by year-month
  const perMonth: Record<string, { sum: number; count: number }> = {};
  history.forEach(h => {
    const d = new Date(h.date);
    if (isNaN(d.getTime())) return;
    const key = `${d.getFullYear()}-${d.getMonth()+1}`; // e.g., 2025-8
    if (!perMonth[key]) perMonth[key] = { sum: 0, count: 0 };
    perMonth[key].sum += h.price;
    perMonth[key].count += 1;
  });
  const avgByMonth: Array<{ key: string; avg: number; monthName: string }> = Object.keys(perMonth).map(k => {
    const [y, m] = k.split('-').map(Number);
    const obj = perMonth[k];
    const dateLike = new Date(y, m - 1, 1);
    return { key: k, avg: obj.sum / obj.count, monthName: dateLike.toLocaleString('default', { month: 'long' }) };
  });
  if (avgByMonth.length === 0) return null;
  // find lowest average
  avgByMonth.sort((a, b) => a.avg - b.avg);
  const best = avgByMonth[0];
  const event = SALE_MAP[best.monthName] || null;
  return { month: best.monthName, event, avg: best.avg };
}

function predictTrend(history: { date: string; price: number }[], lookback = 5) {
  if (!history || history.length === 0) return { trend: 'stable', confidence: 50, explanation: 'insufficient data' };
  const pts = history.slice(-lookback).map(h => h.price);
  if (pts.length < 2) return { trend: 'stable', confidence: 45, explanation: 'not enough recent points' };
  // compute relative percent changes
  const diffs: number[] = [];
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const cur = pts[i];
    if (prev === 0) continue;
    diffs.push((cur - prev) / prev);
  }
  if (diffs.length === 0) return { trend: 'stable', confidence: 45, explanation: 'flat history' };
  const avgPct = diffs.reduce((s, v) => s + v, 0) / diffs.length;
  const signCount = diffs.filter(d => d < 0).length;
  const consistency = Math.max(signCount, diffs.length - signCount) / diffs.length; // fraction consistent
  // volatility = stddev of diffs
  const mean = avgPct;
  const variance = diffs.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / diffs.length;
  const stddev = Math.sqrt(variance);

  // Determine trend
  let trend: 'down' | 'up' | 'stable' = 'stable';
  const THRESH = 0.003; // 0.3% per step threshold
  if (avgPct < -THRESH) trend = 'down';
  else if (avgPct > THRESH) trend = 'up';
  else trend = 'stable';

  // Confidence: base + consistency*30 - volatility*100
  let confidence = Math.round(40 + consistency * 40 - Math.min(stddev * 200, 30));
  confidence = Math.max(30, Math.min(95, confidence));

  let explanation = '';
  if (trend === 'down') explanation = 'Recent data shows consistent decreases.';
  else if (trend === 'up') explanation = 'Prices have been climbing recently.';
  else explanation = 'Price movements have been mixed; expect stability.';

  return { trend, confidence, avgPct, stddev, consistency, explanation };
}

export function PriceInsights({ priceHistory, dealScore }: { priceHistory: PriceHistory; dealScore?: number }) {
  const [period, setPeriod] = React.useState<'week' | 'month'>('month');
  const [animatedConf, setAnimatedConf] = React.useState(0);
  const [countdown, setCountdown] = React.useState<number | null>(null);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const stats = computeStats(priceHistory.history);
  if (!stats) return null;
  const sale = bestSaleMonth(priceHistory.history);
  const pred = predictTrend(priceHistory.history, 5);

  const { lowest, highest, avg, current } = stats;
  const range = Math.max(1, highest - lowest);
  const pct = (value: number) => Math.round(((value - lowest) / range) * 100);

  // countdown logic: if downtrend with high confidence, set a 48h timer
  React.useEffect(() => {
    if (pred.trend === 'down' && pred.confidence > 60) {
      const deadline = Date.now() + 48 * 3600 * 1000;
      const tick = () => {
        const diff = Math.max(0, deadline - Date.now());
        setCountdown(Math.ceil(diff / 1000));
        if (diff <= 0) clearInterval(id);
      };
      tick();
      const id = setInterval(tick, 1000);
      return () => clearInterval(id);
    } else {
      setCountdown(null);
    }
  }, [pred]);

  // animate confidence
  React.useEffect(() => {
    let start = 0;
    const step = () => {
      start += 2;
      if (start >= pred.confidence) {
        setAnimatedConf(pred.confidence);
      } else {
        setAnimatedConf(start);
        requestAnimationFrame(step);
      }
    };
    step();
  }, [pred.confidence]);

  const predLabel = pred.trend === 'down' ? 'Buy Now' : pred.trend === 'up' ? 'Wait' : 'Monitor';
  const predColor = pred.trend === 'down' ? 'bg-success text-success-foreground' : pred.trend === 'up' ? 'bg-destructive text-destructive-foreground' : 'bg-sky-500 text-sky-50';

  // slice history based on period
  const histSlice = React.useMemo(() => {
    const days = period === 'week' ? 7 : 30;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return priceHistory.history.filter(h => new Date(h.date) >= cutoff);
  }, [period, priceHistory.history]);

  // sparkline path
  const sparkline = React.useMemo(() => {
    const w = 200, h = 50;
    if (!histSlice || histSlice.length === 0) return '';
    const prices = histSlice.map(h => h.price);
    const lo = Math.min(...prices);
    const hi = Math.max(...prices);
    const pts = prices.map((p, i) => {
      const x = (i / (prices.length - 1)) * w;
      const y = hi === lo ? h / 2 : h - ((p - lo) / (hi - lo)) * h;
      return `${x},${y}`;
    });
    return `M${pts.join(' L')}`;
  }, [histSlice]);

  // initialize marker to neutral values on server; compute real coords on client after mount
  const [marker, setMarker] = React.useState({ cx: 0, cy: 0, r: 0, title: '' });
  React.useEffect(() => {
    if (!histSlice || histSlice.length === 0) {
      setMarker({ cx: 0, cy: 0, r: 0, title: '' });
      return;
    }
    const last = histSlice[histSlice.length - 1];
    const lo = Math.min(...histSlice.map(h => h.price));
    const hi = Math.max(...histSlice.map(h => h.price));
    const cx = 200; // last point
    const cy = hi === lo ? 25 : 50 - ((last.price - lo) / (hi - lo)) * 50;
    const r = 4;
    const title = `${new Date(last.date).toLocaleDateString()}: ${formatPrice(last.price)}`;
    setMarker({ cx, cy, r, title });
  }, [histSlice]);

  // best time badge
  const showBuyBadge = current <= lowest * 1.05;

  return (
    <div className="space-y-6 bg-card/60 backdrop-blur rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-shadow">
      {/* header with period toggle and deal score */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            className={cn('px-3 py-1 rounded-full text-xs transition', period === 'week' ? 'bg-primary text-primary-foreground' : 'bg-muted')}
            onClick={() => setPeriod('week')}
          >Week</button>
          <button
            className={cn('px-3 py-1 rounded-full text-xs transition', period === 'month' ? 'bg-primary text-primary-foreground' : 'bg-muted')}
            onClick={() => setPeriod('month')}
          >Month</button>
        </div>
        {dealScore !== undefined && (
          <div className="text-sm font-medium">Deal Score: <span className="font-bold">{dealScore}</span></div>
        )}
      </div>

      {/* sparkline chart with tooltip container */}
      <div className="relative">
        <svg width={200} height={50} className="block">
          <path d={sparkline} fill="none" stroke="#4ade80" strokeWidth={2} />
          {mounted && (
            <circle
              cx={marker.cx}
              cy={marker.cy}
              r={marker.r}
              className="fill-white stroke-primary stroke-2 cursor-pointer"
            >
              <title>{marker.title}</title>
            </circle>
          )}
        </svg>
        {/* tooltip placeholder (could be improved) */}
      </div>
      {showBuyBadge && (
        <div className="inline-block px-2 py-1 text-xs bg-success/20 text-success rounded-full">Best Time to Buy</div>
      )}

      {/* stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
        <div className="p-2 rounded-lg bg-muted/60 text-center">
          <div className="text-xs text-muted-foreground">Lowest</div>
          <div className="font-semibold">{formatPrice(lowest)}</div>
        </div>
        <div className="p-2 rounded-lg bg-muted/60 text-center">
          <div className="text-xs text-muted-foreground">Average</div>
          <div className="font-semibold">{formatPrice(avg)}</div>
        </div>
        <div className="p-2 rounded-lg bg-muted/60 text-center">
          <div className="text-xs text-muted-foreground">Highest</div>
          <div className="font-semibold">{formatPrice(highest)}</div>
        </div>
        <div className="p-2 rounded-lg bg-muted/60 text-center">
          <div className="text-xs text-muted-foreground">Current</div>
          <div className="font-semibold">{formatPrice(current)}</div>
        </div>
      </div>

      {/* sale month */}
      {sale && (
        <div className="p-3 rounded-lg bg-muted/60">
          <div className="text-sm text-muted-foreground">Best Sale Month</div>
          <div className="font-semibold">{sale.month}{sale.event ? ` (${sale.event})` : ''}</div>
        </div>
      )}

      {/* prediction card */}
      <div className={cn('p-4 rounded-xl border flex items-center gap-4', pred.trend === 'down' ? 'bg-success/10 border-success/30' : pred.trend === 'up' ? 'bg-destructive/10 border-destructive/30' : 'bg-sky-50 border-sky-100')}>
        {/* arrow icon */}
        <div className="p-2 rounded-full bg-white/20">
          {pred.trend === 'down' ? <ArrowDown className="h-6 w-6 text-success animate-bounce" /> : pred.trend === 'up' ? <ArrowUp className="h-6 w-6 text-destructive animate-bounce" /> : <Minus className="h-6 w-6 text-sky-500" />}
        </div>
        {/* circular meter */}
        <svg className="w-12 h-12" viewBox="0 0 36 36">
          <path
            className="circle-bg"
            d="M18 2.0845
               a 15.9155 15.9155 0 0 1 0 31.831
               a 15.9155 15.9155 0 0 1 0 -31.831"
            fill="none"
            stroke="#eee"
            strokeWidth="2"
          />
          <path
            className="circle"
            stroke={pred.trend === 'down' ? '#16a34a' : pred.trend === 'up' ? '#dc2626' : '#0ea5e9'}
            strokeWidth="2"
            strokeDasharray={`${animatedConf}, 100`}
            d="M18 2.0845
               a 15.9155 15.9155 0 0 1 0 31.831
               a 15.9155 15.9155 0 0 1 0 -31.831"
            fill="none"
            style={{ transition: 'stroke-dasharray 1s ease-out' }}
          />
        </svg>
        <div className="flex-1">
          <div className="text-sm font-semibold">{predLabel}</div>
          <div className="text-xs text-muted-foreground">{pred.explanation}</div>
          <div className="text-xs text-muted-foreground">Confidence: {animatedConf}%</div>
          {countdown !== null && (
            <div className="text-xs text-success">Drop predicted in {Math.floor(countdown/3600)}h {Math.floor((countdown%3600)/60)}m</div>
          )}
        </div>
      </div>
    </div>
  );
}

export function PriceInsightsCompact({ priceHistory }: { priceHistory?: PriceHistory }) {
  if (!priceHistory) return null;
  const stats = computeStats(priceHistory.history);
  if (!stats) return null;
  const pred = predictTrend(priceHistory.history, 3);
  const predLabel = pred.trend === 'down' ? 'Drop' : pred.trend === 'up' ? 'Up' : 'Stable';
  const color = pred.trend === 'down' ? 'text-success' : pred.trend === 'up' ? 'text-destructive' : 'text-sky-500';
  return (
    <div className="mt-2 text-xs">
      <div className="flex items-center justify-between">
        <div className="text-muted-foreground">{formatPrice(stats.current)}</div>
        <div className={`font-semibold ${color}`}>{predLabel} ({pred.confidence}%)</div>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
        <div>Low: {formatPrice(stats.lowest)}</div>
        <div>High: {formatPrice(stats.highest)}</div>
      </div>
    </div>
  );
}

export { bestSaleMonth, predictTrend };
export default PriceInsights;
