# Testing Guide

This guide provides step-by-step instructions for testing all API endpoints.

## Prerequisites

1. Ensure the database is set up and seeded with sample data
2. The API server should be running on `http://localhost:3000`
3. Set environment variables in `.env.local`

## Setup

### 1. Start the Development Server

```bash
npm run dev
```

### 2. Environment Variables

Ensure your `.env.local` file is configured:

```env
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_USER=your_username
DATABASE_PASSWORD=your_password
DATABASE_NAME=phone_accessories

JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret

STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

## Testing Workflow

### Step 1: Authentication

#### Register a New User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "phone": "+1234567890",
    "address": "123 Test St",
    "city": "Test City",
    "postal_code": "12345"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "name": "Test User",
      "email": "test@example.com",
      "role": "user"
    },
    "accessToken": "eyJhbGci...",
    "refreshToken": "eyJhbGci..."
  }
}
```

**Save the accessToken for subsequent requests!**

#### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

#### Get Current User Profile

```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Refresh Token

```bash
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN"
  }'
```

---

### Step 2: Categories

#### List All Categories

```bash
curl -X GET http://localhost:3000/api/categories
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Cases",
      "description": "Protective cases for all phone models",
      "slug": "cases",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

#### Create Category (Admin Only)

First, create an admin user or update an existing user:
```sql
UPDATE users SET role = 'admin' WHERE email = 'test@example.com';
```

Then:
```bash
curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "name": "Gaming Accessories",
    "description": "Gaming accessories for mobile",
    "slug": "gaming-accessories"
  }'
```

---

### Step 3: Products

#### List Products

```bash
# Basic list
curl -X GET "http://localhost:3000/api/products"

# With filters
curl -X GET "http://localhost:3000/api/products?limit=10&offset=0&category=cases&min_price=10&max_price=50"

# With search
curl -X GET "http://localhost:3000/api/products?search=case"
```

#### Get Product Details

```bash
curl -X GET http://localhost:3000/api/products/1
```

#### Search Products

```bash
curl -X GET "http://localhost:3000/api/products/search?q=case&limit=10"
```

#### Create Product (Admin Only)

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "category_id": 1,
    "name": "Test Phone Case",
    "description": "A test phone case",
    "price": 29.99,
    "cost": 12.00,
    "stock_quantity": 100,
    "image_url": "https://example.com/test-case.jpg",
    "sku": "TEST-CASE-001"
  }'
```

#### Update Product (Admin Only)

```bash
curl -X PUT http://localhost:3000/api/products/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "name": "Updated Phone Case",
    "price": 24.99
  }'
```

#### Update Stock (Admin Only)

```bash
curl -X PATCH http://localhost:3000/api/products/1/stock \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "stock_quantity": 200
  }'
```

---

### Step 4: Shopping Cart

#### Add Item to Cart

```bash
curl -X POST http://localhost:3000/api/cart \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "product_id": 1,
    "quantity": 2
  }'
```

#### Get Cart

```bash
curl -X GET http://localhost:3000/api/cart \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Expected Response:**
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
        "name": "Slim Clear Case",
        "price": 19.99,
        "stock_quantity": 150,
        "image_url": "https://example.com/slim-clear-case.jpg"
      }
    ],
    "total": 39.98,
    "itemCount": 1
  }
}
```

#### Update Cart Item

```bash
curl -X PUT http://localhost:3000/api/cart/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "quantity": 3
  }'
```

#### Remove Item from Cart

```bash
curl -X DELETE http://localhost:3000/api/cart/1 \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Clear Cart

```bash
curl -X POST http://localhost:3000/api/cart/clear \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### Step 5: Orders

#### Create Order

First, add items to your cart, then:

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "shipping_address": "123 Test St, Test City, TC 12345",
    "payment_method": "stripe",
    "notes": "Please deliver during business hours"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "user_id": 1,
    "order_number": "ORD-1234567890-123",
    "total_amount": 49.98,
    "tax_amount": 3.99,
    "shipping_amount": 10.00,
    "status": "pending",
    "payment_method": "stripe",
    "shipping_address": "123 Test St, Test City, TC 12345",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Get User Orders

```bash
curl -X GET "http://localhost:3000/api/orders?limit=10&offset=0" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Get Order Details

```bash
curl -X GET http://localhost:3000/api/orders/1 \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Update Order Status (Admin Only)

```bash
curl -X PUT http://localhost:3000/api/orders/1/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "status": "processing"
  }'
