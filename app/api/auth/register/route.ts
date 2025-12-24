import { NextRequest } from 'next/server';
import { registerSchema } from '@/lib/validators';
import { hashPassword, generateAccessToken, generateRefreshToken } from '@/lib/auth';
import { query } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { UserRow, DbResult } from '@/types/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const validatedData = registerSchema.parse(body);
    
    const existingUsers = await query<UserRow[]>(
      'SELECT id FROM users WHERE email = ?',
      [validatedData.email]
    );
    
    if (existingUsers.length > 0) {
      return errorResponse('Email already registered', 409);
    }
    
    const passwordHash = await hashPassword(validatedData.password);
    
    const result = await query<DbResult>(
      `INSERT INTO users (name, email, password_hash, phone, address, city, postal_code, role) 
       VALUES (?, ?, ?, ?, ?, ?, ?, 'user')`,
      [
        validatedData.name,
        validatedData.email,
        passwordHash,
        validatedData.phone || null,
        validatedData.address || null,
        validatedData.city || null,
        validatedData.postal_code || null,
      ]
    );
    
    const userId = result.insertId;
    
    const accessToken = generateAccessToken({
      userId,
      email: validatedData.email,
      role: 'user',
    });
    
    const refreshToken = generateRefreshToken({
      userId,
      email: validatedData.email,
      role: 'user',
    });
    
    return successResponse(
      {
        user: {
          id: userId,
          name: validatedData.name,
          email: validatedData.email,
          role: 'user',
        },
        accessToken,
        refreshToken,
      },
      201
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '';
    if (error instanceof Error && error.name === 'ZodError') {
      return errorResponse((error as { errors: Array<{ message?: string }> }).errors[0]?.message || 'Validation error', 400);
    }
    console.error('Register error:', error);
    return errorResponse('Registration failed', 500);
  }
}
