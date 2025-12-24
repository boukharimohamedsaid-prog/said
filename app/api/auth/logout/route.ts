import { NextRequest } from 'next/server';
import { messageResponse } from '@/lib/response';

export async function POST(request: NextRequest) {
  return messageResponse('Logged out successfully');
}
