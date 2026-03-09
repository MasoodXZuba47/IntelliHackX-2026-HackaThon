'use client';

import { useState, memo } from 'react';
import Image from 'next/image';
import {
  ExternalLink,
  Star,
  TrendingDown,
  TrendingUp,
  Truck,
  Heart,
  ShoppingCart,
  Bell,
  ChevronDown,
  ChevronUp,
  Shield,
  Zap,
  AlertTriangle,
  Award,
  BarChart3
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { PlatformLogo } from '@/components/PlatformLogo';
import { PriceChart } from '@/components/PriceChart';
import { ReviewsSection } from '@/components/ReviewsSection';
import { PriceAlertModal } from '@/components/PriceAlertModal';
import PriceInsights, { PriceInsightsCompact } from '@/components/PriceInsights';
import { cn } from '@/lib/utils';
import { ProductGroup, NormalizedProduct } from '@/lib/types';
import { formatPrice, getValueTagColor, getTrustTagColor } from '@/lib/scoreEngines';
import { getPlaceholderImage } from '@/lib/imageMapper';
import { useUser } from '@/lib/UserContext';

interface ProductComparisonCardProps {
  group: ProductGroup;
  className?: string;
  onProductSelected?: (product: NormalizedProduct) => void;
}

/**
 * Platform Card - Shows platform-specific product with image, price, rating, delivery
 */
function PlatformCardComponent({
  product,
  groupId,
  isCostliest,
  isBestValue,
  onProductSelected
}: {
  product: NormalizedProduct;
  groupId: string;
  // costliest styling is still passed from parent, but all deal-related badges
  // come from the `product.tags` array.  that array is populated in the
  // comparison engine via getDealTags (which now de-duplicates), so we avoid
  // having badge logic duplicated between business logic and the component.
  isCostliest: boolean;
  isBestValue: boolean;
  onProductSelected?: (product: NormalizedProduct) => void;
}) {
  const [showAlertModal, setShowAlertModal] = useState(false);
  const { recordAffiliateClick } = useUser();

  // derive deal-related booleans from the tags array so that we have a single
  // source of truth; this prevents the same tag from being calculated in two
  // different places and rendered twice.
  const isCheapest = product.tags?.includes('Best Deal');
  const isFastest = product.tags?.includes('Fastest Delivery');
  const isTopRated = product.tags?.includes('Top Rated');
  const hasPriceDrop = product.tags?.includes('Price Drop');

  return (
    <div className="border rounded-lg overflow-hidden bg-card hover:shadow-md transition-shadow flex flex-col h-full">
      {/* Product Image with Badges */}
      <div className="w-full h-48 bg-muted overflow-hidden rounded-lg flex items-center justify-center">
        <Image
          src={product.aiImage || product.image}
          alt={product.title}
          width={300}
          height={200}
          className="w-full h-full object-contain rounded-lg"
          loading="lazy"
        />
        
        {/* Platform Logo */}
        <div className="absolute top-2 left-2">
          <PlatformLogo platform={product.source} size="md" />
        </div>

        {/* Badges */}
        <div className="absolute top-2 right-2 flex flex-col gap-1">
          {/* derive deal tags from product.tags to ensure a single source of truth */}
          {product.tags?.includes('Best Deal') && (
            <Badge variant="bestDeal" className="shadow-md text-xs">
              <TrendingDown className="h-3 w-3 mr-1" />
              Best Deal
            </Badge>
          )}
          {isBestValue && !product.tags?.includes('Best Deal') && (
            <Badge className="bg-info text-info-foreground shadow-md text-xs">
              <Award className="h-3 w-3 mr-1" />
              Best Value
            </Badge>
          )}
          {product.tags?.includes('Fastest Delivery') && (
            <Badge className="bg-primary text-primary-foreground shadow-md text-xs">
              <Zap className="h-3 w-3 mr-1" />
              Fastest
            </Badge>
          )}
          {product.tags?.includes('Top Rated') && !product.tags?.includes('Best Deal') && !isBestValue && (
            <Badge className="bg-warning text-warning-foreground shadow-md text-xs">
              <Star className="h-3 w-3 mr-1" />
              Top Rated
            </Badge>
          )}
        </div>

        {/* Price Drop Badge */}
        {hasPriceDrop && (
          <div className="absolute bottom-2 left-2">
            <Badge className="bg-success/80 text-success-foreground shadow-md text-xs animate-price-drop">
              <TrendingDown className="h-3 w-3 mr-1" />
              Price Drop!
            </Badge>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-3 flex-1 flex flex-col">
        {/* Platform Name */}
        <div className="mb-2">
          <div className={cn(
            'text-xs font-semibold uppercase tracking-wide',
            product.source === 'Amazon' ? 'text-amazon' :
              product.source === 'Flipkart' ? 'text-flipkart' :
                'text-meesho'
          )}>
            {product.source}
          </div>
        </div>

        {/* Price Section */}
        <div className="mb-2">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className={cn(
              'text-lg font-bold',
              isCheapest ? 'text-success' : 'text-foreground'
            )}>
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
          {product.discountPercentage > 0 && (
            <span className="text-xs font-medium text-success">
              {product.discountPercentage}% off
            </span>
          )}

          {/* Compact price insights */}
          <div className="mt-2">
            {/* @ts-ignore */}
            <PriceInsightsCompact priceHistory={product.priceHistory} />
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-2">
          <Star className="h-3 w-3 fill-warning text-warning" />
          <span className="text-sm font-semibold">{product.rating.toFixed(1)}</span>
          <span className="text-xs text-muted-foreground">({product.reviewCount.toLocaleString()})</span>
        </div>

        {/* Delivery */}
        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
          <Truck className="h-3 w-3" />
          {product.deliveryDays} days
        </div>

        {/* Spacer */}
        <div className="flex-1"></div>

        {/* Card Footer - Button Section */}
        <div className="mt-auto pt-3 flex flex-col gap-2">
          {/* View Details Button */}
          <Button
            onClick={(e) => {
              e.stopPropagation();
              onProductSelected?.(product);
            }}
            variant="ghost"
            size="sm"
            className="w-full justify-center"
          >
            View Details
          </Button>

          {/* Visit Store Button */}
          {product.productUrl ? (
            <button
              onClick={async (e) => {
                e.stopPropagation();
                try {
                  await recordAffiliateClick({
                    productId: product.id,
                    productName: product.title,
                    platform: product.source,
                    purchaseAmount: product.price,
                    productUrl: product.productUrl,
                  });
                } catch (err) {
                  console.warn('novacoin tracking failed', err);
                }
                window.open(product.productUrl, '_blank', 'noopener');
              }}
              className={cn(
                buttonVariants({
                  variant: product.source === 'Amazon' ? 'amazon' : product.source === 'Flipkart' ? 'flipkart' : 'meesho',
                  size: 'sm',
                }),
                "w-full justify-center whitespace-nowrap text-xs"
              )}
            >
              Visit {product.source}
              <ExternalLink className="h-3 w-3 ml-1 flex-shrink-0" />
            </button>
          ) : (
            <span className="text-xs text-red-500 text-center py-2">Link unavailable</span>
          )}
        </div>

      <PriceAlertModal
        isOpen={showAlertModal}
        onClose={() => setShowAlertModal(false)}
        product={product}
        groupId={groupId}
      />
    </div>
    </div>
  );
}

const PlatformCard = memo(PlatformCardComponent);

function PriceRowComponent({
  product,
  groupId,
  isCostliest,
  isBestValue
}: {
  product: NormalizedProduct;
  groupId: string;
  isCostliest?: boolean;
  isBestValue?: boolean;
}) {
  const { addToWishlist, removeFromWishlist, isInWishlist, addToCart, isInCart, state, recordAffiliateClick } = useUser();
  const [showAlertModal, setShowAlertModal] = useState(false);

  const isWishlisted = isInWishlist(product.id);
  const inCart = isInCart(product.id);

  // deal-related flags derived from tags
  const isCheapest = product.tags?.includes('Best Deal');
  const isFastest = product.tags?.includes('Fastest Delivery');
  const isTopRated = product.tags?.includes('Top Rated');
  const hasPriceDrop = product.tags?.includes('Price Drop');

  const platformBgClass = {
    Amazon: 'bg-amazon-bg border-amazon/30',
    Flipkart: 'bg-flipkart-bg border-flipkart/30',
    Meesho: 'bg-meesho-bg border-meesho/30',
  }[product.source];

  return (
    <>
      <div
        className={cn(
          'relative p-4 rounded-xl border-2 transition-all duration-200',
          platformBgClass,
          isCheapest && 'ring-2 ring-success ring-offset-2',
          product.isSuspicious && 'ring-2 ring-destructive ring-offset-2'
        )}
      >
        {/* Tags Row - driven entirely by tags computed in comparison engine */}
        <div className="absolute -top-2 left-2 right-2 flex flex-wrap gap-1 justify-end">
          {product.tags?.includes('Best Deal') && (
            <Badge variant="bestDeal" className="shadow-md text-xs">
              <TrendingDown className="h-3 w-3 mr-1" />
              Best Deal
            </Badge>
          )}
          {isBestValue && !product.tags?.includes('Best Deal') && (
            <Badge className="bg-info text-info-foreground shadow-md text-xs">
              <Award className="h-3 w-3 mr-1" />
              Best Value
            </Badge>
          )}
          {product.tags?.includes('Fastest Delivery') && (
            <Badge className="bg-primary text-primary-foreground shadow-md text-xs">
              <Zap className="h-3 w-3 mr-1" />
              Fastest
            </Badge>
          )}
          {product.tags?.includes('Top Rated') && !product.tags?.includes('Best Deal') && !isBestValue && (
            <Badge className="bg-warning text-warning-foreground shadow-md text-xs">
              <Star className="h-3 w-3 mr-1" />
              Top Rated
            </Badge>
          )}
          {hasPriceDrop && (
            <Badge className="bg-success/80 text-success-foreground shadow-md text-xs animate-price-drop">
              <TrendingDown className="h-3 w-3 mr-1" />
              Price Drop!
            </Badge>
          )}
          {product.isSuspicious && (
            <Badge variant="destructive" className="shadow-md text-xs">
              <AlertTriangle className="h-3 w-3 mr-1" />
              Suspicious
            </Badge>
          )}
        </div>

        <div className="flex items-start gap-4 mt-2">
          {/* Platform & Price */}
          <div className="flex items-center gap-3 flex-1">
            <PlatformLogo platform={product.source} size="md" />
            <div>
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className={cn(
                  'text-xl font-bold',
                  isCheapest ? 'text-success' : 'text-foreground'
                )}>
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-sm text-muted-foreground line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-1">
                {product.discountPercentage > 0 && (
                  <span className="text-xs font-medium text-success">
                    {product.discountPercentage}% off
                  </span>
                )}
                <Badge className={cn('text-xs', getValueTagColor(product.valueTag))}>
                  {product.valueTag}
                </Badge>
              </div>
            </div>
          </div>

          {/* Rating & Delivery */}
          <div className="flex flex-col items-end gap-1 text-right">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-warning text-warning" />
              <span className="text-sm font-medium">{product.rating.toFixed(1)}</span>
              <span className="text-xs text-muted-foreground">
                ({product.reviewCount.toLocaleString()})
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Truck className="h-3 w-3" />
              {product.deliveryTime}
            </div>
            <Badge className={cn('text-xs mt-1', getTrustTagColor(product.trustTag))}>
              <Shield className="h-3 w-3 mr-1" />
              {product.trustTag}
            </Badge>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border/50">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (isWishlisted) {
                removeFromWishlist(product.id);
              } else {
                addToWishlist(product.id, groupId);
              }
            }}
            className={cn(
              'h-8 px-2',
              isWishlisted && 'text-destructive'
            )}
          >
            <Heart className={cn('h-4 w-4', isWishlisted && 'fill-current')} />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => addToCart(product.id, groupId)}
            className={cn(
              'h-8 px-2',
              inCart && 'text-primary'
            )}
          >
            <ShoppingCart className={cn('h-4 w-4', inCart && 'fill-current')} />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAlertModal(true)}
            className="h-8 px-2"
          >
            <Bell className="h-4 w-4" />
          </Button>

          {product.productUrl ? (
            <button
              onClick={async (e) => {
                e.preventDefault();
                try {
                  if (state.user) {
                    await recordAffiliateClick({
                      productId: product.id,
                      productName: product.title,
                      platform: product.source,
                      purchaseAmount: product.price,
                      productUrl: product.productUrl,
                    });
                  }
                } catch (err) {
                  console.warn('novacoin click error', err);
                }
                if (!/^https?:\/\/.+/.test(product.productUrl)) {
                  console.warn('unexpected URL format', product.productUrl);
                }
                window.open(product.productUrl, '_blank', 'noopener');
              }}
              className={cn(
                buttonVariants({
                  variant: product.source === 'Amazon' ? 'amazon' : product.source === 'Flipkart' ? 'flipkart' : 'meesho',
                  size: 'sm',
                }),
                "ml-auto"
              )}
            >
              Visit Store
              <ExternalLink className="h-3 w-3 ml-1.5" />
            </button>
          ) : (
            <span className="ml-auto text-xs text-red-500">No link available</span>
          )}
        </div>
      </div>

      <PriceAlertModal
        isOpen={showAlertModal}
        onClose={() => setShowAlertModal(false)}
        product={product}
        groupId={groupId}
      />
    </>
  );
}

