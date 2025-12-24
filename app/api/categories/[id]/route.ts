import { NextRequest } from 'next/server';
import { updateCategorySchema } from '@/lib/validators';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/adminCheck';
import { query } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { CategoryRow, DbResult } from '@/types/db';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = authenticate(request);
    requireAdmin(user);
    
    const { id } = await params;
    const categoryId = parseInt(id, 10);
    
    if (isNaN(categoryId)) {
      return errorResponse('Invalid category ID', 400);
    }
    
    const body = await request.json();
    const validatedData = updateCategorySchema.parse(body);
    
    const existingCategories = await query<CategoryRow[]>(
      'SELECT id FROM categories WHERE id = ?',
      [categoryId]
    );
    
    if (existingCategories.length === 0) {
      return errorResponse('Category not found', 404);
    }
    
    if (validatedData.slug) {
      const duplicateSlugs = await query<CategoryRow[]>(
        'SELECT id FROM categories WHERE slug = ? AND id != ?',
        [validatedData.slug, categoryId]
      );
      
      if (duplicateSlugs.length > 0) {
        return errorResponse('Category with this slug already exists', 409);
      }
    }
    
    const updates: string[] = [];
    const updateParams: any[] = [];
    
    Object.entries(validatedData).forEach(([key, value]) => {
      updates.push(`${key} = ?`);
      updateParams.push(value);
    });
    
    if (updates.length > 0) {
      updateParams.push(categoryId);
      await query<DbResult>(
        `UPDATE categories SET ${updates.join(', ')} WHERE id = ?`,
        updateParams
      );
    }
    
    const updatedCategories = await query<CategoryRow[]>(
      'SELECT * FROM categories WHERE id = ?',
      [categoryId]
    );
    
    return successResponse(updatedCategories[0]);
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
    console.error('Update category error:', error);
    return errorResponse('Failed to update category', 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = authenticate(request);
    requireAdmin(user);
    
    const { id } = await params;
    const categoryId = parseInt(id, 10);
    
    if (isNaN(categoryId)) {
      return errorResponse('Invalid category ID', 400);
    }
    
    const existingCategories = await query<CategoryRow[]>(
      'SELECT id FROM categories WHERE id = ?',
      [categoryId]
    );
    
    if (existingCategories.length === 0) {
      return errorResponse('Category not found', 404);
    }
    
    await query<DbResult>('DELETE FROM categories WHERE id = ?', [categoryId]);
    
    return successResponse({ message: 'Category deleted successfully' });
  } catch (error: any) {
    if (error.message === 'Authentication required' || error.message === 'Invalid or expired token') {
      return errorResponse(error.message, 401);
    }
    if (error.message === 'Admin access required') {
      return errorResponse(error.message, 403);
    }
    console.error('Delete category error:', error);
    return errorResponse('Failed to delete category', 500);
  }
}
