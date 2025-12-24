import { NextRequest } from 'next/server';
import { loginSchema } from '@/lib/validators';
import { comparePassword, generateAccessToken, generateRefreshToken } from '@/lib/auth';
import { query } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { UserRow } from '@/types/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const validatedData = loginSchema.parse(body);
    
    const users = await query<UserRow[]>(
      'SELECT id, name, email, password_hash, role FROM users WHERE email = ?',
      [validatedData.email]
    );
    
    if (users.length === 0) {
      return errorResponse('Invalid email or password', 401);
    }
    
    const user = users[0];
    
    const isValidPassword = await comparePassword(validatedData.password, user.password_hash);
    
    if (!isValidPassword) {
      return errorResponse('Invalid email or password', 401);
    }
    
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role || 'user',
    });
    
    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role || 'user',
    });
    
    return successResponse({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role || 'user',
      },
      accessToken,
      refreshToken,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '';
    if (error instanceof Error && error.name === 'ZodError') {
      return errorResponse((error as { errors: Array<{ message?: string }> }).errors[0]?.message || 'Validation error', 400);
    }
    console.error('Login error:', error);
    return errorResponse('Login failed', 500);
  }
}
