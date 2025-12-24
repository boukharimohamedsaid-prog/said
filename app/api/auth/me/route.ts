import { NextRequest } from 'next/server';
import { authenticate } from '@/middleware/auth';
import { query } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { UserRow } from '@/types/db';

export async function GET(request: NextRequest) {
  try {
    const user = authenticate(request);
    
    const users = await query<UserRow[]>(
      `SELECT id, name, email, phone, address, city, postal_code, role, created_at, updated_at 
       FROM users WHERE id = ?`,
      [user.userId]
    );
    
    if (users.length === 0) {
      return errorResponse('User not found', 404);
    }
    
    return successResponse(users[0]);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '';
    console.error('Get user error:', error);
    const message = error instanceof Error ? error.message : 'Failed to get user profile';
    return errorResponse(message, 401);
  }
}
