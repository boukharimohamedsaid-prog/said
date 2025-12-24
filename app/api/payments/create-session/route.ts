import { NextRequest } from 'next/server';
import { authenticate } from '@/middleware/auth';
import { query } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { OrderRow, DbResult } from '@/types/db';
import stripe from '@/lib/stripe';

export async function POST(request: NextRequest) {
  try {
    const user = authenticate(request);
    
    const body = await request.json();
    const { orderId } = body;
    
    if (!orderId) {
      return errorResponse('Order ID is required', 400);
    }
    
    const orders = await query<OrderRow[]>(
      'SELECT * FROM orders WHERE id = ? AND user_id = ?',
      [orderId, user.userId]
    );
    
    if (orders.length === 0) {
      return errorResponse('Order not found', 404);
    }
    
    const order = orders[0];
    
    if (order.status !== 'pending') {
      return errorResponse('Order cannot be paid', 400);
    }
    
    const orderItems = await query<any[]>(
      `SELECT oi.quantity, oi.unit_price, p.name
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [orderId]
    );
    
    const lineItems = orderItems.map(item => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: item.name,
        },
        unit_amount: Math.round(item.unit_price * 100),
      },
      quantity: item.quantity,
    }));
    
    lineItems.push({
      price_data: {
        currency: 'usd',
        product_data: {
          name: 'Tax',
        },
        unit_amount: Math.round(order.tax_amount * 100),
      },
      quantity: 1,
    });
    
    lineItems.push({
      price_data: {
        currency: 'usd',
        product_data: {
          name: 'Shipping',
        },
        unit_amount: Math.round(order.shipping_amount * 100),
      },
      quantity: 1,
    });
    
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_API_URL}/orders/${orderId}?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_API_URL}/orders/${orderId}?cancelled=true`,
      client_reference_id: orderId.toString(),
      metadata: {
        orderId: orderId.toString(),
        userId: user.userId.toString(),
      },
    });
    
    await query<DbResult>(
      'INSERT INTO payments (order_id, stripe_payment_id, amount, status) VALUES (?, ?, ?, ?)',
      [orderId, session.id, order.total_amount, 'pending']
    );
    
    return successResponse({
      sessionId: session.id,
      url: session.url,
    });
  } catch (error: any) {
    if (error.message === 'Authentication required' || error.message === 'Invalid or expired token') {
      return errorResponse(error.message, 401);
    }
    console.error('Create payment session error:', error);
    return errorResponse('Failed to create payment session', 500);
  }
}
