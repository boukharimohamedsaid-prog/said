import { NextRequest } from 'next/server';
import { query } from '@/lib/db';
import { errorResponse, successResponse } from '@/lib/response';
import { DbResult } from '@/types/db';
import stripe from '@/lib/stripe';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');
  
  if (!signature) {
    return errorResponse('Missing stripe signature', 400);
  }
  
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  
  if (!webhookSecret) {
    console.error('STRIPE_WEBHOOK_SECRET is not set');
    return errorResponse('Webhook configuration error', 500);
  }
  
  try {
    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as any;
        const orderId = session.metadata?.orderId;
        
        if (orderId) {
          await query<DbResult>(
            'UPDATE payments SET status = ? WHERE order_id = ? AND stripe_payment_id = ?',
            ['completed', orderId, session.id]
          );
          
          await query<DbResult>(
            'UPDATE orders SET status = ? WHERE id = ?',
            ['processing', orderId]
          );
        }
        break;
      }
      
      case 'checkout.session.expired': {
        const session = event.data.object as any;
        const orderId = session.metadata?.orderId;
        
        if (orderId) {
          await query<DbResult>(
            'UPDATE payments SET status = ? WHERE order_id = ? AND stripe_payment_id = ?',
            ['failed', orderId, session.id]
          );
        }
        break;
      }
      
      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as any;
        console.error('Payment failed:', paymentIntent);
        break;
      }
      
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
    
    return successResponse({ received: true });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return errorResponse(`Webhook Error: ${error.message}`, 400);
  }
}
