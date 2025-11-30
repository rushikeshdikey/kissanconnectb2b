# Database Migration Instructions

## Run the Analytics & Wishlist Migration

The database schema has been updated with new features for analytics and wishlists. To apply these changes to your database, run:

```bash
pnpm prisma migrate dev --name add_analytics_wishlist_features
```

This will:
1. Create the migration files
2. Apply the migration to your database
3. Generate the updated Prisma Client

## New Tables Added:

### Favorites/Wishlist
- `Favorite` - Stores user favorites/wishlist items

### Analytics & Metrics
- `ProductAnalytics` - Product performance metrics (sales, views, conversion)
- `VendorAnalytics` - Customer insights and spending patterns
- `SupplierAnalytics` - Business metrics and revenue tracking
- `DailyMetrics` - Platform-wide time-series analytics
- `ActivityLog` - User behavior tracking

### Relations Updated
- Vendor ← favorites, analytics
- Product ← favorites, analytics
- Supplier ← analytics

## After Migration

Once the migration completes successfully:

1. **Restart your dev server** (if running) to pick up the new Prisma Client
2. **Test the favorites feature** by clicking hearts on product cards
3. **Check the favorites page** at `/favorites`
4. **Verify orders page** at `/orders`

## If Migration Fails

If you encounter any errors:

1. Check your DATABASE_URL in `.env.local`
2. Ensure your database is accessible
3. Review the error message and migration SQL
4. You can manually review the generated migration in `prisma/migrations/`

## Verifying the Migration

After running the migration, verify it worked:

```bash
# Check the migration status
pnpm prisma migrate status

# Open Prisma Studio to see the new tables
pnpm prisma studio
```

You should see all the new tables in Prisma Studio.
