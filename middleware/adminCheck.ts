import { JWTPayload } from '@/types';

export function requireAdmin(user: JWTPayload): void {
  if (user.role !== 'admin') {
    throw new Error('Admin access required');
  }
}

export function isAdmin(user: JWTPayload): boolean {
  return user.role === 'admin';
}
