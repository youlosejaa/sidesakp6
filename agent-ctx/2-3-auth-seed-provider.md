# Task 2-3: Auth Configuration, Seed Script, and Session Provider

## Summary
Created NextAuth.js v4 configuration, comprehensive seed script, and session provider component for the Indonesian Village Administrative System (SIDESA).

## Work Completed

### 1. NextAuth Configuration (`/home/z/my-project/src/lib/auth.ts`)
- Configured Credentials provider with email + password authentication
- Role-based authentication supporting "admin" and "citizen" roles
- Custom authorize function with Indonesian error messages
- JWT strategy with 24-hour session expiration
- Custom callbacks to include user id and role in session/jwt tokens
- Sign-in page set to `/login`

### 2. NextAuth API Route (`/home/z/my-project/src/app/api/auth/[...nextauth]/route.ts`)
- Standard NextAuth route handler exporting GET and POST

### 3. Type Declarations (`/home/z/my-project/src/types/next-auth.d.ts`)
- Extended NextAuth types to include `id` and `role` in session user and JWT

### 4. Seed Script (`/home/z/my-project/prisma/seed.ts`)
Comprehensive seed data including:
- **4 Users**: 1 admin + 3 citizens with bcryptjs password hashing
- **8 Service Types**: SKU, SKD, SKTM, SKCK, SKP, SKL, SKKM, SPK - each with Indonesian descriptions, requirements JSON, and document templates
- **1 Village Profile**: Kelurahan Sukamaju with complete profile data
- **5 Announcements**: Mix of info, news, and announcement categories
- **8 Service Requests**: Demonstrating all workflow statuses (submitted, verified, in_process, completed, rejected, collected) with status logs

### 5. Package.json Update
- Added `"db:seed": "bun prisma/seed.ts"` script

### 6. Session Provider (`/home/z/my-project/src/components/providers/session-provider.tsx`)
- Client component wrapping NextAuth SessionProvider
- Accepts optional session prop for SSR support

## Verification
- `bun run db:push` - Database in sync
- `bun run db:seed` - All seed data created successfully
- `bun run lint` - No lint errors
- NextAuth CSRF endpoint returns 200
- NextAuth providers endpoint returns credentials provider correctly

## Files Created/Modified
- `/home/z/my-project/src/lib/auth.ts` (NEW)
- `/home/z/my-project/src/app/api/auth/[...nextauth]/route.ts` (NEW)
- `/home/z/my-project/src/types/next-auth.d.ts` (NEW)
- `/home/z/my-project/prisma/seed.ts` (NEW)
- `/home/z/my-project/src/components/providers/session-provider.tsx` (NEW)
- `/home/z/my-project/package.json` (MODIFIED - added db:seed script)

## Dependencies Installed
- bcryptjs@3.0.3
- @types/bcryptjs@3.0.0
