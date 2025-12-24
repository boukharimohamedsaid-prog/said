import { NextRequest } from 'next/server';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/adminCheck';
import { query } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { OrderRow } from '@/types/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = authenticate(request);
    requireAdmin(user);
    
    const { id } = await params;
    const orderId = parseInt(id, 10);
    
    if (isNaN(orderId)) {
      return errorResponse('Invalid order ID', 400);
    }
    
    const orders = await query<any[]>(
      `SELECT o.*, u.name as user_name, u.email as user_email, 
              u.phone as user_phone, u.address as user_address
       FROM orders o
       JOIN users u ON o.user_id = u.id
       WHERE o.id = ?`,
      [orderId]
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
    
    const payments = await query<any[]>(
      'SELECT * FROM payments WHERE order_id = ?',
      [orderId]
    );
    
    return successResponse({
      order: orders[0],
      items: orderItems,
      payments,
    });
  } catch (error: any) {
    if (error.message === 'Authentication required' || error.message === 'Invalid or expired token') {
      return errorResponse(error.message, 401);
    }
    if (error.message === 'Admin access required') {
      return errorResponse(error.message, 403);
    }
    console.error('Get admin order error:', error);
    return errorResponse('Failed to fetch order', 500);
  }
}
