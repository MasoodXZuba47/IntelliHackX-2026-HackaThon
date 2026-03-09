// Enhanced demo data with reviews, price history, and seller info

import {
  AmazonRawProduct,
  FlipkartRawProduct,
  MeeshoRawProduct,
  Review,
  PriceHistory,
  SellerInfo,
  Platform
} from './types';
import { buildMeeshoUrl } from './utils';

// Real product images from Amazon India - direct from product pages
const productImages = {
  // Amazon images
  amazon: {
    iphone: 'https://m.media-amazon.com/images/I/71yUpElLIAL._SY695_.jpg',
    'iphone15': 'https://m.media-amazon.com/images/I/61G9z1Z3fZL._SX679_.jpg',
    'iphone15-pro': 'https://m.media-amazon.com/images/I/61x8K4YbGvL._SX679_.jpg',
    'iphone15-pro-max': 'https://m.media-amazon.com/images/I/71yUpElLIAL._SX679_.jpg',
    'iphone15-plus': 'https://m.media-amazon.com/images/I/61U6q7YfGQL._SX679_.jpg',
    samsung: 'https://m.media-amazon.com/images/I/71TfKJC8nCL._SY695_.jpg',
    headphones: 'https://m.media-amazon.com/images/I/61+tLr4v+uL._SY695_.jpg',
    laptop: 'https://m.media-amazon.com/images/I/61qsL8BTBIL._SY695_.jpg',
    watch: 'https://m.media-amazon.com/images/I/71YI6etkn+L._SY695_.jpg',
    shoes: 'https://m.media-amazon.com/images/I/71jLGXNfOUL._SY695_.jpg',
  },
  // AI-generated demo pictures (placeholder text)
  ai: {
    iphone: 'https://via.placeholder.com/300?text=AI+iPhone',
    'iphone15': 'https://via.placeholder.com/300?text=AI+iPhone+15',
    'iphone15-pro': 'https://via.placeholder.com/300?text=AI+iPhone+15+Pro',
    'iphone15-pro-max': 'https://via.placeholder.com/300?text=AI+iPhone+15+Pro+Max',
    'iphone15-plus': 'https://via.placeholder.com/300?text=AI+iPhone+15+Plus',
    samsung: 'https://via.placeholder.com/300?text=AI+Samsung',
    headphones: 'https://via.placeholder.com/300?text=AI+Headphones',
    laptop: 'https://via.placeholder.com/300?text=AI+Laptop',
    watch: 'https://via.placeholder.com/300?text=AI+Watch',
    shoes: 'https://via.placeholder.com/300?text=AI+Shoes',
  },
  // Flipkart images from Flipkart CDN
  flipkart: {
    iphone: 'https://img1a.flixcart.com/image/312/312/xif0q/mobile/3/5/l/-original-imaghx9qmgcjqtwa.jpeg',
    'iphone15': 'https://rukminim1.flixcart.com/image/312/312/ku4ezrk0/mobile/7/2/8/apple-iphone-15-original-imag7z9w9qz9g9wz.jpeg',
    'iphone15-pro': 'https://rukminim1.flixcart.com/image/312/312/ku4ezrk0/mobile/6/5/9/apple-iphone-15-pro-original-imag7z9w9qz9h9xk.jpeg',
    'iphone15-pro-max': 'https://rukminim1.flixcart.com/image/312/312/ku4ezrk0/mobile/1/2/3/apple-iphone-15-pro-max-original-imag7z9w9qz9h9xy.jpeg',
    'iphone15-plus': 'https://rukminim1.flixcart.com/image/312/312/ku4ezrk0/mobile/2/3/4/apple-iphone-15-plus-original-imag7z9w9qz9h9xz.jpeg',
    samsung: 'https://img1a.flixcart.com/image/312/312/xif0q/mobile/8/l/x/-original-imaghnhdsyvyqtyp.jpeg',
    headphones: 'https://img1a.flixcart.com/image/312/312/xif0q/headphone/g/r/f/-original-imaggsysf2agzxwu.jpeg',
    laptop: 'https://img1a.flixcart.com/image/312/312/xif0q/laptop/g/w/y/-original-imagf3dq8hqvz9rt.jpeg',
    watch: 'https://img1a.flixcart.com/image/312/312/xif0q/watch/w/7/q/-original-imagfv9ghqzb5g8p.jpeg',
    shoes: 'https://img1a.flixcart.com/image/312/312/xif0q/shoe/-original-imaghxamwx2hyx5z.jpeg',
  },
  // Meesho images from Meesho CDN (using pattern-based images)
  meesho: {
    iphone: 'https://images.meesho.com/images/products/1/10/123/10123-original-1200x1200.jpg',
    'iphone15': 'https://images.meesho.com/images/products/1/10/999/10999-original-1200x1200.jpg',
    'iphone15-pro': 'https://images.meesho.com/images/products/1/10/998/10998-original-1200x1200.jpg',
    'iphone15-pro-max': 'https://images.meesho.com/images/products/1/10/997/10997-original-1200x1200.jpg',
    'iphone15-plus': 'https://images.meesho.com/images/products/1/10/996/10996-original-1200x1200.jpg',
    samsung: 'https://images.meesho.com/images/products/1/10/456/10456-original-1200x1200.jpg',
    headphones: 'https://images.meesho.com/images/products/1/10/789/10789-original-1200x1200.jpg',
    laptop: 'https://images.meesho.com/images/products/1/11/012/11012-original-1200x1200.jpg',
    watch: 'https://images.meesho.com/images/products/1/11/345/11345-original-1200x1200.jpg',
    shoes: 'https://images.meesho.com/images/products/1/11/678/11678-original-1200x1200.jpg',
  },
};

