// Gemini AI service for intelligent product insights & chat

const GEMINI_KEY = process.env.GOOGLE_GEMINI_API_KEY;
const MODEL = 'gemini-pro';

export interface GeminiResponse {
  text: string;
  suggestions?: string[];
}

/**
 * Get AI-powered product insights or chat response
 */
export async function getGeminiResponse(userQuery: string, context?: string): Promise<GeminiResponse> {
  if (!GEMINI_KEY) {
    console.warn('Missing GOOGLE_GEMINI_API_KEY');
    return {
      text: 'AI service unavailable. Try searching directly.',
      suggestions: ['iPhone', 'Samsung', 'Laptop', 'Headphones'],
    };
  }

  try {
    const systemPrompt = `You are Nova MART's AI assistant. Help users find products on Amazon, Flipkart, and Meesho.
Keep responses short (1-2 sentences max). Be friendly and product-focused.
If asked about pricing, delivery, or reviews - acknowledge but suggest they use the search feature.`;

    const prompt = context
      ? `${systemPrompt}\n\nUser context: Found products for "${context}". User says: "${userQuery}"`
      : `${systemPrompt}\n\nUser: "${userQuery}"`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }],
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 100,
          },
        }),
      }
    );

    if (!response.ok) {
      const err = await response.text();
      console.error('Gemini error:', err);
      return {
        text: 'Let me help you find the best deals! Search for any product.',
        suggestions: ['iPhone 15', 'Samsung TV', 'Nike Shoes', 'Gaming Laptop'],
      };
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I couldn\'t understand that.';

    return {
      text: text.trim(),
      suggestions: extractSuggestions(userQuery),
    };
  } catch (error) {
    console.error('Gemini fetch error:', error);
    return {
      text: 'Unable to connect to AI service.',
      suggestions: ['Search for products', 'Compare prices', 'Check reviews'],
    };
  }
}

/**
 * Extract product suggestions from user query
 */
function extractSuggestions(query: string): string[] {
  const keywords: Record<string, string[]> = {
    phone: ['iPhone 15', 'Samsung S24', 'OnePlus 12'],
    laptop: ['MacBook Air', 'Dell XPS', 'ThinkPad'],
    headphone: ['Sony WH-1000XM5', 'AirPods Pro', 'Bose QC45'],
    watch: ['Apple Watch', 'Samsung Watch', 'Fitbit'],
    shoe: ['Nike Air', 'Adidas Boost', 'Puma'],
    camera: ['Canon EOS', 'Sony A6700', 'Nikon Z9'],
  };

  const q = query.toLowerCase();
  for (const [key, values] of Object.entries(keywords)) {
    if (q.includes(key)) return values;
  }

  return ['Top Deals', 'Best Sellers', 'On Sale', 'New Arrivals'];
}
