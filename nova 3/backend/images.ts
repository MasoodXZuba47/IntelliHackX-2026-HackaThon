// Backend utility for fetching real product images from Amazon and Flipkart

export async function fetchAmazonProductImage(asin: string): Promise<string | null> {
  try {
    const endpoint = `https://real-time-amazon-data.p.rapidapi.com/product-details?asin=${encodeURIComponent(asin)}&country=IN`;
    
    const res = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'x-rapidapi-key': process.env.RAPIDAPI_KEY || '',
        'x-rapidapi-host': 'real-time-amazon-data.p.rapidapi.com',
      },
    });

    if (!res.ok) {
      console.warn(`Amazon image fetch failed: ${res.status}`);
      return null;
    }

    const data = await res.json();
    const imageUrl = data.product_photo || data.product_images?.[0];
    
    if (imageUrl) {
      console.log(`✓ Found Amazon image for ASIN ${asin}`);
      return imageUrl;
    }
  } catch (error) {
    console.warn('Error fetching Amazon image:', error);
  }

  return null;
}

export async function fetchFlipkartProductImage(productId: string): Promise<string | null> {
  try {
    const endpoint = `https://real-time-flipkart-data.p.rapidapi.com/product-details?productId=${encodeURIComponent(productId)}`;
    
    const res = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'x-rapidapi-key': process.env.RAPIDAPI_KEY || '',
        'x-rapidapi-host': 'real-time-flipkart-data.p.rapidapi.com',
      },
    });

    if (!res.ok) {
      console.warn(`Flipkart image fetch failed: ${res.status}`);
      return null;
    }

    const data = await res.json();
    const imageUrl = data.productImageUrl || data.image || data.images?.[0];
    
    if (imageUrl) {
      console.log(`✓ Found Flipkart image for product ${productId}`);
      return imageUrl;
    }
  } catch (error) {
    console.warn('Error fetching Flipkart image:', error);
  }

  return null;
}

// Fallback images if API fails (real product photos from reliable CDN)
export const fallbackProductImages = {
  iphone: 'https://images.pexels.com/photos/788946/pexels-photo-788946.jpeg?auto=compress&cs=tinysrgb&w=600',
  samsung: 'https://images.pexels.com/photos/699122/pexels-photo-699122.jpeg?auto=compress&cs=tinysrgb&w=600',
  headphones: 'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=600',
  laptop: 'https://images.pexels.com/photos/18105/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=600',
  watch: 'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg?auto=compress&cs=tinysrgb&w=600',
  shoes: 'https://images.pexels.com/photos/3945683/pexels-photo-3945683.jpeg?auto=compress&cs=tinysrgb&w=600',
};
