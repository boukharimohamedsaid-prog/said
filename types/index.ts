export interface User {
  id: number;
  name: string;
  email: string;
  password_hash?: string;
  phone?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  role?: 'user' | 'admin';
  created_at: Date;
  updated_at: Date;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  slug: string;
  created_at: Date;
  updated_at: Date;
}

export interface Product {
  id: number;
  category_id: number;
  name: string;
  description?: string;
  price: number;
  cost?: number;
  stock_quantity: number;
  image_url?: string;
  sku: string;
  created_at: Date;
  updated_at: Date;
  category?: Category;
}

export interface CartItem {
  id: number;
  user_id: number;
  product_id: number;
  quantity: number;
  created_at: Date;
  updated_at: Date;
  product?: Product;
}

export interface Order {
  id: number;
  user_id: number;
  order_number: string;
  total_amount: number;
  tax_amount: number;
  shipping_amount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  payment_method: string;
  shipping_address?: string;
  notes?: string;
  created_at: Date;
  updated_at: Date;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  created_at: Date;
  product?: Product;
}

export interface Payment {
  id: number;
  order_id: number;
  stripe_payment_id?: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  created_at: Date;
  updated_at: Date;
}

export interface JWTPayload {
  userId: number;
  email: string;
  role: 'user' | 'admin';
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginationParams {
  limit?: number;
  offset?: number;
}

export interface ProductFilters extends PaginationParams {
  category?: string;
  min_price?: number;
  max_price?: number;
  search?: string;
}
