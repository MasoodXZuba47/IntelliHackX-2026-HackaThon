// Image utilities - we no longer rely on API-provided images.
// All products will use a generated placeholder based on title or a fixed fallback.

export function placeholderForTitle(title?: string): string {
  const text = title ? encodeURIComponent(title.replace(/\s+/g, '+')) : 'Nova MART';
  // size 300x300, simple text
  return `https://via.placeholder.com/300x300?text=${text}`;
}

// Legacy compatibility; previously used to generate platform/category-specific images.
// Now simply returns placeholderForTitle if title available, otherwise a static default.
export function getPlaceholderImage(category: string, platform: string = 'amazon'): string {
  return placeholderForTitle(category);
}

// Safely extract image URL from the RapidAPI Amazon response object.
// Many RapidAPI responses include `product_photo`, `product_photos` (array),
// `image` or `images`. Use optional chaining and common fallbacks. Return
// `undefined` when no usable image is present so callers can decide on a
// platform-wide fallback (e.g. '/assets/no-image.png').
export function extractAmazonImage(apiProduct: any): string | undefined {
  if (!apiProduct || typeof apiProduct !== 'object') return undefined;

  // common fields seen in RapidAPI and other wrappers
  return (
    apiProduct.product_photo ||
    apiProduct.product_image ||
    apiProduct.image ||
    apiProduct.thumbnail ||
    apiProduct.images?.[0] ||
    apiProduct.product_photos?.[0] ||
    apiProduct.photos?.[0] ||
    undefined
  );
}
