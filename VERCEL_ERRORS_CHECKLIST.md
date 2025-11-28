# Vercel Deployment Errors - Quick Checklist

## 🔍 Immediate Steps to Debug

### 1. Check Vercel Build Logs
Go to your Vercel dashboard and find the failed deployment. Look for:
- Red error messages
- "Command failed" messages
- Any mention of missing files/modules

### 2. Common Error Patterns & Solutions

#### ❌ Error: "Module not found: Can't resolve '@prisma/client'"
**Cause**: Prisma Client not generated during build

**Solution**:
```bash
# Your package.json already has this in postinstall:
"postinstall": "prisma generate"
```
✅ This should be automatic. If still failing, check Vercel logs for install errors.

---

#### ❌ Error: "Environment variable not found: DATABASE_URL"
**Cause**: Missing environment variables in Vercel

**Solution**:
1. Go to Vercel Dashboard → Your Project → Settings → Environment Variables
2. Add these **required** variables:
   - `DATABASE_URL` - Your PostgreSQL connection string
   - `NEXTAUTH_SECRET` - Generate with `openssl rand -base64 32`
   - `NEXTAUTH_URL` - Your Vercel app URL (https://your-app.vercel.app)
   - `GOOGLE_CLIENT_ID` - From Google Console
   - `GOOGLE_CLIENT_SECRET` - From Google Console
3. Make sure to add for **all environments** (Production, Preview, Development)
4. **Redeploy** after adding variables

---

#### ❌ Error: "Prisma Client could not locate the Query Engine"
**Cause**: Prisma binary targets not configured for Vercel

**Solution**:
Add this to your `prisma/schema.prisma`:
```prisma
generator client {
  provider = "prisma-client-js"
  binaryTargets = ["native", "rhel-openssl-1.0.x"]
}
```
Then:
```bash
git add prisma/schema.prisma
git commit -m "Add Prisma binary targets for Vercel"
git push
```

---

#### ❌ Error: "Invalid \`prisma.xxx.findMany()\` invocation"
**Cause**: Database tables don't exist

**Solution**: The build script already includes `prisma db push`:
```json
"build": "prisma generate && prisma db push --accept-data-loss && next build"
```

If still failing, manually push schema to your production database:
```bash
# Set your production DATABASE_URL locally
DATABASE_URL="your-production-db-url" pnpm prisma db push
```

---

#### ❌ Error: "Failed to compile"
**Cause**: TypeScript or syntax errors

**Solution**:
Test build locally first:
```bash
pnpm run build
```

Fix any errors shown, then push again.

---

#### ❌ Error: "ECONNREFUSED" or "Connection timeout"
**Cause**: Can't connect to database

**Solutions**:
1. **Check DATABASE_URL format**:
   ```
   postgresql://user:password@host:5432/database
   ```

2. **For Neon/Supabase**, use connection pooling:
   ```
   postgresql://user:password@host:5432/database?pgbouncer=true
   ```

3. **Verify database is accessible** from external sources (not localhost!)

---

#### ❌ Error: "redirect_uri_mismatch" (Google OAuth)
**Cause**: Google Console not configured with Vercel URL

**Solution**:
1. Go to https://console.cloud.google.com
2. APIs & Services → Credentials → OAuth 2.0 Client IDs
3. Add to **Authorized redirect URIs**:
   ```
   https://your-app.vercel.app/api/auth/callback/google
   ```
4. Add to **Authorized JavaScript origins**:
   ```
   https://your-app.vercel.app
   ```
5. Wait 5 minutes for changes to propagate

---

#### ❌ Error: "Module build failed" or "Can't resolve 'fs'"
**Cause**: Trying to use Node.js modules in client components

**Solution**:
Add to `next.config.js`:
```javascript
webpack: (config, { isServer }) => {
  if (!isServer) {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
    };
  }
  return config;
}
```

---

## 🔧 Quick Fix Workflow

1. **Check what you pushed**:
   ```bash
   git log --oneline -5
   git diff HEAD~1..HEAD
   ```

2. **Test build locally**:
   ```bash
   rm -rf .next
   pnpm run build
   ```

3. **If local build succeeds**, issue is with Vercel environment:
   - Check environment variables
   - Check database connection
   - Check build logs

4. **If local build fails**, fix errors and push:
   ```bash
   git add .
   git commit -m "Fix build errors"
   git push
   ```

---

## 🎯 Must-Have Environment Variables

Verify ALL of these are set in Vercel:

- [ ] `DATABASE_URL`
- [ ] `NEXTAUTH_SECRET`
- [ ] `NEXTAUTH_URL`
- [ ] `GOOGLE_CLIENT_ID`
- [ ] `GOOGLE_CLIENT_SECRET`

Optional but recommended:
- [ ] `NEXT_PUBLIC_API_URL`

---

## 🧪 Test Your Deployment

After deployment succeeds, test these URLs:

1. **Health Check**:
   ```
   https://your-app.vercel.app/api/health
   ```
   Should return JSON with `status: "ok"`

2. **Homepage**:
   ```
   https://your-app.vercel.app/
   ```
   Should load landing page

3. **Login**:
   ```
   https://your-app.vercel.app/login
   ```
   Should show Google OAuth button

4. **API Test**:
   ```
   https://your-app.vercel.app/api/categories
   ```
   Should return categories JSON

---

## 📝 Deployment Checklist

Before deploying:

- [ ] Local build succeeds: `pnpm run build`
- [ ] No TypeScript errors: `pnpm tsc --noEmit`
- [ ] Environment variables documented
- [ ] Database is hosted (not localhost)
- [ ] Google OAuth configured for production URL
- [ ] Prisma schema is up to date

After deploying:

- [ ] Check Vercel logs for errors
- [ ] Test `/api/health` endpoint
- [ ] Test login functionality
- [ ] Test at least one protected route
- [ ] Create an admin user

---

## 🆘 Still Having Issues?

### Get Vercel Logs:
```bash
vercel logs <deployment-url>
```

### Check Database:
```bash
# Test connection locally with production DATABASE_URL
DATABASE_URL="your-prod-url" pnpm prisma studio
```

### Common Final Fixes:

1. **Clear Vercel cache**:
   - Vercel Dashboard → Settings → Clear Cache
   - Redeploy

2. **Redeploy from scratch**:
   - Delete the deployment
   - Push a new commit
   - Let Vercel rebuild

3. **Check Vercel runtime**:
   - Should be Node.js 18.x or 20.x
   - Vercel automatically detects this

---

## 📞 What to Send When Asking for Help

If you need help, provide:
1. **Full error message** from Vercel logs
2. **Build logs** (copy the entire build output)
3. **Screenshot** of error if applicable
4. **List of environment variables** (names only, not values!)
5. **Database provider** (Neon, Supabase, Railway, etc.)

---

**Created**: 2025-11-28
**For**: Kissan B2B Connect Vercel Deployment
