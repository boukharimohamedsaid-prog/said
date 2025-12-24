import { NextRequest } from 'next/server';
import { verifyAccessToken, extractBearerToken } from '@/lib/auth';
import { JWTPayload } from '@/types';

export interface AuthenticatedRequest extends NextRequest {
  user?: JWTPayload;
}

export function authenticate(request: NextRequest): JWTPayload {
  const authHeader = request.headers.get('authorization');
  const token = extractBearerToken(authHeader);

  if (!token) {
    throw new Error('Authentication required');
  }

  try {
    const payload = verifyAccessToken(token);
    return payload;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
}

export function optionalAuthenticate(request: NextRequest): JWTPayload | null {
  try {
    return authenticate(request);
  } catch {
    return null;
  }
}