// NOTE: we used to populate AI photos immediately, but the datasets
// (amazonDemoData, flipkartDemoData, meeshoDemoData) are defined later in
// this file.  Calling the function early caused JS initialization order issues
// during the build – the arrays were still uninitialized which manifested as
// `ReferenceError: y is not defined` in the bundled API route.  To avoid that
// we invoke it after all three demo data objects have been exported (at the
// bottom of the file).
// (the actual call is moved to the bottom of the file)


// Generate realistic price history for last 90 days
export function generatePriceHistory(
  basePrice: number,
  platform: Platform,
  volatility: number = 0.1
): PriceHistory {
  const history: { date: string; price: number }[] = [];
  const today = new Date();
  let currentPrice = basePrice;
  let lowestPrice = basePrice;
  let highestPrice = basePrice;
  let totalPrice = 0;

  for (let i = 90; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    // Add some random variation
    const change = (Math.random() - 0.5) * 2 * volatility * basePrice;
    currentPrice = Math.max(basePrice * 0.7, Math.min(basePrice * 1.3, currentPrice + change));
    currentPrice = Math.round(currentPrice);

    if (currentPrice < lowestPrice) lowestPrice = currentPrice;
    if (currentPrice > highestPrice) highestPrice = currentPrice;
    totalPrice += currentPrice;

    // Only add weekly data points to keep it manageable
    if (i % 7 === 0) {
      history.push({
        date: date.toISOString().split('T')[0],
        price: currentPrice,
      });
    }
  }

  const lastPrice = history[history.length - 2]?.price || basePrice;
  const priceDropAmount = lastPrice > basePrice ? lastPrice - basePrice : 0;

  return {
    platform,
    history,
    lowestPrice,
    highestPrice,
    averagePrice: Math.round(totalPrice / 91),
    currentTrend: basePrice < lastPrice ? 'down' : basePrice > lastPrice ? 'up' : 'stable',
    priceDropAmount: priceDropAmount > 0 ? priceDropAmount : undefined,
  };
}

// Generate realistic reviews
export function generateReviews(rating: number, count: number): Review[] {
  const reviewTemplates = {
    positive: [
      { title: 'Excellent product!', content: 'Absolutely love this product. Quality is outstanding and delivery was super fast. Highly recommend!' },
      { title: 'Great value for money', content: 'This product exceeded my expectations. The build quality is premium and works perfectly.' },
      { title: 'Very satisfied', content: 'Exactly what I was looking for. Fast shipping and great packaging. Will buy again.' },
      { title: 'Amazing quality', content: 'The product quality is top-notch. Customer service was also very helpful.' },
      { title: 'Best purchase', content: 'One of the best purchases I have made. The product is exactly as described.' },
    ],
    neutral: [
      { title: 'Good but not great', content: 'Product is okay. Does what it says but nothing special. Delivery took longer than expected.' },
      { title: 'Average product', content: 'It works fine but I expected better quality for this price. Packaging could be improved.' },
      { title: 'Decent', content: 'The product is decent for the price. Some minor issues but overall acceptable.' },
    ],
    negative: [
      { title: 'Disappointed', content: 'Product did not meet my expectations. Quality is below average for the price.' },
      { title: 'Not worth it', content: 'Had issues from day one. Customer support was not helpful either.' },
    ],
  };

  const names = ['Rahul S.', 'Priya M.', 'Amit K.', 'Sneha R.', 'Vikram P.', 'Anjali T.', 'Rohan D.', 'Meera G.', 'Arjun B.', 'Kavita N.'];

  const reviews: Review[] = [];
  const reviewCount = Math.min(count, 10);

  for (let i = 0; i < reviewCount; i++) {
    const reviewRating = Math.max(1, Math.min(5, Math.round(rating + (Math.random() - 0.5) * 2)));
    const templates = reviewRating >= 4 ? reviewTemplates.positive : reviewRating >= 3 ? reviewTemplates.neutral : reviewTemplates.negative;
    const template = templates[Math.floor(Math.random() * templates.length)];

    const daysAgo = Math.floor(Math.random() * 90);
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);

    reviews.push({
      id: `review-${i}`,
      userName: names[i % names.length],
      rating: reviewRating,
      title: template.title,
      content: template.content,
      date: date.toISOString().split('T')[0],
      helpful: Math.floor(Math.random() * 50),
      verified: Math.random() > 0.2,
    });
  }

  return reviews.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

