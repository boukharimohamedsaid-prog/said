import { NextRequest } from 'next/server';
import { cartItemSchema } from '@/lib/validators';
import { authenticate } from '@/middleware/auth';
import { query } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { CartItemRow, ProductRow, DbResult, CartItemWithProduct } from '@/types/db';

export async function GET(request: NextRequest) {
  try {
    const user = authenticate(request);
    
    const cartItems = await query<CartItemWithProduct[]>(
      `SELECT c.*, p.name, p.price, p.stock_quantity, p.image_url, p.sku
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ?
       ORDER BY c.created_at DESC`,
      [user.userId]
    );
    
    const total = cartItems.reduce((sum, item) => sum + ((item.price || 0) * item.quantity), 0);
    
    return successResponse({
      items: cartItems,
      total,
      itemCount: cartItems.length,
    });
  } catch (error: any) {
    if (error.message === 'Authentication required' || error.message === 'Invalid or expired token') {
      return errorResponse(error.message, 401);
    }
    console.error('Get cart error:', error);
    return errorResponse('Failed to fetch cart', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = authenticate(request);
    
    const body = await request.json();
    const validatedData = cartItemSchema.parse(body);
    
    const products = await query<ProductRow[]>(
      'SELECT id, stock_quantity FROM products WHERE id = ?',
      [validatedData.product_id]
    );
    
    if (products.length === 0) {
      return errorResponse('Product not found', 404);
    }
    
    if (products[0].stock_quantity < validatedData.quantity) {
      return errorResponse('Insufficient stock', 400);
    }
    
    const existingCartItems = await query<CartItemRow[]>(
      'SELECT id, quantity FROM cart WHERE user_id = ? AND product_id = ?',
      [user.userId, validatedData.product_id]
    );
    
    if (existingCartItems.length > 0) {
      const newQuantity = existingCartItems[0].quantity + validatedData.quantity;
      
      if (products[0].stock_quantity < newQuantity) {
        return errorResponse('Insufficient stock', 400);
      }
      
      await query<DbResult>(
        'UPDATE cart SET quantity = ? WHERE id = ?',
        [newQuantity, existingCartItems[0].id]
      );
    } else {
      await query<DbResult>(
        'INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)',
        [user.userId, validatedData.product_id, validatedData.quantity]
      );
    }
    
    const cartItems = await query<any[]>(
      `SELECT c.*, p.name, p.price, p.stock_quantity, p.image_url
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ?`,
      [user.userId]
    );
    
    return successResponse({ items: cartItems }, 201);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return errorResponse(error.errors[0]?.message || 'Validation error', 400);
    }
    if (error.message === 'Authentication required' || error.message === 'Invalid or expired token') {
      return errorResponse(error.message, 401);
    }
    console.error('Add to cart error:', error);
    return errorResponse('Failed to add item to cart', 500);
  }
}
