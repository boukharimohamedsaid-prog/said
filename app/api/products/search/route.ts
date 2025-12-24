import { NextRequest } from 'next/server';
import { query } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { ProductRow } from '@/types/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const searchQuery = searchParams.get('q') || '';
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);
    
    if (!searchQuery.trim()) {
      return successResponse({
        products: [],
        pagination: { total: 0, limit, offset, hasMore: false },
      });
    }
    
    const searchTerm = `%${searchQuery}%`;
    
    const products = await query<ProductRow[]>(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.name LIKE ? OR p.description LIKE ? OR p.sku LIKE ?
       ORDER BY p.name
       LIMIT ? OFFSET ?`,
      [searchTerm, searchTerm, searchTerm, limit, offset]
    );
    
    const countResult = await query<any[]>(
      `SELECT COUNT(*) as total
       FROM products p
       WHERE p.name LIKE ? OR p.description LIKE ? OR p.sku LIKE ?`,
      [searchTerm, searchTerm, searchTerm]
    );
    const total = countResult[0]?.total || 0;
    
    return successResponse({
      products,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + products.length < total,
      },
    });
  } catch (error: any) {
    console.error('Search products error:', error);
    return errorResponse('Failed to search products', 500);
  }
}