// Generate seller info
export function generateSellerInfo(platform: Platform, rating: number): SellerInfo {
  const sellerNames = {
    Amazon: ['Appario Retail', 'Cloudtail India', 'RetailNet', 'Cocoblu Retail'],
    Flipkart: ['RetailNet', 'SuperComNet', 'TrueComRetail', 'OmniTech'],
    Meesho: ['FastShip Store', 'ValueMart', 'BestDeals Hub', 'QuickSell'],
  };

  const names = sellerNames[platform];

  return {
    name: names[Math.floor(Math.random() * names.length)],
    rating: Math.min(5, rating + (Math.random() - 0.3) * 0.5),
    reviewCount: Math.floor(Math.random() * 50000) + 1000,
    responseRate: Math.floor(Math.random() * 20) + 80,
    deliveryScore: Math.floor(Math.random() * 15) + 85,
  };
}

export const amazonDemoData: Record<string, AmazonRawProduct[]> = {
  iphone: [
    {
      asin: 'AMZ001',
      product_title: 'Apple iPhone 15 Pro Max (256GB) - Natural Titanium',
      product_price: '₹1,59,900',
      product_original_price: '₹1,79,900',
      product_star_rating: '4.6',
      product_num_ratings: 12543,
      product_photo: productImages.amazon['iphone15-pro-max'],
      product_url: 'https://www.amazon.in/dp/B0CHX6QG7Z',
      delivery: '2-3 days',
      is_prime: true,
    },
    {
      asin: 'AMZ001B',
      product_title: 'Apple iPhone 15 Pro Max (256GB) - Space Black',
      product_price: '₹1,58,999',
      product_original_price: '₹1,79,900',
      product_star_rating: '4.7',
      product_num_ratings: 13200,
      product_photo: productImages.amazon['iphone15-pro-max'],
      product_url: 'https://www.amazon.in/dp/B0CHX6QG7Z',
      delivery: '1-2 days',
      is_prime: true,
    },
    {
      asin: 'AMZ001C',
      product_title: 'Apple iPhone 15 Pro Max (512GB) - Natural Titanium',
      product_price: '₹1,89,900',
      product_original_price: '₹2,04,900',
      product_star_rating: '4.6',
      product_num_ratings: 12100,
      product_photo: productImages.amazon['iphone15-pro-max'],
      product_url: 'https://www.amazon.in/dp/B0CHX6QG7Z',
      delivery: '2-3 days',
      is_prime: true,
    },
    {
      asin: 'AMZ002',
      product_title: 'Apple iPhone 15 (128GB) - Blue',
      product_price: '₹79,900',
      product_original_price: '₹89,900',
      product_star_rating: '4.5',
      product_num_ratings: 8932,
      product_photo: productImages.amazon['iphone15'],
      product_url: 'https://www.amazon.in/dp/B0CHX1W1XY',
      delivery: '1-2 days',
      is_prime: true,
    },
    {
      asin: 'AMZ002B',
      product_title: 'Apple iPhone 15 (128GB) - Black',
      product_price: '₹79,400',
      product_original_price: '₹89,900',
      product_star_rating: '4.6',
      product_num_ratings: 9100,
      product_photo: productImages.amazon['iphone15'],
      product_url: 'https://www.amazon.in/dp/B0CHX1W1XY',
      delivery: '1-2 days',
      is_prime: true,
    },
    {
      asin: 'AMZ002C',
      product_title: 'Apple iPhone 15 (256GB) - Blue',
      product_price: '₹89,900',
      product_original_price: '₹99,900',
      product_star_rating: '4.5',
      product_num_ratings: 8765,
      product_photo: productImages.amazon['iphone15'],
      product_url: 'https://www.amazon.in/dp/B0CHX1W1XY',
      delivery: '2-3 days',
      is_prime: true,
    },
    {
      asin: 'AMZ002D',
      product_title: 'Apple iPhone 15 Plus (128GB) - Green',
      product_price: '₹89,900',
      product_original_price: '₹99,900',
      product_star_rating: '4.4',
      product_num_ratings: 7654,
      product_photo: productImages.amazon['iphone15-plus'],
      product_url: 'https://www.amazon.in/dp/B0CHX1W1XY',
      delivery: '1-2 days',
      is_prime: true,
    },
  ],
  samsung: [
    {
      asin: 'AMZ003',
      product_title: 'Samsung Galaxy S24 Ultra 5G (256GB) - Titanium Black',
      product_price: '₹1,29,999',
      product_original_price: '₹1,49,999',
      product_star_rating: '4.4',
      product_num_ratings: 9876,
      product_photo: productImages.amazon.samsung,
      product_url: 'https://www.amazon.in/dp/B0CQYLGCJD',
      delivery: '1-2 days',
      is_prime: true,
    },
    {
      asin: 'AMZ003B',
      product_title: 'Samsung Galaxy S24 Ultra 5G (512GB) - Titanium Gray',
      product_price: '₹1,49,999',
      product_original_price: '₹1,69,999',
      product_star_rating: '4.5',
      product_num_ratings: 10200,
      product_photo: productImages.amazon.samsung,
      product_url: 'https://www.amazon.in/dp/B0CQYLGCJD',
      delivery: '2-3 days',
      is_prime: true,
    },
    {
      asin: 'AMZ003C',
      product_title: 'Samsung Galaxy S24+ 5G (256GB) - Onyx Black',
      product_price: '₹99,999',
      product_original_price: '₹1,19,999',
      product_star_rating: '4.3',
      product_num_ratings: 8765,
      product_photo: productImages.amazon.samsung,
      product_url: 'https://www.amazon.in/dp/B0CQYLGCJD',
      delivery: '1-2 days',
      is_prime: true,
    },
    {
      asin: 'AMZ003D',
      product_title: 'Samsung Galaxy S24 5G (256GB) - Marble Gray',
      product_price: '₹79,999',
      product_original_price: '₹99,999',
      product_star_rating: '4.2',
      product_num_ratings: 7654,
      product_photo: productImages.amazon.samsung,
      product_url: 'https://www.amazon.in/dp/B0CQYLGCJD',
      delivery: '2-3 days',
      is_prime: true,
    },
  ],
  headphones: [
    {
      asin: 'AMZ004',
      product_title: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
      product_price: '₹26,990',
      product_original_price: '₹34,990',
      product_star_rating: '4.7',
      product_num_ratings: 15678,
      product_photo: productImages.amazon.headphones,
      product_url: 'https://www.amazon.in/dp/B09XS7JWHH',
      delivery: '2-3 days',
      is_prime: true,
    },
    {
      asin: 'AMZ004B',
      product_title: 'Sony WH-1000XM5 Black (Refurbished)',
      product_price: '₹25,990',
      product_original_price: '₹34,990',
      product_star_rating: '4.6',
      product_num_ratings: 12345,
      product_photo: productImages.amazon.headphones,
      product_url: 'https://www.amazon.in/dp/B09XS7JWHH',
      delivery: '3-4 days',
      is_prime: true,
    },
    {
      asin: 'AMZ005',
      product_title: 'Apple AirPods Pro (2nd Gen) with MagSafe Case',
      product_price: '₹24,900',
      product_original_price: '₹26,900',
      product_star_rating: '4.6',
      product_num_ratings: 23456,
      product_photo: productImages.amazon.headphones,
      product_url: 'https://www.amazon.in/dp/B0CHX7SND8',
      delivery: '1 day',
      is_prime: true,
    },
    {
      asin: 'AMZ005B',
      product_title: 'Apple AirPods Max Headphones',
      product_price: '₹54,900',
      product_original_price: '₹59,900',
      product_star_rating: '4.5',
      product_num_ratings: 5432,
      product_photo: productImages.amazon.headphones,
      product_url: 'https://www.amazon.in/dp/B0CHX7SND8',
      delivery: '2 days',
      is_prime: true,
    },
    {
      asin: 'AMZ005C',
      product_title: 'Jabra Elite 85t True Wireless Earbuds',
      product_price: '₹18,999',
      product_original_price: '₹24,999',
      product_star_rating: '4.4',
      product_num_ratings: 8765,
      product_photo: productImages.amazon.headphones,
      product_url: 'https://www.amazon.in/dp/B09XS7JWHH',
      delivery: '2-3 days',
      is_prime: true,
    },
  ],
  laptop: [
    {
      asin: 'AMZ006',
      product_title: 'Apple MacBook Air M3 (15-inch, 8GB RAM, 256GB SSD)',
      product_price: '₹1,34,900',
      product_original_price: '₹1,44,900',
      product_star_rating: '4.8',
      product_num_ratings: 5678,
      product_photo: productImages.amazon.laptop,
      product_url: 'https://www.amazon.in/dp/B0CX2XXZYG',
      delivery: '2-3 days',
      is_prime: true,
    },
    {
      asin: 'AMZ006B',
      product_title: 'Apple MacBook Air M3 (15-inch, 16GB RAM, 512GB SSD)',
      product_price: '₹1,64,900',
      product_original_price: '₹1,74,900',
      product_star_rating: '4.8',
      product_num_ratings: 5432,
      product_photo: productImages.amazon.laptop,
      product_url: 'https://www.amazon.in/dp/B0CX2XXZYG',
      delivery: '2-3 days',
      is_prime: true,
    },
    {
      asin: 'AMZ006C',
      product_title: 'Dell XPS 13 Plus (Intel Core i5, 8GB RAM, 512GB SSD)',
      product_price: '₹1,29,999',
      product_original_price: '₹1,39,999',
      product_star_rating: '4.5',
      product_num_ratings: 3456,
      product_photo: productImages.amazon.laptop,
      product_url: 'https://www.amazon.in/dp/B0CX2XXZYG',
      delivery: '3-4 days',
      is_prime: true,
    },
    {
      asin: 'AMZ006D',
      product_title: 'HP Pavilion 15 (AMD Ryzen 5, 8GB RAM, 512GB SSD)',
      product_price: '₹59,999',
      product_original_price: '₹74,999',
      product_star_rating: '4.3',
      product_num_ratings: 2345,
      product_photo: productImages.amazon.laptop,
      product_url: 'https://www.amazon.in/dp/B0CX2XXZYG',
      delivery: '2-3 days',
      is_prime: true,
    },
  ],
  watch: [
    {
      asin: 'AMZ007',
      product_title: 'Apple Watch Series 9 GPS 45mm Aluminium Case',
      product_price: '₹44,900',
      product_original_price: '₹49,900',
      product_star_rating: '4.5',
      product_num_ratings: 7890,
      product_photo: productImages.amazon.watch,
      product_url: 'https://www.amazon.in/dp/B0CHX85Y55',
      delivery: '1-2 days',
      is_prime: true,
    },
    {
      asin: 'AMZ007B',
      product_title: 'Apple Watch Series 9 GPS 41mm Aluminium Case',
      product_price: '₹39,900',
      product_original_price: '₹44,900',
      product_star_rating: '4.5',
      product_num_ratings: 7123,
      product_photo: productImages.amazon.watch,
      product_url: 'https://www.amazon.in/dp/B0CHX85Y55',
      delivery: '1-2 days',
      is_prime: true,
    },
    {
      asin: 'AMZ007C',
      product_title: 'Apple Watch Ultra 2 GPS Action Button',
      product_price: '₹84,900',
      product_original_price: '₹92,900',
      product_star_rating: '4.7',
      product_num_ratings: 4567,
      product_photo: productImages.amazon.watch,
      product_url: 'https://www.amazon.in/dp/B0CHX85Y55',
      delivery: '2 days',
      is_prime: true,
    },
    {
      asin: 'AMZ007D',
      product_title: 'Samsung Galaxy Watch 6 Classic 47mm',
      product_price: '₹24,999',
      product_original_price: '₹34,999',
      product_star_rating: '4.4',
      product_num_ratings: 5678,
      product_photo: productImages.amazon.watch,
      product_url: 'https://www.amazon.in/dp/B0CHX85Y55',
      delivery: '2-3 days',
      is_prime: true,
    },
  ],
};

