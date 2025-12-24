import { NextRequest } from 'next/server';
import { authenticate } from '@/middleware/auth';
import { query } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { PaymentRow, OrderRow } from '@/types/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const user = authenticate(request);
    
    const { orderId } = await params;
    const orderIdNum = parseInt(orderId, 10);
    
    if (isNaN(orderIdNum)) {
      return errorResponse('Invalid order ID', 400);
    }
    
    const orders = await query<OrderRow[]>(
      'SELECT id FROM orders WHERE id = ? AND user_id = ?',
      [orderIdNum, user.userId]
    );
    
    if (orders.length === 0) {
      return errorResponse('Order not found', 404);
    }
    
    const payments = await query<PaymentRow[]>(
      'SELECT * FROM payments WHERE order_id = ? ORDER BY created_at DESC',
      [orderIdNum]
    );
    
    return successResponse(payments);
  } catch (error: any) {
    if (error.message === 'Authentication required' || error.message === 'Invalid or expired token') {
      return errorResponse(error.message, 401);
    }
    console.error('Get payment status error:', error);
    return errorResponse('Failed to fetch payment status', 500);
  }
}
