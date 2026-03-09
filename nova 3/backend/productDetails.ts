// Backend utility for the "Realtime Flipkart Amazon Myntra Ajio Croma Product Details" API
// This endpoint takes a product URL and returns detailed product information

// attempt to scrape an image directly from the product page when the RapidAPI
// response does not include one.  We look for an og:image meta tag first, then
// fall back to the first <img> element on the page.
async function fetchImageFromPage(url: string): Promise<string | null> {
  try {
    const pageRes = await fetch(url);
    if (!pageRes.ok) return null;
    const html = await pageRes.text();

    // og:image meta tag is common on ecommerce pages
    const ogMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i);
    if (ogMatch && ogMatch[1]) {
      return ogMatch[1];
    }

    // fallback to first <img> tag with src attribute
    const imgMatch = html.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (imgMatch && imgMatch[1]) {
      return imgMatch[1];
    }
  } catch (e) {
    console.warn('Unable to scrape image from page', url, e);
  }
  return null;
}

export async function fetchProductDetailsRemote(productUrl: string) {
  try {
    const endpoint = `https://realtime-flipkart-amazon-myntra-ajio-croma-product-details.p.rapidapi.com/product?url=${encodeURIComponent(
      productUrl,
    )}`;

    const res = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'x-rapidapi-key': process.env.RAPIDAPI_KEY || '',
        'x-rapidapi-host':
          'realtime-flipkart-amazon-myntra-ajio-croma-product-details.p.rapidapi.com',
      },
      signal: AbortSignal.timeout(15000), // 15 second timeout
    });

    if (!res.ok) {
      const errorBody = await res.text().catch(() => 'Unknown error');
      console.error(`✗ Product Details API error (${res.status}):`, errorBody.substring(0, 200));
      
      if (res.status === 429) {
        console.warn('Product Details API: Rate limit - will retry with demo data');
      }
      throw new Error(`Product Details API error: ${res.status}`);
    }

    const data = await res.json().catch(err => {
      console.error('Failed to parse Product Details response:', err);
      throw new Error('Invalid API response format');
    });

    // if the response did not include an image field, try scraping it from the
    // original product page directly so callers always get a picture from the
    // e‑commerce site itself.
    const imageFields = ['image', 'product_photo', 'productImage', 'image_url'];
    const hasImage = imageFields.some((f) => {
      const v = (data as any)[f];
      return typeof v === 'string' && v.trim() !== '';
    });

    if (!hasImage) {
      try {
        const scraped = await fetchImageFromPage(productUrl);
        if (scraped) {
          // put the scraped URL into a generic `image` field for downstream use
          (data as any).image = scraped;
        }
      } catch (scrapeErr) {
        console.warn('Image scraping failed, but continuing with API data');
      }
    }

    return data;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error(`✗ Product details fetch failed for ${productUrl}:`, errorMsg);
    // Return a safe error response instead of throwing
    throw error; // Let the API route handle the error
  }
}

// Cache responses to avoid hitting rate limits
const detailsCache = new Map<
  string,
  {
    data: any;
    timestamp: number;
  }
>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export async function fetchProductDetailsWithCache(productUrl: string) {
  try {
    // Check cache first
    const cached = detailsCache.get(productUrl);
    if (
      cached &&
      Date.now() - cached.timestamp < CACHE_TTL
    ) {
      console.log('✓ Returning cached product details for:', productUrl);
      return cached.data;
    }

    // Fetch fresh data
    const data = await fetchProductDetailsRemote(productUrl);

    // Cache it
    detailsCache.set(productUrl, { data, timestamp: Date.now() });
    console.log('✓ Product details cached for:', productUrl);

    return data;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error(`✗ Failed to fetch product details with cache for ${productUrl}:`, errorMsg);
    
    // Return a safe error response
    return {
      error: 'Failed to fetch product details',
      details: errorMsg,
      statusCode: 503,
    };
  }
}
