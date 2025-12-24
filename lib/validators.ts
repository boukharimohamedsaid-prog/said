import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  postal_code: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const productSchema = z.object({
  category_id: z.number().int().positive(),
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  price: z.number().positive(),
  cost: z.number().positive().optional(),
  stock_quantity: z.number().int().min(0),
  image_url: z.string().url().optional().or(z.literal('')),
  sku: z.string().min(1).max(100),
});

export const updateProductSchema = productSchema.partial();

export const categorySchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
});

export const updateCategorySchema = categorySchema.partial();

export const cartItemSchema = z.object({
  product_id: z.number().int().positive(),
  quantity: z.number().int().positive().min(1),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().positive().min(1),
});

export const createOrderSchema = z.object({
  shipping_address: z.string().min(1),
  notes: z.string().optional(),
  payment_method: z.enum(['card', 'stripe', 'cash']),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
});

export const paginationSchema = z.object({
  limit: z.string().optional().transform(val => val ? parseInt(val, 10) : 20),
  offset: z.string().optional().transform(val => val ? parseInt(val, 10) : 0),
});

export const productFilterSchema = paginationSchema.extend({
  category: z.string().optional(),
  min_price: z.string().optional().transform(val => val ? parseFloat(val) : undefined),
  max_price: z.string().optional().transform(val => val ? parseFloat(val) : undefined),
  search: z.string().optional(),
});

export const stockUpdateSchema = z.object({
  stock_quantity: z.number().int().min(0),
});
