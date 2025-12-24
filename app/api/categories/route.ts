import { NextRequest } from 'next/server';
import { categorySchema } from '@/lib/validators';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/adminCheck';
import { query } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { CategoryRow, DbResult } from '@/types/db';

export async function GET(request: NextRequest) {
  try {
    const categories = await query<CategoryRow[]>(
      'SELECT * FROM categories ORDER BY name'
    );
    
    return successResponse(categories);
  } catch (error: any) {
    console.error('Get categories error:', error);
    return errorResponse('Failed to fetch categories', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = authenticate(request);
    requireAdmin(user);
    
    const body = await request.json();
    const validatedData = categorySchema.parse(body);
    
    const existingCategories = await query<CategoryRow[]>(
      'SELECT id FROM categories WHERE slug = ?',
      [validatedData.slug]
    );
    
    if (existingCategories.length > 0) {
      return errorResponse('Category with this slug already exists', 409);
    }
    
    const result = await query<DbResult>(
      'INSERT INTO categories (name, description, slug) VALUES (?, ?, ?)',
      [validatedData.name, validatedData.description || null, validatedData.slug]
    );
    
    const categories = await query<CategoryRow[]>(
      'SELECT * FROM categories WHERE id = ?',
      [result.insertId]
    );
    
    return successResponse(categories[0], 201);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return errorResponse(error.errors[0]?.message || 'Validation error', 400);
    }
    if (error.message === 'Authentication required' || error.message === 'Invalid or expired token') {
      return errorResponse(error.message, 401);
    }
    if (error.message === 'Admin access required') {
      return errorResponse(error.message, 403);
    }
    console.error('Create category error:', error);
    return errorResponse('Failed to create category', 500);
  }
}
