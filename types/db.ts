import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { User, Category, Product, CartItem, Order, OrderItem, Payment } from './index';

export interface UserRow extends RowDataPacket, User {}
export interface CategoryRow extends RowDataPacket, Category {}
export interface ProductRow extends RowDataPacket, Product {}
export interface CartItemRow extends RowDataPacket, CartItem {}
export interface OrderRow extends RowDataPacket, Order {}
export interface OrderItemRow extends RowDataPacket, OrderItem {}
export interface PaymentRow extends RowDataPacket, Payment {}

export type DbResult = ResultSetHeader;

export interface ProductWithCategory extends ProductRow {
  category_name?: string;
  category_slug?: string;
}

export interface CartItemWithProduct extends CartItemRow {
  name?: string;
  price?: number;
  stock_quantity?: number;
  image_url?: string;
  sku?: string;
}

export interface OrderItemWithProduct extends OrderItemRow {
  name?: string;
  image_url?: string;
  sku?: string;
}

export interface OrderWithUser extends OrderRow {
  user_name?: string;
  user_email?: string;
  user_phone?: string;
  user_address?: string;
}

export interface CountResult extends RowDataPacket {
  total: number;
}
