import { NextRequest } from 'next/server';
import { authenticate } from '@/middleware/auth';
import { query } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { OrderRow, OrderItemRow } from '@/types/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = authenticate(request);
    
    const { id } = await params;
    const orderId = parseInt(id, 10);
    
    if (isNaN(orderId)) {
      return errorResponse('Invalid order ID', 400);
    }
    
    const orders = await query<OrderRow[]>(
      'SELECT * FROM orders WHERE id = ? AND user_id = ?',
      [orderId, user.userId]
    );
    
    if (orders.length === 0) {
      return errorResponse('Order not found', 404);
    }
    
    const orderItems = await query<any[]>(
      `SELECT oi.*, p.name, p.image_url, p.sku
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [orderId]
    );
    
    return successResponse({
      order: orders[0],
      items: orderItems,
    });
  } catch (error: any) {
    if (error.message === 'Authentication required' || error.message === 'Invalid or expired token') {
      return errorResponse(error.message, 401);
    }
    console.error('Get order error:', error);
    return errorResponse('Failed to fetch order', 500);
  }
}
