// Server-side search utilities using RapidAPI

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const AMAZON_HOST = process.env.RAPIDAPI_HOST_AMAZON || 'real-time-amazon-data.p.rapidapi.com';
const FLIPKART_HOST = process.env.RAPIDAPI_HOST_FLIPKART || 'real-time-flipkart-data.p.rapidapi.com';
const AMAZON_SEARCH_ENDPOINT = process.env.RAPIDAPI_ENDPOINT_AMAZON_SEARCH || `https://${AMAZON_HOST}/search`;
const FLIPKART_SEARCH_ENDPOINT = process.env.RAPIDAPI_ENDPOINT_FLIPKART_SEARCH || `https://${FLIPKART_HOST}/search`;
const API_COUNTRY = process.env.API_COUNTRY || 'IN';
const API_PAGE = process.env.API_PAGE || '1';

interface AmazonSearchResult {
  asin: string;
  product_title: string;
  product_price?: string;
  product_original_price?: string;
  product_star_rating: string;
  product_num_ratings: string;
  product_url: string;
  product_photo?: string;
  type?: string;
}

interface FlipkartSearchResult {
  productTitle: string;
  productPrice?: string;
  productOriginalPrice?: string;
  productRating?: string;
  productImageUrl?: string;
  productUrl: string;
  productId?: string;
}

/**
 * Search Amazon and Flipkart via RapidAPI
 */
export async function searchAmazonProducts(query: string): Promise<AmazonSearchResult[]> {
  if (!RAPIDAPI_KEY) {
    console.warn('Missing RAPIDAPI_KEY for Amazon search');
    return [];
  }

  try {
    const response = await fetch(
      `${AMAZON_SEARCH_ENDPOINT}?query=${encodeURIComponent(query)}&page=${API_PAGE}&country=${API_COUNTRY}`,
      {
        method: 'GET',
        headers: {
          'X-RapidAPI-Key': RAPIDAPI_KEY,
          'X-RapidAPI-Host': AMAZON_HOST,
        },
      }
    );

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`Amazon search failed: ${response.status}\nResponse: ${errorBody}`);
      
      // Return empty so caller can fall back to demo data
      return [];
    }

    const data = await response.json();
    const products = data.data?.products || [];
    console.log(`Amazon search returned ${products.length} products for "${query}"`);
    return products;
  } catch (error) {
    console.error('Amazon search network error:', error);
    return [];
  }
}

/**
 * Search Flipkart via RapidAPI
 */
export async function searchFlipkartProducts(query: string): Promise<FlipkartSearchResult[]> {
  if (!RAPIDAPI_KEY) {
    console.warn('Missing RAPIDAPI_KEY for Flipkart search');
    return [];
  }

  try {
    const response = await fetch(
      `${FLIPKART_SEARCH_ENDPOINT}?q=${encodeURIComponent(query)}&page=${API_PAGE}`,
      {
        method: 'GET',
        headers: {
          'X-RapidAPI-Key': RAPIDAPI_KEY,
          'X-RapidAPI-Host': FLIPKART_HOST,
        },
      }
    );

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`Flipkart search failed: ${response.status}\nResponse: ${errorBody}`);
      
      // Return empty so caller can fall back to demo data
      return [];
    }

    const data = await response.json();
    const products = data.data?.products || [];
    console.log(`Flipkart search returned ${products.length} products for "${query}"`);
    return products;
  } catch (error) {
    console.error('Flipkart search network error:', error);
    return [];
  }
}
