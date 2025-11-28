# Admin Portal Access Guide

## How to Access the Admin Portal

### Prerequisites
- You must have a user account (sign in with Google OAuth)
- Your user account must have the `ADMIN` role in the database

### Step-by-Step Guide

#### Option 1: Using the Make Admin Script (Recommended)

1. **Find your email address**
   - The email you used to sign in with Google

2. **Run the make-admin script**
   ```bash
   pnpm tsx scripts/make-admin.ts your-email@example.com
   ```

3. **Log out and log back in**
   - Go to http://localhost:3000
   - Log out from your current session
   - Log back in with Google OAuth
   - This ensures your session picks up the new ADMIN role

4. **Access the admin portal**
   - Navigate to: http://localhost:3000/admin/dashboard
   - You should now see the admin dashboard!

#### Option 2: Using Prisma Studio (Manual)

1. **Open Prisma Studio**
   ```bash
   pnpm prisma studio
   ```
   - Opens at http://localhost:5556

2. **Navigate to the User model**
   - Click on "User" in the left sidebar

3. **Find your user account**
   - Search for your email address

4. **Update the role field**
   - Click on the `role` field for your user
   - Change from `VENDOR` or `SUPPLIER` to `ADMIN`
   - Click "Save 1 change"

5. **Log out and log back in**
   - Go to http://localhost:3000
   - Log out from your current session
   - Log back in with Google OAuth

6. **Access the admin portal**
   - Navigate to: http://localhost:3000/admin/dashboard

### Admin Portal Features

Once you have admin access, you can:

#### 1. Dashboard (http://localhost:3000/admin/dashboard)
- View platform statistics
- See total vendors, suppliers, and revenue
- Monitor growth metrics
- Quick access to pending approvals

#### 2. Vendor Management (http://localhost:3000/admin/vendors)
- View all registered vendors
- Approve/verify vendor accounts
- Activate/deactivate vendors
- Search and filter vendors

#### 3. Supplier Management (http://localhost:3000/admin/suppliers)
- View all registered suppliers
- Approve/verify supplier accounts
- Activate/deactivate suppliers
- See product and order counts per supplier

#### 4. Orders Monitoring (http://localhost:3000/admin/orders)
- View all platform orders
- Filter by status (Pending, Confirmed, etc.)
- Filter by date (Today, This Week, This Month)
- Search by order number, vendor, or supplier
- Track revenue and order stats

#### 5. Products Moderation (http://localhost:3000/admin/products)
- View all platform products
- Enable/disable product availability
- Filter by category and stock status
- Search products

### Troubleshooting

#### "Unauthorized" or Access Denied
- Make sure your user role is set to `ADMIN` in the database
- Log out completely and log back in
- Clear your browser cache/cookies
- Check the browser console for errors

#### Can't Find Your Email
Run this to list all users:
```bash
pnpm tsx scripts/make-admin.ts
```
(Without email argument, it will show available users)

#### Still Having Issues?
1. Check that the dev server is running: `pnpm dev`
2. Make sure you're using the correct email (the one you signed in with)
3. Verify your database connection in `.env.local`
4. Check the server logs for any errors

### Security Notes

- Admin role gives full access to all platform data
- Only assign ADMIN role to trusted users
- In production, implement proper admin authentication
- Consider adding admin activity logging for audit trails

### Quick Command Reference

```bash
# List all users with their roles
pnpm tsx scripts/make-admin.ts

# Make a user an admin
pnpm tsx scripts/make-admin.ts user@example.com

# Open Prisma Studio (manual method)
pnpm prisma studio

# Start dev server
pnpm dev
```

---

**Last Updated**: 2025-11-28
**Admin Portal URL**: http://localhost:3000/admin/dashboard
