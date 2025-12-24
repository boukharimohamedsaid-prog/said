import { NextRequest } from 'next/server';
import { verifyRefreshToken, generateAccessToken, generateRefreshToken } from '@/lib/auth';
import { successResponse, errorResponse } from '@/lib/response';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { refreshToken } = body;
    
    if (!refreshToken) {
      return errorResponse('Refresh token required', 400);
    }
    
    const payload = verifyRefreshToken(refreshToken);
    
    const newAccessToken = generateAccessToken({
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    });
    
    const newRefreshToken = generateRefreshToken({
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    });
    
    return successResponse({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '';
    console.error('Refresh token error:', error);
    return errorResponse('Invalid or expired refresh token', 401);
  }
}
