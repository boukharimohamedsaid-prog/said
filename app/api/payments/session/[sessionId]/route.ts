import { NextRequest } from 'next/server';
import { authenticate } from '@/middleware/auth';
import { successResponse, errorResponse } from '@/lib/response';
import stripe from '@/lib/stripe';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const user = authenticate(request);
    
    const { sessionId } = await params;
    
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    
    if (session.metadata?.userId !== user.userId.toString()) {
      return errorResponse('Unauthorized', 403);
    }
    
    return successResponse({
      status: session.status,
      paymentStatus: session.payment_status,
      orderId: session.metadata?.orderId,
    });
  } catch (error: any) {
    if (error.message === 'Authentication required' || error.message === 'Invalid or expired token') {
      return errorResponse(error.message, 401);
    }
    console.error('Get session error:', error);
    return errorResponse('Failed to retrieve session', 500);
  }
}
