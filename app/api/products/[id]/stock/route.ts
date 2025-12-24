import { NextRequest } from 'next/server';
import { stockUpdateSchema } from '@/lib/validators';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/adminCheck';
import { query } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { ProductRow, DbResult } from '@/types/db';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = authenticate(request);
    requireAdmin(user);
    
    const { id } = await params;
    const productId = parseInt(id, 10);
    
    if (isNaN(productId)) {
      return errorResponse('Invalid product ID', 400);
    }
    
    const body = await request.json();
    const validatedData = stockUpdateSchema.parse(body);
    
    const existingProducts = await query<ProductRow[]>(
      'SELECT id FROM products WHERE id = ?',
      [productId]
    );
    
    if (existingProducts.length === 0) {
      return errorResponse('Product not found', 404);
    }
    
    await query<DbResult>(
      'UPDATE products SET stock_quantity = ? WHERE id = ?',
      [validatedData.stock_quantity, productId]
    );
    
    const updatedProducts = await query<ProductRow[]>(
      'SELECT * FROM products WHERE id = ?',
      [productId]
    );
    
    return successResponse(updatedProducts[0]);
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
    console.error('Update stock error:', error);
    return errorResponse('Failed to update stock', 500);
  }
}
