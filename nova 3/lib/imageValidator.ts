// Validate and ensure images come ONLY from real ecommerce websites

const VALID_DOMAINS = {
  amazon: ['m.media-amazon.com', 'images-amazon.com', 'amazon.com', 'amazon.in'],
  flipkart: ['img1a.flixcart.com', 'img1b.flixcart.com', 'flixcart.com'],
  meesho: ['images.meesho.com', 'meesho.com'],
};

/**
 * Validate that image URL is from a real ecommerce website
 */
export function isValidImageUrl(imageUrl: string): boolean {
  if (!imageUrl || typeof imageUrl !== 'string') return false;
  
  try {
    const url = new URL(imageUrl);
    const domain = url.hostname;
    
    // Check if domain is from Amazon
    if (VALID_DOMAINS.amazon.some(d => domain.includes(d))) return true;
    // Check if domain is from Flipkart
    if (VALID_DOMAINS.flipkart.some(d => domain.includes(d))) return true;
    // Check if domain is from Meesho
    if (VALID_DOMAINS.meesho.some(d => domain.includes(d))) return true;
    
    return false;
  } catch (e) {
    console.warn(`Invalid image URL: ${imageUrl}`, e);
    return false;
  }
}

/**
 * Get platform from image URL
 */
export function getPlatformFromImageUrl(imageUrl: string): string | null {
  if (!imageUrl) return null;
  
  try {
    const url = new URL(imageUrl);
    const domain = url.hostname;
    
    if (VALID_DOMAINS.amazon.some(d => domain.includes(d))) return 'Amazon';
    if (VALID_DOMAINS.flipkart.some(d => domain.includes(d))) return 'Flipkart';
    if (VALID_DOMAINS.meesho.some(d => domain.includes(d))) return 'Meesho';
    
    return null;
  } catch (e) {
    return null;
  }
}

/**
 * Ensure image comes from matching platform
 * Returns true if image domain matches the product's platform
 */
export function imageMatchesPlatform(imageUrl: string, platform: string): boolean {
  const imagePlatform = getPlatformFromImageUrl(imageUrl);
  return imagePlatform?.toLowerCase() === platform.toLowerCase();
}

/**
 * Log image validation for debugging
 */
export function logImageValidation(imageUrl: string, isValid: boolean, platform: string): void {
  if (isValid) {
    const imagePlatform = getPlatformFromImageUrl(imageUrl);
    console.log(`✓ [IMAGE] "${imageUrl}" (${platform}) → ${imagePlatform} image ✓`);
  } else {
    console.warn(`✗ [IMAGE] "${imageUrl}" (${platform}) → INVALID IMAGE URL or wrong platform`);
  }
}
