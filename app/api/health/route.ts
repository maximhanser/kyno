import { initializeDatabase } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

// Initialize database on startup
initializeDatabase();

export async function GET(request: NextRequest) {
  return NextResponse.json({ status: 'API running' });
}
