import { NextRequest } from 'next/server';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/adminCheck';
import { query } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { OrderRow } from '@/types/db';

export async function GET(request: NextRequest) {
  try {
    const user = authenticate(request);
    requireAdmin(user);
    
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);
    const status = searchParams.get('status');
    
    let sql = `
      SELECT o.*, u.name as user_name, u.email as user_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE 1=1
    `;
    const queryParams: any[] = [];
    
    if (status) {
      sql += ' AND o.status = ?';
      queryParams.push(status);
    }
    
    sql += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
    queryParams.push(limit, offset);
    
    const orders = await query<any[]>(sql, queryParams);
    
    const countSql = `
      SELECT COUNT(*) as total
      FROM orders o
      WHERE 1=1
      ${status ? ' AND o.status = ?' : ''}
    `;
    const countParams = status ? [status] : [];
    const countResult = await query<any[]>(countSql, countParams);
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
    if (error.message === 'Admin access required') {
      return errorResponse(error.message, 403);
    }
    console.error('Get admin orders error:', error);
    return errorResponse('Failed to fetch orders', 500);
  }
}
