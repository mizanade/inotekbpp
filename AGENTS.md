<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Commands untuk menjalankan project:

```bash
# 1. Jalankan PostgreSQL
docker compose up -d

# 2. Install dependencies (sudah dilakukan)
yarn install

# 3. Generate Prisma Client (sudah dilakukan)
yarn prisma generate

# 4. Migrate database
yarn prisma migrate dev --name init

# 5. Jalankan dev server
yarn dev
```

## Struktur file penting:
- `docker-compose.yml` - PostgreSQL container
- `prisma/schema.prisma` - Database schema
- `src/lib/prisma.ts` - Prisma client singleton
- `src/lib/ion.ts` - ION payload helpers
- `src/app/api/` - All API routes
- `src/app/dashboard/` - Dashboard page
- `src/app/merchants/` - Merchants management
- `src/app/products/` - Products management
- `src/app/orders/` - Orders view

## API Endpoints:
- `GET/POST /api/merchants`
- `GET/POST /api/products`
- `PATCH /api/products/[id]`
- `POST /api/products/[id]/publish`
- `GET /api/orders`
- `POST /api/ion/select`
- `POST /api/ion/init`
- `POST /api/ion/confirm`
- `POST /api/ion/status`
