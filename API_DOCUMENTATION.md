# Phone Accessories E-Commerce API Documentation

Base URL: `http://localhost:3000/api`

## Authentication

All authenticated endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_access_token>
```

Admin-only endpoints require an access token with admin role.

---

## Auth Endpoints

### Register User
**POST** `/api/auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890",
  "address": "123 Main St",
  "city": "New York",
  "postal_code": "10001"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    },
    "accessToken": "eyJhbGci...",
    "refreshToken": "eyJhbGci..."
  }
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"password123"}'
```

---

### Login
**POST** `/api/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    },
    "accessToken": "eyJhbGci...",
    "refreshToken": "eyJhbGci..."
  }
}
```

---

### Get Current User
**GET** `/api/auth/me`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "address": "123 Main St",
    "city": "New York",
    "postal_code": "10001",
    "role": "user",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### Refresh Token
**POST** `/api/auth/refresh`

**Request Body:**
```json
{
  "refreshToken": "eyJhbGci..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGci...",
    "refreshToken": "eyJhbGci..."
  }
}
```

---

### Logout
**POST** `/api/auth/logout`

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## Product Endpoints

### List Products
**GET** `/api/products`

**Query Parameters:**
- `limit` (optional): Number of products per page (default: 20)
- `offset` (optional): Number of products to skip (default: 0)
- `category` (optional): Filter by category slug
- `min_price` (optional): Minimum price filter
- `max_price` (optional): Maximum price filter
- `search` (optional): Search in name and description

**Example:**
```bash
curl "http://localhost:3000/api/products?limit=10&offset=0&category=cases&min_price=10&max_price=50"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": 1,
        "category_id": 1,
        "name": "iPhone Case",
        "description": "Protective case",
        "price": 29.99,
        "stock_quantity": 100,
        "image_url": "https://example.com/image.jpg",
        "sku": "CASE-001",
        "category_name": "Cases",
        "category_slug": "cases",
        "created_at": "2024-01-01T00:00:00.000Z",
        "updated_at": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "total": 50,
      "limit": 10,
      "offset": 0,
      "hasMore": true
    }
  }
}
```

---

### Get Product Details
**GET** `/api/products/[id]`

**Response:**
```json
{
  "success": true,
  "data": {
    "product": {
      "id": 1,
      "category_id": 1,
      "name": "iPhone Case",
      "description": "Protective case",
      "price": 29.99,
      "stock_quantity": 100,
      "image_url": "https://example.com/image.jpg",
      "sku": "CASE-001"
    },
    "relatedProducts": []
  }
}
```

---

### Search Products
**GET** `/api/products/search?q=<query>`

**Query Parameters:**
- `q` (required): Search query
- `limit` (optional): Results per page
- `offset` (optional): Results to skip

**Example:**
```bash
curl "http://localhost:3000/api/products/search?q=case&limit=10"
```

---

### Create Product (Admin)
**POST** `/api/products`

**Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "category_id": 1,
  "name": "iPhone Case",
  "description": "Protective case",
  "price": 29.99,
  "cost": 15.00,
  "stock_quantity": 100,
  "image_url": "https://example.com/image.jpg",
  "sku": "CASE-001"
}
```

---

### Update Product (Admin)
**PUT** `/api/products/[id]`

**Headers:** `Authorization: Bearer <admin_token>`

**Request Body:** (All fields optional)
```json
{
  "name": "Updated iPhone Case",
  "price": 24.99,
  "stock_quantity": 150
}
```

---

### Update Product Stock (Admin)
**PATCH** `/api/products/[id]/stock`

**Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "stock_quantity": 200
}
```

---

### Delete Product (Admin)
**DELETE** `/api/products/[id]`

**Headers:** `Authorization: Bearer <admin_token>`

---

## Category Endpoints

### List Categories
**GET** `/api/categories`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Cases",
      "description": "Phone cases",
      "slug": "cases",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

---

### Create Category (Admin)
**POST** `/api/categories`

**Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "name": "Cases",
  "description": "Phone cases",
  "slug": "cases"
}
```

---

### Update Category (Admin)
**PUT** `/api/categories/[id]`

