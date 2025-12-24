import { NextRequest } from 'next/server';
import { createOrderSchema } from '@/lib/validators';
import { authenticate } from '@/middleware/auth';
import { query, getPool } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { OrderRow, DbResult } from '@/types/db';

function generateOrderNumber(): string {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `ORD-${timestamp}-${random}`;
}

export async function POST(request: NextRequest) {
  const connection = await getPool().getConnection();
  
  try {
    await connection.beginTransaction();
    
    const user = authenticate(request);
    
    const body = await request.json();
    const validatedData = createOrderSchema.parse(body);
    
    const [cartItems] = await connection.execute<any[]>(
      `SELECT c.product_id, c.quantity, p.price, p.stock_quantity, p.name
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ?`,
      [user.userId]
    );
    
    if (cartItems.length === 0) {
      await connection.rollback();
      return errorResponse('Cart is empty', 400);
    }
    
    for (const item of cartItems) {
      if (item.stock_quantity < item.quantity) {
        await connection.rollback();
        return errorResponse(`Insufficient stock for ${item.name}`, 400);
      }
    }
    
    const subtotal = cartItems.reduce((sum: number, item: any) => 
      sum + (item.price * item.quantity), 0
    );
    const taxAmount = subtotal * 0.1;
    const shippingAmount = 10.00;
    const totalAmount = subtotal + taxAmount + shippingAmount;
    
    const orderNumber = generateOrderNumber();
    
    const [orderResult] = await connection.execute<DbResult>(
      `INSERT INTO orders (user_id, order_number, total_amount, tax_amount, shipping_amount, 
       status, payment_method, shipping_address, notes)
       VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?)`,
      [
        user.userId,
        orderNumber,
        totalAmount,
        taxAmount,
        shippingAmount,
        validatedData.payment_method,
        validatedData.shipping_address,
        validatedData.notes || null,
      ]
    );
    
    const orderId = orderResult.insertId;
    
    for (const item of cartItems) {
      await connection.execute(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price)
         VALUES (?, ?, ?, ?)`,
        [orderId, item.product_id, item.quantity, item.price]
      );
      
      await connection.execute(
        'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }
    
    await connection.execute('DELETE FROM cart WHERE user_id = ?', [user.userId]);
    
    await connection.commit();
    
    const [orders] = await connection.execute<OrderRow[]>(
      'SELECT * FROM orders WHERE id = ?',
      [orderId]
    );
    
    return successResponse(orders[0], 201);
  } catch (error: any) {
    await connection.rollback();
    
    if (error.name === 'ZodError') {
      return errorResponse(error.errors[0]?.message || 'Validation error', 400);
    }
    if (error.message === 'Authentication required' || error.message === 'Invalid or expired token') {
      return errorResponse(error.message, 401);
    }
    console.error('Create order error:', error);
    return errorResponse('Failed to create order', 500);
  } finally {
    connection.release();
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = authenticate(request);
    
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);
    
    const orders = await query<OrderRow[]>(
      `SELECT * FROM orders 
       WHERE user_id = ? 
       ORDER BY created_at DESC 
       LIMIT ? OFFSET ?`,
      [user.userId, limit, offset]
    );
    
    const countResult = await query<any[]>(
      'SELECT COUNT(*) as total FROM orders WHERE user_id = ?',
      [user.userId]
    );
    const total = countResult[0]?.total || 0;
    
    return successResponse({
      orders,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + orders.length < total,
      },
    });
  } catch (error: any) {
    if (error.message === 'Authentication required' || error.message === 'Invalid or expired token') {
      return errorResponse(error.message, 401);
    }
    console.error('Get orders error:', error);
    return errorResponse('Failed to fetch orders', 500);
  }
}
