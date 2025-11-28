# Supabase Database Setup Guide

This guide will help you set up a PostgreSQL database on Supabase for the Kissan B2B Connect application.

## Why Supabase?

- ✅ **Free tier** with generous limits (500MB database, 2GB bandwidth)
- ✅ **Managed PostgreSQL** - No server maintenance
- ✅ **Global CDN** - Fast worldwide access
- ✅ **Automatic backups** - Daily backups included
- ✅ **SSL enabled** - Secure connections by default
- ✅ **Easy scaling** - Upgrade when needed

## Step-by-Step Setup

### 1. Create Supabase Account

1. Go to [https://supabase.com](https://supabase.com)
2. Click **"Start your project"** or **"Sign Up"**
3. Sign up with:
   - GitHub (recommended - fastest)
   - Or email/password
4. Verify your email if needed

### 2. Create a New Project

1. After logging in, click **"New Project"**
2. Fill in project details:
   - **Organization**: Create new or select existing
   - **Name**: `kissan-b2b-connect`
   - **Database Password**: Generate a strong password (copy and save it!)
   - **Region**: Choose closest to your location
     - For India: `ap-south-1` (Mumbai) or `ap-southeast-1` (Singapore)
   - **Pricing Plan**: Free (perfect for development)
3. Click **"Create new project"**
4. Wait 2-3 minutes for provisioning

### 3. Get Your Database Connection String

Once your project is ready:

1. In the Supabase dashboard, click **"Project Settings"** (gear icon in sidebar)
2. Click **"Database"** in the left menu
3. Scroll down to **"Connection string"**
4. Select **"URI"** tab
5. You'll see something like:
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxxxxxxxxx.supabase.co:5432/postgres
   ```
6. **IMPORTANT**: Replace `[YOUR-PASSWORD]` with the password you set in Step 2
7. Copy the complete connection string

### 4. Update Your .env.local File

1. Open `.env.local` in your project
2. Replace the `DATABASE_URL` line with your Supabase connection string:

```bash
# Before:
DATABASE_URL="postgresql://postgres:password@localhost:5432/kissan_b2b"

# After (use your actual connection string):
DATABASE_URL="postgresql://postgres:YOUR_ACTUAL_PASSWORD@db.xxxxxxxxxxxx.supabase.co:5432/postgres"
```

**Example:**
```bash
DATABASE_URL="postgresql://postgres:MySecureP@ssw0rd@db.abcdefghijklmnop.supabase.co:5432/postgres"
```

### 5. Run Database Migrations

Now that your database is connected, create all the tables:

```bash
# Generate Prisma client (if not already done)
pnpm prisma generate

# Push the schema to your database (creates all tables)
pnpm prisma db push
```

You should see output like:
```
Environment variables loaded from .env.local
Prisma schema loaded from prisma/schema.prisma
Datasource "db": PostgreSQL database "postgres", schema "public" at "db.xxxx.supabase.co:5432"

🚀  Your database is now in sync with your Prisma schema. Done in 2.34s
```

### 6. Verify Database Setup

**Option 1: Using Prisma Studio** (Recommended)
```bash
pnpm prisma studio
```
- Opens at `http://localhost:5555`
- Browse your database tables visually
- No data yet, but you should see all tables created

**Option 2: Using Supabase Dashboard**
1. Go to your Supabase project
2. Click **"Table Editor"** in sidebar
3. You should see these tables:
   - User
   - Account
   - Session
   - VerificationToken
   - Vendor
   - Supplier
   - Mandi
   - Category
   - Product
   - Order
   - OrderItem
   - Notification

### 7. Test the Connection

Let's test that everything works:

```bash
# Start your development server
pnpm dev
```

Then:
1. Go to `http://localhost:3000`
2. Click **"Get Started"**
3. Click **"Continue with Google"**
4. Sign in with your Google account
5. Complete the vendor registration form
6. Submit

If successful, you should:
- See a success toast message
- Be redirected to the homepage
- See your user data in Supabase (check Table Editor → User table)

### 8. View Your Data in Supabase

After registering, check your Supabase dashboard:

1. Go to **Table Editor**
2. Click **"User"** table - You should see your account
3. Click **"Account"** table - You should see your Google OAuth data
4. Click **"Vendor"** table - You should see your business profile

## Troubleshooting

### Error: "Can't reach database server"

**Solution:**
- Check your internet connection
- Verify the DATABASE_URL is correct
- Make sure you replaced `[YOUR-PASSWORD]` with actual password
- Check if there are any special characters in password that need URL encoding

### Error: "SSL required"

Supabase requires SSL. Make sure your connection string includes `?sslmode=require`:

```bash
DATABASE_URL="postgresql://postgres:password@db.xxx.supabase.co:5432/postgres?sslmode=require"
```

### Error: "Authentication failed"

**Solution:**
- Double-check your database password
- Reset password in Supabase: Settings → Database → Reset Database Password
- Update .env.local with new password

### Error: "relation does not exist"

**Solution:**
- You haven't run migrations yet
- Run: `pnpm prisma db push`

### Connection String Format

The correct format is:
```
postgresql://[USER]:[PASSWORD]@[HOST]:[PORT]/[DATABASE]?sslmode=require
```

Example:
```
postgresql://postgres:MyP@ssw0rd@db.abcdefgh.supabase.co:5432/postgres?sslmode=require
```

**Special characters in password?** URL encode them:
- `@` → `%40`
- `#` → `%23`
- `$` → `%24`
- `%` → `%25`
- `&` → `%26`

## Database Monitoring

Supabase provides built-in monitoring:

1. **Dashboard** → Shows database size, connections
2. **Reports** → Query performance, API calls
3. **Logs** → Real-time database logs

## Free Tier Limits

Your free Supabase project includes:
- ✅ 500 MB database space
- ✅ 2 GB bandwidth per month
- ✅ 50,000 monthly active users
- ✅ Unlimited API requests
- ✅ Daily backups (7 days retention)

**Perfect for development and MVP testing!**

## Backup Your Data

Supabase automatically backs up your database daily. To manually backup:

1. Go to **Settings** → **Database**
2. Scroll to **Backups** section
3. Click **"Download"** for any backup

Or use Prisma:
```bash
# Export schema
pnpm prisma db pull

# Export data (you'll need additional tools)
pg_dump [your-connection-string] > backup.sql
```

## Next Steps After Setup

Once your database is set up and tested:

1. ✅ Authentication works with real database
2. ✅ User registration saves to Supabase
3. ✅ Ready to build product catalog
4. ✅ Can seed database with sample products

---

## Quick Reference

**Useful Commands:**
```bash
# View database in browser
pnpm prisma studio

# Push schema changes
pnpm prisma db push

# Generate Prisma client after schema changes
pnpm prisma generate

# Reset database (⚠️ DELETES ALL DATA)
pnpm prisma db push --force-reset
```

**Connection Test:**
```bash
# Test connection using psql (if installed)
psql "postgresql://postgres:PASSWORD@db.xxx.supabase.co:5432/postgres"
```

---

**Need Help?**
- [Supabase Documentation](https://supabase.com/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Supabase Discord](https://discord.supabase.com)