**Headers:** `Authorization: Bearer <admin_token>`

**Request Body:** (All fields optional)
```json
{
  "name": "Updated Cases",
  "description": "All phone cases"
}
```

---

### Delete Category (Admin)
**DELETE** `/api/categories/[id]`

**Headers:** `Authorization: Bearer <admin_token>`

---

## Cart Endpoints

### Get Cart
**GET** `/api/cart`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "user_id": 1,
        "product_id": 1,
        "quantity": 2,
        "name": "iPhone Case",
        "price": 29.99,
        "stock_quantity": 100,
        "image_url": "https://example.com/image.jpg"
      }
    ],
    "total": 59.98,
    "itemCount": 1
  }
}
```

---

### Add to Cart
**POST** `/api/cart`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "product_id": 1,
  "quantity": 2
}
```

---

### Update Cart Item
**PUT** `/api/cart/[productId]`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "quantity": 3
}
```

---

### Remove from Cart
**DELETE** `/api/cart/[productId]`

**Headers:** `Authorization: Bearer <token>`

---

### Clear Cart
**POST** `/api/cart/clear`

**Headers:** `Authorization: Bearer <token>`

---

## Order Endpoints

### Create Order
**POST** `/api/orders`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "shipping_address": "123 Main St, New York, NY 10001",
  "payment_method": "stripe",
  "notes": "Please deliver before 5 PM"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "user_id": 1,
    "order_number": "ORD-1234567890-123",
    "total_amount": 69.98,
    "tax_amount": 5.50,
    "shipping_amount": 10.00,
    "status": "pending",
    "payment_method": "stripe",
    "shipping_address": "123 Main St, New York, NY 10001",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### Get User Orders
**GET** `/api/orders`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `limit` (optional): Orders per page
- `offset` (optional): Orders to skip

---

### Get Order Details
**GET** `/api/orders/[id]`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "order": {
      "id": 1,
      "order_number": "ORD-1234567890-123",
      "total_amount": 69.98,
      "status": "pending"
    },
    "items": [
      {
        "id": 1,
        "order_id": 1,
        "product_id": 1,
        "quantity": 2,
        "unit_price": 29.99,
        "name": "iPhone Case"
      }
    ]
  }
}
```

---

### Update Order Status (Admin)
**PUT** `/api/orders/[id]/status`

**Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "status": "shipped"
}
```

**Valid statuses:** `pending`, `processing`, `shipped`, `delivered`, `cancelled`

---

### Get All Orders (Admin)
**GET** `/api/admin/orders`

**Headers:** `Authorization: Bearer <admin_token>`

**Query Parameters:**
- `limit` (optional): Orders per page
- `offset` (optional): Orders to skip
- `status` (optional): Filter by status

---

### Get Order Details (Admin)
**GET** `/api/admin/orders/[id]`

**Headers:** `Authorization: Bearer <admin_token>`

---

## Payment Endpoints

### Create Stripe Checkout Session
**POST** `/api/payments/create-session`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "orderId": 1
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "sessionId": "cs_test_...",
    "url": "https://checkout.stripe.com/..."
  }
}
```

---

### Get Payment Session Status
**GET** `/api/payments/session/[sessionId]`

**Headers:** `Authorization: Bearer <token>`

---

### Get Order Payment Status
**GET** `/api/payments/order/[orderId]`

**Headers:** `Authorization: Bearer <token>`

---

### Stripe Webhook
**POST** `/api/payments/webhook`

**Note:** This endpoint is called by Stripe. Configure webhook URL in Stripe dashboard.

---

## Error Responses

All errors follow this format:
```json
{
  "success": false,
  "error": "Error message here"
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `500` - Internal Server Error

---

## Rate Limiting

Rate limiting should be configured at the infrastructure level (e.g., 100 requests per minute per IP).

---

## Notes

1. All timestamps are in ISO 8601 format
2. Prices are in USD with 2 decimal places
3. JWT access tokens expire after 15 minutes
4. JWT refresh tokens expire after 7 days
5. Stock quantities are automatically decremented when orders are created
6. Cart items are automatically cleared after order creation