const PriceRow = memo(PriceRowComponent);

export function ProductComparisonCard({ group, className, onProductSelected }: ProductComparisonCardProps) {
  const [isOffersExpanded, setIsOffersExpanded] = useState(false);
  const [isTabExpanded, setIsTabExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'prices' | 'chart' | 'reviews'>('prices');

  const savingsAmount = group.priceDifference;
  const savingsPercentage = group.percentageDifference;

  // unique platforms based on bestPerPlatform entries
  const uniquePlatforms = Object.keys(group.bestPerPlatform).filter(k =>
    Boolean(group.bestPerPlatform[k as keyof typeof group.bestPerPlatform])
  ) as Array<keyof typeof group.bestPerPlatform>;
  const platformCount = uniquePlatforms.length;

  return (
    <Card className={cn('overflow-hidden animate-scale-in', className)}>
      <CardHeader className="p-4 pb-0">
        <div className="flex gap-4">
          {/* Product Image (generic placeholder now) */}
          <div className="w-28 h-28 bg-muted overflow-hidden rounded-lg shrink-0 flex items-center justify-center">
            <Image
              src={getPlaceholderImage(group.title)}
              alt={group.title}
              width={112}
              height={112}
              className="w-full h-full object-contain rounded-lg"
            />
          </div>

          {/* Product Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-base leading-tight line-clamp-2">
                {group.title}
              </h3>
              <Badge variant="secondary" className="shrink-0 text-xs">
                {group.category}
              </Badge>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-warning text-warning" />
                <span className="text-sm font-medium">{group.averageRating.toFixed(1)}</span>
              </div>
              <span className="text-xs text-muted-foreground">
                Avg across {platformCount} platforms
              </span>
            </div>

            {/* Savings Highlight */}
            {savingsAmount > 0 && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-success/10 border border-success/20 mt-2">
                <TrendingDown className="h-4 w-4 text-success" />
                <span className="text-sm font-medium text-success">
                  Save up to {formatPrice(savingsAmount)} ({savingsPercentage}%)
                </span>
              </div>
            )}

            {/* Quick Stats */}
            <div className="flex flex-wrap gap-2 mt-2">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Zap className="h-3 w-3" />
                Fastest: {group.fastestDelivery.deliveryDays} days ({group.fastestDelivery.source})
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4">
        {/* Best Prices Section - Platform Cards */}
        <div className="mb-6">
          <div className="flex items-center justify-between px-2 mb-3">
            <h3 className="font-semibold text-sm">Best Prices on Each Platform</h3>
            <span className="text-xs text-muted-foreground">
              {Object.keys(group.bestPerPlatform).filter(k => group.bestPerPlatform[k as keyof typeof group.bestPerPlatform]).length} available
            </span>
          </div>
          
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.bestPerPlatform.amazon && (
              <PlatformCard
                product={group.bestPerPlatform.amazon}
                groupId={group.groupId}
                isCostliest={group.costliest.id === group.bestPerPlatform.amazon.id}
                isBestValue={group.bestValue.id === group.bestPerPlatform.amazon.id}
                onProductSelected={onProductSelected}
              />
            )}
            {group.bestPerPlatform.flipkart && (
              <PlatformCard
                product={group.bestPerPlatform.flipkart}
                groupId={group.groupId}
                isCostliest={group.costliest.id === group.bestPerPlatform.flipkart.id}
                isBestValue={group.bestValue.id === group.bestPerPlatform.flipkart.id}
                onProductSelected={onProductSelected}
              />
            )}
            {group.bestPerPlatform.meesho && (
              <PlatformCard
                product={group.bestPerPlatform.meesho}
                groupId={group.groupId}
                isCostliest={group.costliest.id === group.bestPerPlatform.meesho.id}
                isBestValue={group.bestValue.id === group.bestPerPlatform.meesho.id}
                onProductSelected={onProductSelected}
              />
            )}
          </div>
        </div>

        {/* More Similar Offers Section */}
        {(group.moreOffers.amazon?.length || group.moreOffers.flipkart?.length || group.moreOffers.meesho?.length) ? (
          <div className="border-t pt-4">
            <button
              onClick={() => setIsOffersExpanded(!isOffersExpanded)}
              className="w-full flex items-center justify-between px-2 py-2 hover:bg-accent/5 rounded-lg transition"
            >
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm">More Similar Offers</span>
                <Badge variant="outline" className="text-xs">
                  {(group.moreOffers.amazon?.length || 0) + (group.moreOffers.flipkart?.length || 0) + (group.moreOffers.meesho?.length || 0)}
                </Badge>
              </div>
              {isOffersExpanded ? (
                <ChevronUp className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              )}
            </button>

            {isOffersExpanded && (
              <div className="mt-3 space-y-3 max-h-96 overflow-y-auto">
                {group.moreOffers.amazon && group.moreOffers.amazon.length > 0 && (
                  <div>
                    <div className="px-2 py-1.5 text-xs font-semibold text-amazon flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-amazon"></div>
                      Amazon Alternatives ({group.moreOffers.amazon.length})
                    </div>
                    <div className="space-y-2">
                      {group.moreOffers.amazon.map((product) => (
                        <PriceRow
                          key={product.id}
                          product={product}
                          groupId={group.groupId}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {group.moreOffers.flipkart && group.moreOffers.flipkart.length > 0 && (
                  <div>
                    <div className="px-2 py-1.5 text-xs font-semibold text-flipkart flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-flipkart"></div>
                      Flipkart Alternatives ({group.moreOffers.flipkart.length})
                    </div>
                    <div className="space-y-2">
                      {group.moreOffers.flipkart.map((product) => (
                        <PriceRow
                          key={product.id}
                          product={product}
                          groupId={group.groupId}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {group.moreOffers.meesho && group.moreOffers.meesho.length > 0 && (
                  <div>
                    <div className="px-2 py-1.5 text-xs font-semibold text-meesho flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-meesho"></div>
                      Meesho Alternatives ({group.moreOffers.meesho.length})
                    </div>
                    <div className="space-y-2">
                      {group.moreOffers.meesho.map((product) => (
                        <PriceRow
                          key={product.id}
                          product={product}
                          groupId={group.groupId}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : null}
        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-muted rounded-lg mb-4 w-full overflow-hidden">
          {(['prices', 'chart', 'reviews'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'flex-1 min-w-0 px-2 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-all whitespace-nowrap',
                activeTab === tab
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {tab === 'prices' && 'Compare'}
              {tab === 'chart' && (
                <span className="flex items-center justify-center gap-1">
                  <BarChart3 className="h-3 w-3" />
                  History
                </span>
              )}
              {tab === 'reviews' && 'Reviews'}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'prices' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-muted-foreground">
                Compare prices from {platformCount} platforms
              </h4>
              <div className="flex gap-1">
                {uniquePlatforms.map((plat) => (
                  <PlatformLogo
                    key={plat}
                    platform={group.bestPerPlatform[plat]!.source}
                    size="sm"
                  />
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {group.products.slice(0, isTabExpanded ? undefined : 3).map((product) => (
                <PriceRow
                  key={product.id}
                  product={product}
                  groupId={group.groupId}
                  isCostliest={product.id === group.costliest.id && group.products.length > 1}
                  isBestValue={product.id === group.bestValue.id}
                />
              ))}
            </div>

            {group.products.length > 3 && (
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => setIsTabExpanded(!isTabExpanded)}
              >
                {isTabExpanded ? (
                  <>
                    <ChevronUp className="h-4 w-4 mr-2" />
                    Show Less
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4 mr-2" />
                    Show {group.products.length - 3} More
                  </>
                )}
              </Button>
            )}
          </div>
        )}

        {activeTab === 'chart' && (
          <div className="py-2">
            <PriceChart
              priceHistory={group.combinedPriceHistory}
              height={180}
            />
          </div>
        )}

        {activeTab === 'reviews' && (
          <ReviewsSection
            reviews={group.cheapest.reviews}
            rating={group.averageRating}
            reviewCount={group.products.reduce((sum, p) => sum + p.reviewCount, 0)}
          />
        )}
      </CardContent>
    </Card>
  );
}
