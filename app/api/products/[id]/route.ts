import { NextRequest } from 'next/server';
import { updateProductSchema } from '@/lib/validators';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/adminCheck';
import { query } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { ProductRow, DbResult, ProductWithCategory } from '@/types/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = parseInt(id, 10);
    
    if (isNaN(productId)) {
      return errorResponse('Invalid product ID', 400);
    }
    
    const products = await query<ProductWithCategory[]>(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ?`,
      [productId]
    );
    
    if (products.length === 0) {
      return errorResponse('Product not found', 404);
    }
    
    const relatedProducts = await query<ProductWithCategory[]>(
      `SELECT p.*, c.name as category_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.category_id = ? AND p.id != ?
       LIMIT 4`,
      [products[0].category_id, productId]
    );
    
    return successResponse({
      product: products[0],
      relatedProducts,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '';
    console.error('Get product error:', error);
    return errorResponse('Failed to fetch product', 500);
  }
}

export async function PUT(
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
    const validatedData = updateProductSchema.parse(body);
    
    const existingProducts = await query<ProductRow[]>(
      'SELECT id FROM products WHERE id = ?',
      [productId]
    );
    
    if (existingProducts.length === 0) {
      return errorResponse('Product not found', 404);
    }
    
    if (validatedData.sku) {
      const duplicateSkus = await query<ProductRow[]>(
        'SELECT id FROM products WHERE sku = ? AND id != ?',
        [validatedData.sku, productId]
      );
      
      if (duplicateSkus.length > 0) {
        return errorResponse('Product with this SKU already exists', 409);
      }
    }
    
    const updates: string[] = [];
    const updateParams: any[] = [];
    
    Object.entries(validatedData).forEach(([key, value]) => {
      updates.push(`${key} = ?`);
      updateParams.push(value);
    });
    
    if (updates.length > 0) {
      updateParams.push(productId);
      await query<DbResult>(
        `UPDATE products SET ${updates.join(', ')} WHERE id = ?`,
        updateParams
      );
    }
    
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
    console.error('Update product error:', error);
    return errorResponse('Failed to update product', 500);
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
    const productId = parseInt(id, 10);
    
    if (isNaN(productId)) {
      return errorResponse('Invalid product ID', 400);
    }
    
    const existingProducts = await query<ProductRow[]>(
      'SELECT id FROM products WHERE id = ?',
      [productId]
    );
    
    if (existingProducts.length === 0) {
      return errorResponse('Product not found', 404);
    }
    
    await query<DbResult>('DELETE FROM products WHERE id = ?', [productId]);
    
    return successResponse({ message: 'Product deleted successfully' });
  } catch (error: any) {
    if (error.message === 'Authentication required' || error.message === 'Invalid or expired token') {
      return errorResponse(error.message, 401);
    }
    if (error.message === 'Admin access required') {
      return errorResponse(error.message, 403);
    }
    console.error('Delete product error:', error);
    return errorResponse('Failed to delete product', 500);
  }
}