export const flipkartDemoData: Record<string, FlipkartRawProduct[]> = {
  iphone: [
    {
      pid: 'FK001',
      name: 'Apple iPhone 15 Pro Max 256 GB Natural Titanium',
      selling_price: 156999,
      mrp: 179900,
      rating: 4.5,
      reviews: 10234,
      image_url: productImages.flipkart.iphone,
      link: '',
      delivery_info: '3-4 days',
      fassured: true,
    },
    {
      pid: 'FK001B',
      name: 'Apple iPhone 15 Pro Max 256 GB Space Black',
      selling_price: 155999,
      mrp: 179900,
      rating: 4.6,
      reviews: 10900,
      image_url: productImages.flipkart.iphone,
      link: '',
      delivery_info: '2-3 days',
      fassured: true,
    },
    {
      pid: 'FK001C',
      name: 'Apple iPhone 15 Pro Max 512 GB Natural Titanium',
      selling_price: 186999,
      mrp: 204900,
      rating: 4.5,
      reviews: 9876,
      image_url: productImages.flipkart.iphone,
      link: '',
      delivery_info: '3-4 days',
      fassured: true,
    },
    {
      pid: 'FK002',
      name: 'Apple iPhone 15 128 GB Blue',
      selling_price: 76999,
      mrp: 89900,
      rating: 4.4,
      reviews: 7654,
      image_url: productImages.flipkart.iphone,
      link: '',
      delivery_info: '2-3 days',
      fassured: true,
    },
    {
      pid: 'FK002B',
      name: 'Apple iPhone 15 128 GB Black',
      selling_price: 76499,
      mrp: 89900,
      rating: 4.5,
      reviews: 8123,
      image_url: productImages.flipkart.iphone,
      link: '',
      delivery_info: '2-3 days',
      fassured: true,
    },
    {
      pid: 'FK002C',
      name: 'Apple iPhone 15 256 GB Green',
      selling_price: 87999,
      mrp: 99900,
      rating: 4.4,
      reviews: 7456,
      image_url: productImages.flipkart.iphone,
      link: '',
      delivery_info: '3-4 days',
      fassured: true,
    },
    {
      pid: 'FK002D',
      name: 'Apple iPhone 15 Plus 128 GB Pink',
      selling_price: 87999,
      mrp: 99900,
      rating: 4.3,
      reviews: 6789,
      image_url: productImages.flipkart.iphone,
      link: '',
      delivery_info: '2-3 days',
      fassured: true,
    },
  ],
  samsung: [
    {
      pid: 'FK003',
      name: 'Samsung Galaxy S24 Ultra 5G 256 GB Titanium Black',
      selling_price: 124999,
      mrp: 149999,
      rating: 4.3,
      reviews: 8765,
      image_url: productImages.flipkart.samsung,
      link: '',
      delivery_info: '2-3 days',
      fassured: true,
    },
    {
      pid: 'FK003B',
      name: 'Samsung Galaxy S24 Ultra 5G 512 GB Titanium Gray',
      selling_price: 144999,
      mrp: 169999,
      rating: 4.4,
      reviews: 9234,
      image_url: productImages.flipkart.samsung,
      link: '',
      delivery_info: '3-4 days',
      fassured: true,
    },
    {
      pid: 'FK003C',
      name: 'Samsung Galaxy S24+ 5G 256 GB Onyx Black',
      selling_price: 96499,
      mrp: 119999,
      rating: 4.2,
      reviews: 7654,
      image_url: productImages.flipkart.samsung,
      link: '',
      delivery_info: '2-3 days',
      fassured: true,
    },
    {
      pid: 'FK003D',
      name: 'Samsung Galaxy S24 5G 256 GB Marble Gray',
      selling_price: 76999,
      mrp: 99999,
      rating: 4.1,
      reviews: 6543,
      image_url: productImages.flipkart.samsung,
      link: '',
      delivery_info: '2-3 days',
      fassured: true,
    },
  ],
  headphones: [
    {
      pid: 'FK004',
      name: 'Sony WH-1000XM5 Wireless ANC Headphones Black',
      selling_price: 25999,
      mrp: 34990,
      rating: 4.6,
      reviews: 12345,
      image_url: productImages.flipkart.headphones,
      link: '',
      delivery_info: '3-4 days',
      fassured: true,
    },
    {
      pid: 'FK004B',
      name: 'Sony WH-1000XM5 Silver (Refurbished)',
      selling_price: 24999,
      mrp: 34990,
      rating: 4.5,
      reviews: 9876,
      image_url: productImages.flipkart.headphones,
      link: '',
      delivery_info: '4-5 days',
      fassured: false,
    },
    {
      pid: 'FK005',
      name: 'Apple AirPods Pro 2nd Gen MagSafe Charging Case',
      selling_price: 23999,
      mrp: 26900,
      rating: 4.5,
      reviews: 19876,
      image_url: productImages.flipkart.headphones,
      link: '',
      delivery_info: '2 days',
      fassured: true,
    },
    {
      pid: 'FK005B',
      name: 'Apple AirPods Max Premium Headphones',
      selling_price: 52999,
      mrp: 59900,
      rating: 4.4,
      reviews: 4567,
      image_url: productImages.flipkart.headphones,
      link: '',
      delivery_info: '2-3 days',
      fassured: true,
    },
    {
      pid: 'FK005C',
      name: 'Jabra Elite 85t True Wireless Earbuds',
      selling_price: 18499,
      mrp: 24999,
      rating: 4.3,
      reviews: 7654,
      image_url: productImages.flipkart.headphones,
      link: '',
      delivery_info: '2-3 days',
      fassured: true,
    },
  ],
  laptop: [
    {
      pid: 'FK006',
      name: 'Apple MacBook Air M3 15 inch 8GB 256GB SSD',
      selling_price: 131999,
      mrp: 144900,
      rating: 4.7,
      reviews: 4567,
      image_url: productImages.flipkart.laptop,
      link: '',
      delivery_info: '3-4 days',
      fassured: true,
    },
    {
      pid: 'FK006B',
      name: 'Apple MacBook Air M3 15 inch 16GB 512GB SSD',
      selling_price: 161999,
      mrp: 174900,
      rating: 4.8,
      reviews: 4234,
      image_url: productImages.flipkart.laptop,
      link: '',
      delivery_info: '3-4 days',
      fassured: true,
    },
    {
      pid: 'FK006C',
      name: 'Dell XPS 13 Plus Intel Core i5 8GB 512GB',
      selling_price: 127999,
      mrp: 139999,
      rating: 4.5,
      reviews: 3123,
      image_url: productImages.flipkart.laptop,
      link: '',
      delivery_info: '4-5 days',
      fassured: true,
    },
    {
      pid: 'FK006D',
      name: 'HP Pavilion 15 AMD Ryzen 5 8GB 512GB',
      selling_price: 57999,
      mrp: 74999,
      rating: 4.2,
      reviews: 2105,
      image_url: productImages.flipkart.laptop,
      link: '',
      delivery_info: '2-3 days',
      fassured: true,
    },
  ],
  watch: [
    {
      pid: 'FK007',
      name: 'Apple Watch Series 9 GPS 45mm Aluminium',
      selling_price: 43999,
      mrp: 49900,
      rating: 4.4,
      reviews: 6543,
      image_url: productImages.flipkart.watch,
      link: '',
      delivery_info: '2-3 days',
      fassured: true,
    },
    {
      pid: 'FK007B',
      name: 'Apple Watch Series 9 GPS 41mm Aluminium',
      selling_price: 38999,
      mrp: 44900,
      rating: 4.4,
      reviews: 5876,
      image_url: productImages.flipkart.watch,
      link: '',
      delivery_info: '2-3 days',
      fassured: true,
    },
    {
      pid: 'FK007C',
      name: 'Apple Watch Ultra 2 GPS Action Button',
      selling_price: 82999,
      mrp: 92900,
      rating: 4.6,
      reviews: 3456,
      image_url: productImages.flipkart.watch,
      link: '',
      delivery_info: '2-3 days',
      fassured: true,
    },
    {
      pid: 'FK007D',
      name: 'Samsung Galaxy Watch 6 Classic 47mm',
      selling_price: 23999,
      mrp: 34999,
      rating: 4.3,
      reviews: 4567,
      image_url: productImages.flipkart.watch,
      link: '',
      delivery_info: '2-3 days',
      fassured: true,
    },
  ],
};


