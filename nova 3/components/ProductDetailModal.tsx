'use client';

import { useState } from 'react';
import Image from 'next/image';
import { X, ZoomIn, Star, Truck, Check, AlertCircle, TrendingDown, Bell, Shield, ExternalLink } from 'lucide-react';
import React from 'react';
import PriceInsights from '@/components/PriceInsights';
import { NormalizedProduct } from '@/lib/types';
import { Button, buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { formatPrice } from '@/lib/scoreEngines';
import { PriceChart } from '@/components/PriceChart';
import { useUser } from '@/lib/UserContext';

interface ProductDetailModalProps {
  product: NormalizedProduct;
  isOpen: boolean;
  onClose: () => void;
  onCompare?: () => void;
}

export function ProductDetailModal({
  product,
  isOpen,
  onClose,
  onCompare,
}: ProductDetailModalProps) {
  const { addPriceAlert, hasPriceAlert, recordAffiliateClick, state } = useUser();
  // when setting alerts we might want to capture the AI image as well
  const [targetPrice, setTargetPrice] = useState('');
  const [alertSet, setAlertSet] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  if (!isOpen) return null;

  // Determine smart decision based on price trend
  const getPriceDecision = () => {
    const trend = product.priceHistory?.currentTrend;
    const recentDrop = product.priceHistory?.priceDropAmount || 0;

    if (trend === 'down' || recentDrop > 0) {
      return {
        status: 'Best Time to Buy',
        color: 'bg-success/10 text-success border-success/30',
        confidence: 85,
        reason: 'Price trending downward',
      };
    }
    if (trend === 'up') {
      return {
        status: 'Price Likely to Drop',
        color: 'bg-warning/10 text-warning border-warning/30',
        confidence: 72,
        reason: 'Price has been rising; may stabilize soon',
      };
    }
    return {
      status: 'Good Value',
      color: 'bg-info/10 text-info border-info/30',
      confidence: 68,
      reason: 'Stable pricing, good value',
    };
  };

  const decision = getPriceDecision();
  const hasPriceAlertSet = hasPriceAlert(product.id);

  const handleSetAlert = () => {
    if (!targetPrice || isNaN(parseFloat(targetPrice))) {
      alert('Please enter a valid target price');
      return;
    }
    addPriceAlert({
      productId: product.id,
      groupId: '',
      productTitle: product.title,
      productImage: product.image,
      platform: product.source,
      currentPrice: product.price,
      targetPrice: parseFloat(targetPrice),
    });
    setAlertSet(true);
    setTargetPrice('');
    setTimeout(() => setAlertSet(false), 3000);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="relative w-full max-w-4xl max-h-[90vh] bg-card rounded-2xl shadow-2xl overflow-y-auto animate-scale-in">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Header with Top Info */}
          <div className="p-6 md:p-8">
            {/* Category */}
            <div className="mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {product.source}
              </span>
            </div>

            {/* 2-Column Layout */}
            <div className="grid grid-cols-1 md:grid-cols-[45%_1fr] gap-8">
              {/* LEFT: Image Section */}
              <div className="space-y-4">
                {/* Main Image */}
                <div
                  className={cn(
                    'relative w-full aspect-square rounded-xl overflow-hidden bg-muted flex items-center justify-center transition-all duration-300',
                    isZoomed && 'cursor-zoom-out'
                  )}
                  onClick={() => setIsZoomed(!isZoomed)}
                  style={{
                    transform: isZoomed ? 'scale(1.2)' : 'scale(1)',
                  }}
                >
                  <Image
                    src={product.aiImage || product.image}
                    alt={product.title}
                    width={400}
                    height={400}
                    className="w-full h-full object-contain p-4"
                  />
                  {!isZoomed && (
                    <div className="absolute top-4 right-4 p-2 rounded-lg bg-black/20 hover:bg-black/40 transition-colors">
                      <ZoomIn className="h-4 w-4 text-white" />
                    </div>
                  )}
                </div>

                {/* Info Strip */}
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-3 rounded-lg bg-muted/50">
                    <Truck className="h-4 w-4 mx-auto mb-1 text-primary" />
                    <div className="font-medium">Free Delivery</div>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <Check className="h-4 w-4 mx-auto mb-1 text-success" />
                    <div className="font-medium">30-day Returns</div>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <Shield className="h-4 w-4 mx-auto mb-1 text-warning" />
                    <div className="font-medium">1-year Warranty</div>
                  </div>
                </div>
              </div>

              {/* RIGHT: Details Section */}
              <div className="space-y-6">
                {/* Title & Rating */}
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold line-clamp-2 mb-3">
                    {product.title}
                  </h1>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-warning text-warning" />
                      <span className="font-semibold">{product.rating.toFixed(1)}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {product.reviewCount.toLocaleString()} reviews
                    </span>
                  </div>
                </div>

                {/* Price Section */}
                <div>
                  <div className="flex items-baseline gap-3">
                    <span className="text-4xl font-bold text-primary">
                      {formatPrice(product.price)}
                    </span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <>
                        <span className="text-lg text-muted-foreground line-through">
                          {formatPrice(product.originalPrice)}
                        </span>
                        <Badge className="bg-success/10 text-success">
                          {product.discountPercentage}% off
                        </Badge>
                      </>
                    )}
                  </div>
                  {product.priceHistory?.priceDropAmount && product.priceHistory.priceDropAmount > 0 && (
                    <div className="mt-2 flex items-center gap-2 text-success">
                      <TrendingDown className="h-4 w-4" />
                      <span className="text-sm font-medium">
                        Price dropped ₹{product.priceHistory.priceDropAmount}
                      </span>
                    </div>
                  )}
                </div>

                {/* Stock Status */}
                <div>
                  {product.inStock ? (
                    <Badge className="bg-success/10 text-success border-success/20">
                      <Check className="h-3 w-3 mr-1" />
                      In Stock
                    </Badge>
                  ) : (
                    <Badge variant="destructive">Out of Stock</Badge>
                  )}
                </div>

                {/* Smart Decision Box */}
                <div className={cn('p-4 rounded-xl border', decision.color)}>
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold">{decision.status}</h3>
                    <span className="text-xs font-bold">{decision.confidence}% confidence</span>
                  </div>
                  <p className="text-sm">{decision.reason}</p>
                </div>

                {/* Trust Score */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Deal Trust Score</span>
                    <span className="text-lg font-bold text-primary">
                      {Math.round(product.trustScore)}/100
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-300"
                      style={{ width: `${product.trustScore}%` }}
                    />
                  </div>
                </div>

                {/* Primary CTA */}
                <div className="space-y-3">
                  {/* Visit Store Button */}
                  {product.productUrl && state.user && (
                    <button
                      onClick={async (e) => {
                        e.preventDefault();
                        try {
                          await recordAffiliateClick({
                            productId: product.id,
                            productName: product.title,
                            platform: product.source,
                            purchaseAmount: product.price,
                            productUrl: product.productUrl,
                          });
                        } catch (err) {
                          console.warn('affiliate tracking failed', err);
                        }
                        window.open(product.productUrl, '_blank', 'noopener');
                      }}
                      className={cn(
                        buttonVariants({
                          variant: product.source === 'Amazon' ? 'amazon' : product.source === 'Flipkart' ? 'flipkart' : 'meesho',
                          size: 'lg',
                        }),
                        "w-full h-12 text-base font-semibold"
                      )}
                    >
                      Visit {product.source}
                      <ExternalLink className="h-4 w-4 ml-2" />
                    </button>
                  )}
                  
                  <Button
                    onClick={onCompare}
                    variant="outline"
                    className="w-full h-12 text-base font-semibold"
                    size="lg"
                  >
                    Compare Prices
                  </Button>
                </div>

                {/* Delivery Info */}
                <div className="p-4 rounded-lg bg-muted/50 text-sm">
                  <div className="font-medium mb-1">Delivery</div>
                  <div className="text-muted-foreground">{product.deliveryTime}</div>
                  <div className="text-muted-foreground">Charge: ₹{product.deliveryCharge}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Price Drop Alert Section */}
          <div className="border-t px-6 md:px-8 py-6">
            <h3 className="font-semibold mb-4">Get Price Drop Alert</h3>
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                <input
                  type="number"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(e.target.value)}
                  placeholder="Target price"
                  className="w-full h-10 pl-8 pr-4 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <Button onClick={handleSetAlert} variant="outline">
                <Bell className="h-4 w-4 mr-2" />
                Set Alert
              </Button>
            </div>
            {alertSet && (
              <div className="mt-2 text-sm text-success flex items-center gap-2">
                <Check className="h-4 w-4" />
                Alert set! We'll notify you when price drops.
              </div>
            )}
            {hasPriceAlertSet && (
              <div className="mt-2 text-sm text-primary flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                You already have an alert for this product.
              </div>
            )}
          </div>

          {/* Price History Chart */}
          {product.priceHistory && (
            <div className="border-t px-6 md:px-8 py-6">
              <h3 className="font-semibold mb-4">6-Month Price History</h3>
              <div className="bg-muted/50 rounded-lg p-4 w-full" style={{ height: '300px', minHeight: '300px' }}>
                <PriceChart
                  priceHistory={{
                    [product.source.toLowerCase() as 'amazon' | 'flipkart' | 'meesho']: product.priceHistory
                  }}
                  height={250}
                />
              </div>
              {/* Price insights */}
              <div className="mt-4">
                {/* load lazily to avoid bundle size */}
                {product.priceHistory && (
                  // @ts-ignore - dynamic import not required here
                  <div className="w-full">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {/* Import the insights component */}
                    {/* Render */}
                    <div>
                      {/* Inline import to keep bundle small */}
                      <React.Suspense fallback={<div className="text-sm text-muted-foreground">Loading insights...</div>}>
                        {/* @ts-ignore */}
                        <PriceInsights priceHistory={product.priceHistory} />
                      </React.Suspense>
                    </div>
                  </div>
                )}
              </div>            </div>
          )}
        </div>
      </div>

      {/* Import Shield icon if not already there */}
    </>
  );
}
