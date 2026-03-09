// Backend utilities for Flipkart-related API calls

// Cache subcategories to avoid hitting rate limits
const subcategoriesCache = new Map<
  string,
  {
    data: any;
    timestamp: number;
  }
>();
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

export async function fetchFlipkartSubcategoriesRemote(categoryId: string) {
  const cacheKey = `subcategories-${categoryId}`;
  
  try {
    // Check cache first
    const cached = subcategoriesCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      console.log(`✓ Flipkart subcategories cache hit for ${categoryId}`);
      return cached.data;
    }
    
    const endpoint = `https://real-time-flipkart-data2.p.rapidapi.com/sub-categories?categoryId=${encodeURIComponent(
      categoryId,
    )}`;

    const res = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'x-rapidapi-key': process.env.RAPIDAPI_KEY || '',
        'x-rapidapi-host': 'real-time-flipkart-data2.p.rapidapi.com',
      },
      signal: AbortSignal.timeout(8000), // 8 second timeout
    });

    if (!res.ok) {
      const errorBody = await res.text().catch(() => 'Unknown error');
      console.error(`✗ Flipkart Subcategories API error (${res.status}):`, errorBody.substring(0, 200));
      
      if (res.status === 429) {
        console.warn('Flipkart API: Rate limited');
      }
      if (res.status === 403) {
        console.warn('RapidAPI quota exceeded');
      }
      
      // Return empty instead of throwing
      return { subcategories: [], error: `API error: ${res.status}` };
    }

    const data = await res.json().catch(err => {
      console.error('Failed to parse Flipkart subcategories response:', err);
      return { subcategories: [], error: 'Invalid response format' };
    });
    
    // Cache the result
    subcategoriesCache.set(cacheKey, { data, timestamp: Date.now() });
    console.log(`✓ Fetched ${data.subcategories?.length || 0} subcategories for ${categoryId}`);
    
    return data;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error(`✗ Flipkart subcategories fetch failed for ${categoryId}:`, errorMsg);
    
    // Return safe empty response
    return { 
      subcategories: [], 
      error: 'Failed to fetch subcategories',
      details: errorMsg 
    };
  }
}
