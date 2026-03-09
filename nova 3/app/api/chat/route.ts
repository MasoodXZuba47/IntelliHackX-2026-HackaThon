import { NextRequest, NextResponse } from 'next/server';
import { getGeminiResponse } from '@/backend/gemini';

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q') || '';
  const context = request.nextUrl.searchParams.get('context');

  try {
    const response = await getGeminiResponse(q, context || undefined);
    return NextResponse.json(response);
  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json({
      text: 'Quick tip: Compare products across multiple platforms for the best deal!',
      suggestions: ['Price comparison', 'Best deals', 'Free shipping'],
    });
  }
}
