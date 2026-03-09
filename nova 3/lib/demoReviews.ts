// Demo reviews data for fallback when API fails

export const demoAmazonReviews = {
  reviews: [
    {
      review_id: 'R1234567890',
      reviewer_name: 'Priya M.',
      review_title: 'Excellent product, highly recommended!',
      review_content: 'Great quality and fast delivery. Very satisfied with this purchase. Will definitely recommend to friends and family.',
      review_date: '2026-02-15',
      review_star_rating: 5,
      review_helpful: 45,
      verified_purchase: true,
    },
    {
      review_id: 'R1234567891',
      reviewer_name: 'Rajesh K.',
      review_title: 'Good value for money',
      review_content: 'The product quality is decent and the price is competitive. Packaging could be better but overall satisfied.',
      review_date: '2026-02-10',
      review_star_rating: 4,
      review_helpful: 28,
      verified_purchase: true,
    },
    {
      review_id: 'R1234567892',
      reviewer_name: 'Ananya S.',
      review_title: 'Perfect! Exactly as described',
      review_content: 'Arrived on time, product matches the description perfectly. Customer service was helpful too.',
      review_date: '2026-02-05',
      review_star_rating: 5,
      review_helpful: 62,
      verified_purchase: true,
    },
    {
      review_id: 'R1234567893',
      reviewer_name: 'Vikram P.',
      review_title: 'Average product',
      review_content: 'Works as expected but nothing special. There are better alternatives available at similar price points.',
      review_date: '2026-01-28',
      review_star_rating: 3,
      review_helpful: 15,
      verified_purchase: true,
    },
    {
      review_id: 'R1234567894',
      reviewer_name: 'Neha T.',
      review_title: 'Excellent battery life and performance',
      review_content: 'Very impressed with the performance and battery life. Highly recommend for anyone looking for a reliable device.',
      review_date: '2026-01-20',
      review_star_rating: 5,
      review_helpful: 89,
      verified_purchase: true,
    },
  ],
};

export function getRandomReviews(count: number = 5) {
  return demoAmazonReviews.reviews.slice(0, count);
}