// assign AI demo photos to all datasets.  Previously only Amazon/Flipkart
// were covered; missing Meesho entries resulted in inconsistent behaviour when
// a consumer expected every product to have an ai_photo field.
function populateAiPhotos() {
  Object.entries(amazonDemoData).forEach(([cat, arr]) => {
    arr.forEach(p => {
      p.ai_photo = productImages.ai[cat as keyof typeof productImages.ai] || p.product_photo;
    });
  });
  Object.entries(flipkartDemoData).forEach(([cat, arr]) => {
    arr.forEach(p => {
      p.ai_photo = productImages.ai[cat as keyof typeof productImages.ai] || p.image_url;
    });
  });
  Object.entries(meeshoDemoData).forEach(([cat, arr]) => {
    arr.forEach(p => {
      p.ai_photo = productImages.ai[cat as keyof typeof productImages.ai] || p.images[0];
    });
  });
}

export const meeshoDemoData: Record<string, MeeshoRawProduct[]> = {
  iphone: [
    {
      product_id: 'MS001',
      title: 'iPhone 15 Pro Max 256GB Natural Titanium (Refurbished)',
      price: 145999,
      original_price: 179900,
      stars: 4.2,
      total_reviews: 5678,
      images: [productImages.meesho.iphone],
      url: buildMeeshoUrl('MS001'),
      shipping: '5-7 days',
    },
    {
      product_id: 'MS001B',
      title: 'iPhone 15 Pro Max 256GB Space Black (New)',
      price: 148999,
      original_price: 179900,
      stars: 4.3,
      total_reviews: 5900,
      images: [productImages.meesho.iphone],
      url: buildMeeshoUrl('MS001'),
      shipping: '4-6 days',
    },
    {
      product_id: 'MS001C',
      title: 'iPhone 15 Pro Max 512GB Natural Titanium',
      price: 175999,
      original_price: 204900,
      stars: 4.2,
      total_reviews: 4567,
      images: [productImages.meesho.iphone],
      url: buildMeeshoUrl('MS001'),
      shipping: '5-7 days',
    },
    {
      product_id: 'MS002',
      title: 'iPhone 15 128GB Blue (Brand New Sealed)',
      price: 74999,
      original_price: 89900,
      stars: 4.3,
      total_reviews: 4321,
      images: [productImages.meesho.iphone],
      url: buildMeeshoUrl('MS002'),
      shipping: '4-5 days',
    },
    {
      product_id: 'MS002B',
      title: 'iPhone 15 128GB Black (Original)',
      price: 74499,
      original_price: 89900,
      stars: 4.2,
      total_reviews: 4100,
      images: [productImages.meesho.iphone],
      url: buildMeeshoUrl('MS002'),
      shipping: '5-7 days',
    },
    {
      product_id: 'MS002C',
      title: 'iPhone 15 256GB Green (Factory Fresh)',
      price: 84999,
      original_price: 99900,
      stars: 4.1,
      total_reviews: 3456,
      images: [productImages.meesho.iphone],
      url: buildMeeshoUrl('MS002'),
      shipping: '4-5 days',
    },
    {
      product_id: 'MS002D',
      title: 'iPhone 15 Plus 128GB Pink (Sealed)',
      price: 83999,
      original_price: 99900,
      stars: 4.0,
      total_reviews: 2987,
      images: [productImages.meesho.iphone],
      url: buildMeeshoUrl('MS002'),
      shipping: '5-7 days',
    },
  ],
  samsung: [
    {
      product_id: 'MS003',
      title: 'Samsung Galaxy S24 Ultra 256GB Titanium Black',
      price: 119999,
      original_price: 149999,
      stars: 4.1,
      total_reviews: 6543,
      images: [productImages.meesho.samsung],
      url: buildMeeshoUrl('MS003'),
      shipping: '4-6 days',
    },
    {
      product_id: 'MS003B',
      title: 'Samsung Galaxy S24 Ultra 512GB Titanium Gray',
      price: 139999,
      original_price: 169999,
      stars: 4.2,
      total_reviews: 6789,
      images: [productImages.meesho.samsung],
      url: buildMeeshoUrl('MS003'),
      shipping: '5-7 days',
    },
    {
      product_id: 'MS003C',
      title: 'Samsung Galaxy S24+ 5G 256GB Onyx',
      price: 93999,
      original_price: 119999,
      stars: 4.0,
      total_reviews: 5432,
      images: [productImages.meesho.samsung],
      url: buildMeeshoUrl('MS003'),
      shipping: '4-6 days',
    },
    {
      product_id: 'MS003D',
      title: 'Samsung Galaxy S24 256GB Marble',
      price: 74999,
      original_price: 99999,
      stars: 3.9,
      total_reviews: 4321,
      images: [productImages.meesho.samsung],
      url: buildMeeshoUrl('MS003'),
      shipping: '5-7 days',
    },
  ],
  headphones: [
    {
      product_id: 'MS004',
      title: 'Sony WH-1000XM5 Noise Cancelling Headphones',
      price: 24499,
      original_price: 34990,
      stars: 4.4,
      total_reviews: 8765,
      images: [productImages.meesho.headphones],
      url: buildMeeshoUrl('MS004'),
      shipping: '5-7 days',
    },
    {
      product_id: 'MS004B',
      title: 'Sony WH-1000XM5 Silver',
      price: 23999,
      original_price: 34990,
      stars: 4.3,
      total_reviews: 7654,
      images: [productImages.meesho.headphones],
      url: buildMeeshoUrl('MS004'),
      shipping: '6-8 days',
    },
    {
      product_id: 'MS005',
      title: 'Apple AirPods Pro 2nd Generation',
      price: 22999,
      original_price: 26900,
      stars: 4.3,
      total_reviews: 12345,
      images: [productImages.meesho.headphones],
      url: buildMeeshoUrl('MS005'),
      shipping: '4-5 days',
    },
    {
      product_id: 'MS005B',
      title: 'Apple AirPods Max Premium',
      price: 51999,
      original_price: 59900,
      stars: 4.2,
      total_reviews: 3456,
      images: [productImages.meesho.headphones],
      url: buildMeeshoUrl('MS005'),
      shipping: '5-7 days',
    },
    {
      product_id: 'MS005C',
      title: 'Jabra Elite 85t Earbuds',
      price: 17999,
      original_price: 24999,
      stars: 4.2,
      total_reviews: 6543,
      images: [productImages.meesho.headphones],
      url: buildMeeshoUrl('MS005'),
      shipping: '4-6 days',
    },
  ],
  laptop: [
    {
      product_id: 'MS006',
      title: 'MacBook Air M3 15-inch 8GB 256GB',
      price: 128999,
      original_price: 144900,
      stars: 4.5,
      total_reviews: 2345,
      images: [productImages.meesho.laptop],
      url: buildMeeshoUrl('MS006'),
      shipping: '5-7 days',
    },
    {
      product_id: 'MS006B',
      title: 'MacBook Air M3 15-inch 16GB 512GB',
      price: 158999,
      original_price: 174900,
      stars: 4.5,
      total_reviews: 2156,
      images: [productImages.meesho.laptop],
      url: buildMeeshoUrl('MS006'),
      shipping: '6-8 days',
    },
    {
      product_id: 'MS006C',
      title: 'Dell XPS 13 Plus i5 8GB 512GB',
      price: 124999,
      original_price: 139999,
      stars: 4.3,
      total_reviews: 1987,
      images: [productImages.meesho.laptop],
      url: buildMeeshoUrl('MS006'),
      shipping: '5-7 days',
    },
    {
      product_id: 'MS006D',
      title: 'HP Pavilion 15 Ryzen 5 8GB 512GB',
      price: 55999,
      original_price: 74999,
      stars: 4.0,
      total_reviews: 1654,
      images: [productImages.meesho.laptop],
      url: buildMeeshoUrl('MS006'),
      shipping: '4-6 days',
    },
  ],
  watch: [
    {
      product_id: 'MS007',
      title: 'Apple Watch Series 9 GPS 45mm',
      price: 41999,
      original_price: 49900,
      stars: 4.2,
      total_reviews: 4567,
      images: [productImages.meesho.watch],
      url: buildMeeshoUrl('MS007'),
      shipping: '4-6 days',
    },
    {
      product_id: 'MS007B',
      title: 'Apple Watch Series 9 GPS 41mm',
      price: 37999,
      original_price: 44900,
      stars: 4.2,
      total_reviews: 3987,
      images: [productImages.meesho.watch],
      url: buildMeeshoUrl('MS007'),
      shipping: '5-7 days',
    },
    {
      product_id: 'MS007C',
      title: 'Apple Watch Ultra 2 GPS',
      price: 79999,
      original_price: 92900,
      stars: 4.4,
      total_reviews: 2345,
      images: [productImages.meesho.watch],
      url: buildMeeshoUrl('MS007'),
      shipping: '5-7 days',
    },
    {
      product_id: 'MS007D',
      title: 'Samsung Galaxy Watch 6 47mm',
      price: 21999,
      original_price: 34999,
      stars: 4.1,
      total_reviews: 3456,
      images: [productImages.meesho.watch],
      url: buildMeeshoUrl('MS007'),
      shipping: '4-6 days',
    },
  ],
};

// Search keywords mapping
// after all datasets are declared we can safely populate the AI images
// so that the helper will see every product in amazon/flipkart/meesho.
populateAiPhotos();

export const searchKeywords: Record<string, string[]> = {
  iphone: ['iphone', 'apple phone', 'iphone 15', 'iphone pro', 'apple mobile'],
  samsung: ['samsung', 'galaxy', 's24', 'samsung phone', 'galaxy ultra'],
  headphones: ['headphones', 'earphones', 'earbuds', 'airpods', 'sony', 'wireless headphones', 'bluetooth headphones'],
  laptop: ['laptop', 'macbook', 'notebook', 'computer', 'mac'],
  watch: ['watch', 'smartwatch', 'apple watch', 'fitness watch', 'smart watch'],
};

export function findMatchingCategory(query: string): string | null {
  const normalizedQuery = query.toLowerCase().trim();

  for (const [category, keywords] of Object.entries(searchKeywords)) {
    if (keywords.some(keyword => normalizedQuery.includes(keyword) || keyword.includes(normalizedQuery))) {
      return category;
    }
  }

  return null;
}
