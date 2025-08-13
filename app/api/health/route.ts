import { NextResponse } from 'next/server';

export const GET = async () => {
  return NextResponse.json(
    {
      status: 'ok',
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
};

// Make sure the health check endpoint is not cached
export const dynamic = 'force-dynamic';