```

**Valid statuses:** `pending`, `processing`, `shipped`, `delivered`, `cancelled`

#### Get All Orders (Admin Only)

```bash
# All orders
curl -X GET "http://localhost:3000/api/admin/orders?limit=50&offset=0" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Filter by status
curl -X GET "http://localhost:3000/api/admin/orders?status=pending" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

### Step 6: Payments

#### Create Stripe Checkout Session

```bash
curl -X POST http://localhost:3000/api/payments/create-session \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "orderId": 1
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "sessionId": "cs_test_...",
    "url": "https://checkout.stripe.com/..."
  }
}
```

**Note:** Open the `url` in a browser to complete the payment. Use Stripe test card: `4242 4242 4242 4242`

#### Get Payment Session Status

```bash
curl -X GET http://localhost:3000/api/payments/session/SESSION_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Get Order Payment Status

```bash
curl -X GET http://localhost:3000/api/payments/order/1 \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## Testing with Postman

You can import these curl commands into Postman:

1. Create a new collection called "Phone Accessories API"
2. Set up environment variables:
   - `baseUrl`: `http://localhost:3000/api`
   - `accessToken`: (will be set after login)
   - `refreshToken`: (will be set after login)

3. Add a Pre-request Script to automatically include the token:
```javascript
pm.request.headers.add({
  key: 'Authorization',
  value: 'Bearer ' + pm.environment.get('accessToken')
});
```

4. Add a Test Script to save tokens after login:
```javascript
if (pm.response.code === 200) {
  const response = pm.response.json();
  if (response.data && response.data.accessToken) {
    pm.environment.set('accessToken', response.data.accessToken);
    pm.environment.set('refreshToken', response.data.refreshToken);
  }
}
```

---

## Common Test Scenarios

### Scenario 1: Complete Purchase Flow

1. Register a new user
2. Browse products (GET /api/products)
3. View product details (GET /api/products/:id)
4. Add items to cart (POST /api/cart)
5. View cart (GET /api/cart)
6. Update cart quantities (PUT /api/cart/:productId)
7. Create order (POST /api/orders)
8. Create payment session (POST /api/payments/create-session)
9. View order details (GET /api/orders/:id)

### Scenario 2: Admin Product Management

1. Login as admin
2. Create category (POST /api/categories)
3. Create product (POST /api/products)
4. Update product (PUT /api/products/:id)
5. Update stock (PATCH /api/products/:id/stock)
6. View all orders (GET /api/admin/orders)
7. Update order status (PUT /api/orders/:id/status)

---

## Error Testing

Test these error scenarios:

### Authentication Errors

```bash
# Missing token
curl -X GET http://localhost:3000/api/cart

# Invalid token
curl -X GET http://localhost:3000/api/cart \
  -H "Authorization: Bearer invalid_token"

# Expired token (wait 15 minutes or use old token)
```

### Validation Errors

```bash
# Invalid email
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"invalid","password":"pass"}'

# Short password
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"short"}'
```

### Stock Errors

```bash
# Try to add more items than in stock
curl -X POST http://localhost:3000/api/cart \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"product_id":1,"quantity":10000}'
```

---

## Database Verification

After testing, verify the data in the database:

```sql
-- Check users
SELECT id, name, email, role FROM users;

-- Check products
SELECT id, name, price, stock_quantity FROM products;

-- Check cart items
SELECT c.*, p.name FROM cart c JOIN products p ON c.product_id = p.id;

-- Check orders
SELECT o.*, u.name FROM orders o JOIN users u ON o.user_id = u.id;

-- Check order items
SELECT oi.*, p.name FROM order_items oi JOIN products p ON oi.product_id = p.id;

-- Check payments
SELECT * FROM payments;
```

---

## Performance Testing

Use Apache Bench or similar tools:

```bash
# Test product listing performance
ab -n 1000 -c 10 http://localhost:3000/api/products

# Test with authentication (create a file with token header)
ab -n 1000 -c 10 -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/cart
```

---

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Check `.env.local` configuration
   - Ensure MySQL is running
   - Verify database credentials

2. **Token Expired**
   - Use the refresh token endpoint to get a new access token
   - Or login again

3. **Stripe Errors**
   - Ensure STRIPE_SECRET_KEY is set correctly
   - Use test mode keys for development
   - Check Stripe dashboard for webhook events

4. **Port Already in Use**
   ```bash
   # Kill process on port 3000
   lsof -ti:3000 | xargs kill -9
   ```

---

## Automated Testing

Consider implementing automated tests using:
- Jest for unit tests
- Supertest for API integration tests
- Playwright or Cypress for E2E tests

Example test structure:
```javascript
describe('Auth API', () => {
  it('should register a new user', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      });
    
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.email).toBe('test@example.com');
  });
});
```
