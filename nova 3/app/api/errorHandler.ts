/**
 * Global API Error Handler
 * Standardizes error responses across all API routes
 */

import { NextResponse } from 'next/server';

export interface ErrorResponse {
  error: string;
  message: string;
  status: number;
  timestamp: string;
}

export class APIError extends Error {
  constructor(
    public status: number = 500,
    message: string = 'Internal Server Error',
  ) {
    super(message);
    this.name = 'APIError';
  }
}

export function handleAPIError(error: unknown, context: string = 'API'): NextResponse {
  const timestamp = new Date().toISOString();

  // Log the error
  if (error instanceof Error) {
    console.error(`[${context}] Error:`, {
      name: error.name,
      message: error.message,
      stack: error.stack?.substring(0, 500),
      timestamp,
    });
  } else {
    console.error(`[${context}] Unknown error:`, error, { timestamp });
  }

  // Handle specific error types
  if (error instanceof APIError) {
    return NextResponse.json(
      {
        error: error.message,
        status: error.status,
        timestamp,
      },
      { status: error.status }
    );
  }

  if (error instanceof SyntaxError) {
    return NextResponse.json(
      {
        error: 'Invalid request format',
        message: error.message,
        status: 400,
        timestamp,
      },
      { status: 400 }
    );
  }

  if (error instanceof TypeError) {
    console.error(`[${context}] Type Error - possible API response format mismatch`);
    return NextResponse.json(
      {
        error: 'Service temporarily unavailable',
        message: 'Failed to process response',
        status: 503,
        timestamp,
      },
      { status: 503 }
    );
  }

  // Network/timeout errors
  const errorMsg = error instanceof Error ? error.message : String(error);
  if (
    errorMsg.includes('timeout') ||
    errorMsg.includes('ECONNREFUSED') ||
    errorMsg.includes('ETIMEDOUT')
  ) {
    return NextResponse.json(
      {
        error: 'Request timeout',
        message: 'External service is not responding',
        status: 504,
        timestamp,
      },
      { status: 504 }
    );
  }

  // Default error response
  return NextResponse.json(
    {
      error: 'Internal server error',
      message: process.env.NODE_ENV === 'development' 
        ? (error instanceof Error ? error.message : String(error))
        : 'An unexpected error occurred',
      status: 500,
      timestamp,
    },
    { status: 500 }
  );
}

/**
 * Wrap an async API handler with automatic error handling
 */
export function withErrorHandler(
  handler: (request: Request) => Promise<NextResponse>
): (request: Request) => Promise<NextResponse> {
  return async (request: Request) => {
    try {
      return await handler(request);
    } catch (error) {
      return handleAPIError(error, 'API Route');
    }
  };
}
