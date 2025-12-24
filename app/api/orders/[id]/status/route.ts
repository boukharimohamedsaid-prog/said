import { NextRequest } from 'next/server';
import { updateOrderStatusSchema } from '@/lib/validators';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/adminCheck';
import { query } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { OrderRow, DbResult } from '@/types/db';

export async function PUT(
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
    
    const body = await request.json();
    const validatedData = updateOrderStatusSchema.parse(body);
    
    const orders = await query<OrderRow[]>(
      'SELECT id FROM orders WHERE id = ?',
      [orderId]
    );
    
    if (orders.length === 0) {
      return errorResponse('Order not found', 404);
    }
    
    await query<DbResult>(
      'UPDATE orders SET status = ? WHERE id = ?',
      [validatedData.status, orderId]
    );
    
    const updatedOrders = await query<OrderRow[]>(
      'SELECT * FROM orders WHERE id = ?',
      [orderId]
    );
    
    return successResponse(updatedOrders[0]);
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
    console.error('Update order status error:', error);
    return errorResponse('Failed to update order status', 500);
  }
}
