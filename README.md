# Phone Accessories E-Commerce Backend

A complete backend API for a phone accessories e-commerce platform built with Next.js 14, TypeScript, MySQL, and Stripe.

## Features

- **Authentication & Authorization**
  - JWT-based authentication
  - User registration and login
  - Role-based access control (user/admin)
  - Token refresh mechanism

- **Product Management**
  - CRUD operations for products
  - Category-based filtering
  - Price range filtering
  - Full-text search
  - Stock management
  - Related products

- **Shopping Cart**
  - Add/update/remove items
  - Stock validation
  - Cart persistence per user

- **Order Management**
  - Create orders from cart
  - Order history
  - Order status tracking
  - Admin order management

- **Payment Integration**
  - Stripe checkout integration
  - Payment status tracking
  - Webhook handling

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Database:** MySQL (with mysql2)
- **Authentication:** JWT (jsonwebtoken, bcryptjs)
- **Validation:** Zod
- **Payment:** Stripe
- **ORM:** Raw SQL with connection pooling

## Prerequisites

- Node.js 18+ 
- MySQL 8+
- Stripe account (for payments)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd phone-accessories-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Copy `.env.example` to `.env.local` and fill in your values:
   ```bash
   cp .env.example .env.local
   ```

   Required environment variables:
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
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

4. **Set up the database**
   
   Create the database:
   ```bash
   mysql -u root -p -e "CREATE DATABASE phone_accessories;"
   ```

   Run migrations:
   ```bash
   cd migrations
   cat *.sql | mysql -u your_username -p phone_accessories
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

   The API will be available at `http://localhost:3000/api`

## Project Structure

```
.
├── app/
│   └── api/               # API routes
│       ├── auth/          # Authentication endpoints
│       ├── products/      # Product endpoints
│       ├── categories/    # Category endpoints
│       ├── cart/          # Shopping cart endpoints
│       ├── orders/        # Order endpoints
│       ├── admin/         # Admin-only endpoints
│       └── payments/      # Payment endpoints
├── lib/
│   ├── db.ts             # Database connection
│   ├── auth.ts           # Authentication utilities
│   ├── stripe.ts         # Stripe integration
│   ├── validators.ts     # Zod schemas
│   └── response.ts       # Response helpers
├── middleware/
│   ├── auth.ts           # JWT verification
│   └── adminCheck.ts     # Admin authorization
├── types/
│   ├── index.ts          # TypeScript interfaces
│   └── db.ts             # Database types
├── migrations/           # SQL migration files
└── API_DOCUMENTATION.md  # Complete API documentation
```

## Database Schema

### Tables

- **users** - User accounts with authentication
- **categories** - Product categories
- **products** - Product catalog
- **cart** - Shopping cart items
- **orders** - Customer orders
- **order_items** - Order line items
- **payments** - Payment records

See `migrations/` directory for complete schema definitions.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh access token

### Products
- `GET /api/products` - List products (with filters)
- `GET /api/products/[id]` - Get product details
- `GET /api/products/search` - Search products
- `POST /api/products` - Create product (admin)
- `PUT /api/products/[id]` - Update product (admin)
- `DELETE /api/products/[id]` - Delete product (admin)
- `PATCH /api/products/[id]/stock` - Update stock (admin)

### Categories
- `GET /api/categories` - List all categories
- `POST /api/categories` - Create category (admin)
- `PUT /api/categories/[id]` - Update category (admin)
- `DELETE /api/categories/[id]` - Delete category (admin)

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/[productId]` - Update cart item
- `DELETE /api/cart/[productId]` - Remove from cart
- `POST /api/cart/clear` - Clear entire cart

### Orders
- `POST /api/orders` - Create order from cart
- `GET /api/orders` - Get user's orders
- `GET /api/orders/[id]` - Get order details
- `PUT /api/orders/[id]/status` - Update status (admin)
- `GET /api/admin/orders` - Get all orders (admin)
- `GET /api/admin/orders/[id]` - Get order details (admin)

### Payments
- `POST /api/payments/create-session` - Create Stripe session
- `GET /api/payments/session/[sessionId]` - Get session status
- `POST /api/payments/webhook` - Stripe webhook handler
- `GET /api/payments/order/[orderId]` - Get payment status

See `API_DOCUMENTATION.md` for detailed API documentation with examples.

## Authentication

The API uses JWT-based authentication. After logging in or registering, you'll receive:
- `accessToken` - Short-lived token (15 minutes) for API requests
- `refreshToken` - Long-lived token (7 days) for getting new access tokens

Include the access token in the Authorization header:
```
Authorization: Bearer <your_access_token>
```

## Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- SQL injection prevention (parameterized queries)
- Input validation with Zod
- Role-based access control
- CORS configuration
- Secure password requirements (min 8 characters)

## Admin Access

To create an admin user, manually update the database:
```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';
```

## Stripe Integration

1. Create a Stripe account at https://stripe.com
2. Get your API keys from the Stripe dashboard
3. Set up webhook endpoint: `https://your-domain.com/api/payments/webhook`
4. Configure webhook events: `checkout.session.completed`, `checkout.session.expired`
5. Add webhook secret to environment variables

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

## Testing

Example cURL commands for testing:

**Register a user:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"password123"}'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

**Get products:**
```bash
curl http://localhost:3000/api/products
```

**Add to cart (authenticated):**
```bash
curl -X POST http://localhost:3000/api/cart \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"product_id":1,"quantity":2}'
```

## Production Deployment

1. Set all environment variables in production
2. Use a production MySQL database
3. Enable SSL/TLS for database connections
4. Set `NODE_ENV=production`
5. Configure rate limiting at infrastructure level
6. Set up proper CORS policies
7. Enable database connection pooling
8. Configure Stripe webhook endpoint
9. Use strong JWT secrets

## Error Handling

All API responses follow a consistent format:

**Success:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "error": "Error message"
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.
