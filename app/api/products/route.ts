import { NextRequest } from 'next/server';
import { productSchema, productFilterSchema } from '@/lib/validators';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/adminCheck';
import { query } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/response';
import { ProductRow, DbResult, ProductWithCategory, CountResult } from '@/types/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params = Object.fromEntries(searchParams);
    
    const filters = productFilterSchema.parse(params);
    
    let sql = `
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    const queryParams: unknown[] = [];
    
    if (filters.category) {
      sql += ' AND c.slug = ?';
      queryParams.push(filters.category);
    }
    
    if (filters.min_price !== undefined) {
      sql += ' AND p.price >= ?';
      queryParams.push(filters.min_price);
    }
    
    if (filters.max_price !== undefined) {
      sql += ' AND p.price <= ?';
      queryParams.push(filters.max_price);
    }
    
    if (filters.search) {
      sql += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      const searchTerm = `%${filters.search}%`;
      queryParams.push(searchTerm, searchTerm);
    }
    
    sql += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    queryParams.push(filters.limit, filters.offset);
    
    const products = await query<ProductWithCategory[]>(sql, queryParams);
    
    const countSql = `
      SELECT COUNT(*) as total
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
      ${filters.category ? ' AND c.slug = ?' : ''}
      ${filters.min_price !== undefined ? ' AND p.price >= ?' : ''}
      ${filters.max_price !== undefined ? ' AND p.price <= ?' : ''}
      ${filters.search ? ' AND (p.name LIKE ? OR p.description LIKE ?)' : ''}
    `;
    const countParams = queryParams.slice(0, -2);
    const countResult = await query<CountResult[]>(countSql, countParams);
    const total = countResult[0]?.total || 0;
    
    return successResponse({
      products,
      pagination: {
        total,
        limit: filters.limit,
        offset: filters.offset,
        hasMore: filters.offset + products.length < total,
      },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '';
    console.error('Get products error:', error);
    return errorResponse('Failed to fetch products', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = authenticate(request);
    requireAdmin(user);
    
    const body = await request.json();
    const validatedData = productSchema.parse(body);
    
    const existingProducts = await query<ProductRow[]>(
      'SELECT id FROM products WHERE sku = ?',
      [validatedData.sku]
    );
    
    if (existingProducts.length > 0) {
      return errorResponse('Product with this SKU already exists', 409);
    }
    
    const result = await query<DbResult>(
      `INSERT INTO products (category_id, name, description, price, cost, stock_quantity, image_url, sku)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        validatedData.category_id,
        validatedData.name,
        validatedData.description || null,
        validatedData.price,
        validatedData.cost || null,
        validatedData.stock_quantity,
        validatedData.image_url || null,
        validatedData.sku,
      ]
    );
    
    const products = await query<ProductRow[]>(
      'SELECT * FROM products WHERE id = ?',
      [result.insertId]
    );
    
    return successResponse(products[0], 201);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '';
    if (error instanceof Error) {
      if (error.name === 'ZodError') {
        return errorResponse((error as { errors: Array<{ message?: string }> }).errors[0]?.message || 'Validation error', 400);
      }
      if (error.message === 'Authentication required' || error.message === 'Invalid or expired token') {
        return errorResponse(error.message, 401);
      }
      if (error.message === 'Admin access required') {
        return errorResponse(error.message, 403);
      }
    }
    console.error('Create product error:', error);
    return errorResponse('Failed to create product', 500);
  }
}
