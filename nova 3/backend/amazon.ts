// Backend utilities for Amazon-related API calls and business logic.

// Cache reviews to avoid hitting rate limits
const reviewsCache = new Map<
  string,
  {
    data: any;
    timestamp: number;
  }
>();
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

export async function fetchAmazonReviewsRemote(asin: string, country = 'US') {
  const cacheKey = `${asin}-${country}`;
  
  try {
    // Check cache first
    const cached = reviewsCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      console.log(`✓ Reviews cache hit for ASIN ${asin}`);
      return cached.data;
    }
    
    const endpoint = `https://real-time-amazon-data.p.rapidapi.com/top-product-reviews?asin=${encodeURIComponent(
      asin,
    )}&country=${encodeURIComponent(country)}`;

    const res = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'x-rapidapi-key': process.env.RAPIDAPI_KEY || '',
        'x-rapidapi-host': 'real-time-amazon-data.p.rapidapi.com',
      },
      signal: AbortSignal.timeout(10000), // 10 second timeout
    });

    if (!res.ok) {
      const errorBody = await res.text().catch(() => 'Unknown error');
      console.error(`✗ Amazon Reviews API error (${res.status}):`, errorBody.substring(0, 200));
      
      if (res.status === 403 || res.status === 429) {
        console.warn('RapidAPI quota exceeded or rate limited');
        throw new Error('API rate limit exceeded');
      }
      throw new Error(`Amazon API error: ${res.status}`);
    }

    const data = await res.json().catch(err => {
      console.error('Failed to parse Amazon API response:', err);
      throw new Error('Invalid API response format');
    });
    
    // Cache the result
    reviewsCache.set(cacheKey, { data, timestamp: Date.now() });
    console.log(`✓ Fetched ${data.reviews?.length || 0} reviews for ASIN ${asin}`);
    
    return data;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error(`✗ Amazon reviews fetch failed (${asin}):`, errorMsg);
    // Return empty reviews instead of throwing to prevent server crash
    return {
      reviews: [],
      error: 'Failed to fetch reviews',
      status: 'failed',
    };
  }
}

/**
 * Fetch product information from alternate Amazon pricing API
 */
export async function fetchAmazonPricingInfo(asin: string, domain = 'de') {
  const host = process.env.AMAZON_PRICING_HOST || 'amazon-pricing-and-product-info.p.rapidapi.com';
  const key = process.env.AMAZON_PRICING_KEY || '';
  
  if (!key) {
    console.warn('Missing AMAZON_PRICING_KEY - returning null');
    return null;
  }

  try {
    const url = `https://${host}/?asin=${encodeURIComponent(asin)}&domain=${encodeURIComponent(domain)}`;
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'x-rapidapi-key': key,
        'x-rapidapi-host': host,
      },
      signal: AbortSignal.timeout(10000), // 10 second timeout
    });

    if (!res.ok) {
      console.warn(`Amazon pricing API responded with status ${res.status} for ASIN ${asin}`);
      return null;
    }

    const result = await res.json().catch(err => {
      console.warn('Failed to parse Amazon pricing response:', err);
      return null;
    });

    if (result) {
      console.log('✓ Amazon pricing info fetched for', asin);
    }
    return result;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error('✗ Error fetching Amazon pricing info:', errorMsg);
    return null;
  }
}
