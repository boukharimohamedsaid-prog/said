import { NextRequest } from 'next/server';
import { authenticate } from '@/middleware/auth';
import { query } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { DbResult } from '@/types/db';

export async function POST(request: NextRequest) {
  try {
    const user = authenticate(request);
    
    await query<DbResult>('DELETE FROM cart WHERE user_id = ?', [user.userId]);
    
    return successResponse({ message: 'Cart cleared successfully' });
  } catch (error: any) {
    if (error.message === 'Authentication required' || error.message === 'Invalid or expired token') {
      return errorResponse(error.message, 401);
    }
    console.error('Clear cart error:', error);
    return errorResponse('Failed to clear cart', 500);
  }
}
