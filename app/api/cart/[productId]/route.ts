import { NextRequest } from 'next/server';
import { updateCartItemSchema } from '@/lib/validators';
import { authenticate } from '@/middleware/auth';
import { query } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { CartItemRow, ProductRow, DbResult } from '@/types/db';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const user = authenticate(request);
    
    const { productId } = await params;
    const productIdNum = parseInt(productId, 10);
    
    if (isNaN(productIdNum)) {
      return errorResponse('Invalid product ID', 400);
    }
    
    const body = await request.json();
    const validatedData = updateCartItemSchema.parse(body);
    
    const products = await query<ProductRow[]>(
      'SELECT stock_quantity FROM products WHERE id = ?',
      [productIdNum]
    );
    
    if (products.length === 0) {
      return errorResponse('Product not found', 404);
    }
    
    if (products[0].stock_quantity < validatedData.quantity) {
      return errorResponse('Insufficient stock', 400);
    }
    
    const cartItems = await query<CartItemRow[]>(
      'SELECT id FROM cart WHERE user_id = ? AND product_id = ?',
      [user.userId, productIdNum]
    );
    
    if (cartItems.length === 0) {
      return errorResponse('Cart item not found', 404);
    }
    
    await query<DbResult>(
      'UPDATE cart SET quantity = ? WHERE id = ?',
      [validatedData.quantity, cartItems[0].id]
    );
    
    const updatedCartItems = await query<any[]>(
      `SELECT c.*, p.name, p.price, p.stock_quantity, p.image_url
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.id = ?`,
      [cartItems[0].id]
    );
    
    return successResponse(updatedCartItems[0]);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return errorResponse(error.errors[0]?.message || 'Validation error', 400);
    }
    if (error.message === 'Authentication required' || error.message === 'Invalid or expired token') {
      return errorResponse(error.message, 401);
    }
    console.error('Update cart item error:', error);
    return errorResponse('Failed to update cart item', 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const user = authenticate(request);
    
    const { productId } = await params;
    const productIdNum = parseInt(productId, 10);
    
    if (isNaN(productIdNum)) {
      return errorResponse('Invalid product ID', 400);
    }
    
    const result = await query<DbResult>(
      'DELETE FROM cart WHERE user_id = ? AND product_id = ?',
      [user.userId, productIdNum]
    );
    
    if (result.affectedRows === 0) {
      return errorResponse('Cart item not found', 404);
    }
    
    return successResponse({ message: 'Item removed from cart' });
  } catch (error: any) {
    if (error.message === 'Authentication required' || error.message === 'Invalid or expired token') {
      return errorResponse(error.message, 401);
    }
    console.error('Delete cart item error:', error);
    return errorResponse('Failed to remove item from cart', 500);
  }
}
