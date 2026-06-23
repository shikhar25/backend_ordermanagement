# backend_order_management

This project scaffolds a Next.js + TypeScript backend with MySQL (TypeORM) and Redis support.

Quick start

1. Copy environment example:

	- Copy `.env.local.example` to `.env.local` and fill in your MySQL and Redis credentials.

2. Install dependencies:

```bash
npm install
```

3. Run development server:

```bash
npm run dev
```

API test routes

- `GET /api/db-test` — tests MySQL/TypeORM connection.
- `GET /api/redis-test` — tests Redis connection.

With NestJS rewrite the API endpoints are:

- `POST /api/auth/register` — register a user
- `POST /api/auth/login` — login, returns JWT
- `POST /api/products` — create product (auth)
- `GET /api/products` — list products (auth)
- `GET /api/products/:id` — get product (auth)
- `PUT /api/products/:id` — update product (auth)
- `DELETE /api/products/:id` — delete product (auth)
- `POST /api/orders` — place order (auth)
- `GET /api/orders` — list user's orders (auth)
- `GET /api/orders/:id` — get order detail (auth)
- `PATCH /api/orders/:id/cancel` — cancel order (auth)

Swagger UI is available at `/docs` when the server runs.

Files added

- `src/lib/data-source.ts` — TypeORM DataSource and `ensureDataSourceInitialized()` helper.
- `src/entities/User.ts` — example entity.
- `src/lib/redis.ts` — Redis client using `ioredis`.
- `pages/api/db-test.ts` — DB test route.
- `pages/api/redis-test.ts` — Redis test route.
- `.env.local.example` — environment variables example.

Next steps

- Populate entities and repositories as needed.
- Consider using a connection pool / production settings for TypeORM.
