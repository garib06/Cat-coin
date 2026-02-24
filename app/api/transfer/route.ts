import { NextRequest, NextResponse } from 'next/server';

// This would be the middleware API endpoint URL
const MIDDLEWARE_API_URL = process.env.MIDDLEWARE_API_URL || 'https://api.example.com/transfer/cat-to-dog';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fromCatUid, toDogUid, catAmount, transactionId } = body;

    // Validate input
    if (!fromCatUid || !toDogUid || !catAmount) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Call external middleware API
    const middlewareResponse = await fetch(MIDDLEWARE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.MIDDLEWARE_API_KEY}`,
      },
      body: JSON.stringify({
        fromCatUid,
        toDogUid,
        catAmount,
      }),
    });

    if (!middlewareResponse.ok) {
      console.error('Middleware API error:', middlewareResponse.statusText);
      return NextResponse.json(
        { status: 'failed', error: 'Middleware transfer failed' },
        { status: 500 }
      );
    }

    const middlewareResult = await middlewareResponse.json();

    // Middleware response should contain status: 'success', 'pending', or 'failed'
    return NextResponse.json({
      status: middlewareResult.status || 'pending',
      transactionId,
      message: middlewareResult.message || 'Transfer processed',
    });
  } catch (error) {
    console.error('Transfer API error:', error);
    return NextResponse.json(
      { error: 'Transfer processing failed', status: 'failed' },
      { status: 500 }
    );
  }
}
