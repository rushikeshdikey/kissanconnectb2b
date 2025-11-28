# Vercel Deployment Guide - Kissan B2B Connect

## Prerequisites
- GitHub repository pushed with all code
- Vercel account connected to GitHub
- Database (PostgreSQL) hosted somewhere (Neon, Supabase, Railway, etc.)

## Step-by-Step Deployment

### 1. Set Up Environment Variables on Vercel

Go to your Vercel project → Settings → Environment Variables and add:

#### Required Environment Variables:

```bash
# Database
DATABASE_URL=postgresql://username:password@host:5432/database_name

# NextAuth
NEXTAUTH_SECRET=<generate-with-openssl-rand-base64-32>
NEXTAUTH_URL=https://your-app.vercel.app

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

# API URL (optional)
NEXT_PUBLIC_API_URL=https://your-app.vercel.app
```

#### How to Generate NEXTAUTH_SECRET:
```bash
openssl rand -base64 32
```

### 2. Database Setup

#### Option A: Use Neon (Recommended - Free PostgreSQL)
1. Go to https://neon.tech
2. Create a new project
3. Copy the connection string
4. Add it to Vercel as `DATABASE_URL`

#### Option B: Use Supabase
1. Go to https://supabase.com
2. Create a new project
3. Go to Settings → Database → Connection String
4. Choose "Pooler" connection string for better performance
5. Add it to Vercel as `DATABASE_URL`

#### Option C: Use Railway
1. Go to https://railway.app
2. Create PostgreSQL database
3. Copy connection string
4. Add it to Vercel as `DATABASE_URL`

### 3. Update Google OAuth Settings

Add your Vercel deployment URL to Google Console:

1. Go to https://console.cloud.google.com
2. Select your project
3. Navigate to APIs & Services → Credentials
4. Click on your OAuth 2.0 Client ID
5. Add to **Authorized JavaScript origins**:
   ```
   https://your-app.vercel.app
   ```
6. Add to **Authorized redirect URIs**:
   ```
   https://your-app.vercel.app/api/auth/callback/google
   ```

### 4. Fix Common Deployment Errors

#### Error: "Module not found: Can't resolve '@prisma/client'"
**Solution**: Already fixed with `postinstall` script in package.json
```json
"postinstall": "prisma generate"
```

#### Error: "Prisma Client could not locate the Query Engine"
**Solution**: Ensure your prisma schema has correct binary targets:
```prisma
generator client {
  provider = "prisma-client-js"
  binaryTargets = ["native", "rhel-openssl-1.0.x"]
}
```

#### Error: "Environment variable not found: DATABASE_URL"
**Solution**:
1. Add DATABASE_URL in Vercel environment variables
2. Make sure it's added for all environments (Production, Preview, Development)
3. Redeploy after adding

#### Error: "Invalid `prisma.xxx.findMany()` invocation"
**Solution**: Database tables don't exist. Run migrations:

**Option 1: Prisma Migrate (Production)**
Add to Vercel build settings or use a build script:
```json
"build": "prisma migrate deploy && next build"
```

**Option 2: Prisma DB Push (Development)**
For development/preview deployments:
```json
"build": "prisma db push --accept-data-loss && next build"
```

⚠️ **Important**: For production, always use migrations!

#### Error: "Error: ENOENT: no such file or directory, open '/var/task/.env'"
**Solution**: Don't rely on .env files in production. Use Vercel environment variables.

#### Error: "Google OAuth redirect_uri_mismatch"
**Solution**: Update Google Console authorized redirect URIs (see Step 3 above)

### 5. Update Build Settings on Vercel

#### Build Command:
```bash
pnpm run build
```

#### Install Command:
```bash
pnpm install
```

#### Output Directory:
```bash
.next
```

#### Root Directory:
```
./
```

### 6. Recommended: Add Database Migration to Build

Update your package.json:

```json
{
  "scripts": {
    "build": "prisma generate && prisma migrate deploy && next build",
    "vercel-build": "prisma generate && prisma migrate deploy && next build"
  }
}
```

### 7. Optional: Set Up Preview Deployments

For preview deployments, you might want a separate database or use db push:

Create `.vercelignore`:
```
.env.local
.env
node_modules
.next
```

### 8. Deploy!

1. Push your code to GitHub:
   ```bash
   git add .
   git commit -m "Configure for Vercel deployment"
   git push origin main
   ```

2. Vercel will automatically deploy
3. Check deployment logs for errors
4. Visit your deployment URL

## Common Issues & Solutions

### Issue: Build succeeds but app doesn't work
**Cause**: Missing environment variables
**Solution**: Double-check all environment variables are set correctly

### Issue: Database connection timeout
**Cause**: Connection string issues or database not accessible
**Solution**:
- Use connection pooling (add `?pgbouncer=true` for Neon/Supabase)
- Increase connection timeout in Prisma schema:
  ```prisma
  datasource db {
    provider = "postgresql"
    url      = env("DATABASE_URL")
    shadowDatabaseUrl = env("SHADOW_DATABASE_URL") // Optional
  }
  ```

### Issue: Images not loading
**Cause**: Image domains not configured
**Solution**: Already configured in next.config.js:
```javascript
images: {
  domains: [
    'localhost',
    'your-bucket.r2.cloudflarestorage.com',
    'lh3.googleusercontent.com',
    'images.unsplash.com'
  ]
}
```

### Issue: PWA service worker errors
**Cause**: PWA cache issues on Vercel
**Solution**: Service worker is already disabled in production via config:
```javascript
disable: process.env.NODE_ENV === 'development'
```

## Post-Deployment Checklist

- [ ] All environment variables are set
- [ ] Database is accessible from Vercel
- [ ] Google OAuth is configured with correct redirect URIs
- [ ] Database migrations have run successfully
- [ ] App loads correctly at Vercel URL
- [ ] Login with Google works
- [ ] Can create vendor/supplier profiles
- [ ] Can view products
- [ ] API routes work

## Monitoring & Debugging

### Check Deployment Logs:
1. Go to Vercel Dashboard
2. Click on your deployment
3. Click "View Function Logs"
4. Look for errors

### Test Database Connection:
Add a test API route at `app/api/health/route.ts`:
```typescript
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    await prisma.$connect();
    const userCount = await prisma.user.count();
    return NextResponse.json({
      status: "ok",
      database: "connected",
      users: userCount
    });
  } catch (error) {
    return NextResponse.json({
      status: "error",
      database: "disconnected",
      error: String(error)
    }, { status: 500 });
  }
}
```

Visit `https://your-app.vercel.app/api/health` to test.

## Quick Fix Commands

### If deployment fails, try these locally first:

```bash
# Clean build
rm -rf .next
pnpm run build

# Test Prisma
pnpm prisma generate
pnpm prisma db push

# Check for TypeScript errors
pnpm tsc --noEmit
```

## Need Help?

Check Vercel logs for specific error messages and refer to this guide for solutions.

---

**Last Updated**: 2025-11-28
