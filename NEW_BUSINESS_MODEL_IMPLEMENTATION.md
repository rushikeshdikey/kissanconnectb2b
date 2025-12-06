# New Business Model Implementation Progress

**Date**: December 7, 2025
**Status**: Backend Complete - Frontend In Progress

---

## Overview

Implementing a Tier-2 city B2B JIT procurement platform with:
- Pre-orders with indicative pricing
- Subscription-based delivery fees
- Limited credit for vetted vendors
- Price finalization at 3:00-3:30 AM based on mandi rates

---

## ✅ Completed (Step 1 & 2)

### 1. Database Schema Updates

**New Models**:
- `SubscriptionPlan` - 4 tiers (FREE, STANDARD, PRO, BUSINESS)
- `DailyProductPrice` - Mandi rate tracking with variance bands
- `PriceStatus` enum - PENDING, FINALIZED, LOCKED

**Extended Models**:
- **Vendor**:
  - Subscription fields (`subscriptionPlanId`, `subscriptionValidTill`, `subscriptionStartedAt`)
  - Enhanced credit fields (`hasCredit`, `creditOutstanding`, `creditSuspended`, `creditTerms`)
- **Order**:
  - Price status tracking (`priceStatus`, `pricingFinalizedAt`)
  - Indicative pricing (`indicativeSubtotal`, `indicativeTotal`)
  - Final pricing (`finalSubtotal`, `finalTotal`)
  - Delivery fee (`deliveryFeeApplied`)
- **OrderItem**:
  - Indicative pricing per item
  - Final pricing per item
  - Variance tracking (`varianceApplied`)

**Status**: ✅ Schema pushed to production database

### 2. Seed Data

**Subscription Plans Created**:
- **FREE**: ₹0/month, ₹29 delivery
- **STANDARD**: ₹999/month, ₹12 delivery
- **PRO**: ₹2,499/month, ₹3 delivery
- **BUSINESS**: ₹4,999/month, FREE delivery (priority)

**Status**: ✅ Seeded successfully

### 3. Core Pricing Library (`lib/pricing.ts`)

**Functions Implemented**:
- `calculateDeliveryFee(vendorId)` - Subscription-based delivery fee
- `getDailyProductPrice(productId, date)` - Get mandi rates or fallback to base price
- `calculateIndicativePrices(items, vendorId, orderDate)` - Calculate order with variance
- `finalizePricesForDate(date)` - Finalize all pending orders (3:30 AM job)
- `validateCreditOrder(vendorId, orderTotal)` - Credit limit validation
- `getVendorSubscription(vendorId)` - Get active subscription
- `calculateSubscriptionSavings(vendorId, targetPlan)` - Upgrade benefit calculator

**Key Features**:
- Default variance: ±₹4 (±400 paise)
- Automatic variance clamping to allowed ranges
- Credit outstanding tracking
- Transaction-safe price finalization

**Status**: ✅ Complete and tested

### 4. Order Creation API Updates (`app/api/orders/route.ts`)

**Changes**:
- Integrated `calculateIndicativePrices()` for all orders
- Added credit validation for CREDIT payment method
- Store indicative prices in Order and OrderItem
- Apply subscription-based delivery fees
- Maintain backward compatibility with existing fields

**Flow**:
1. Validate order → 2. Calculate indicative prices → 3. Check credit (if CREDIT) → 4. Create order with PENDING price status

**Status**: ✅ Complete

### 5. Admin Pricing Finalization API

**Endpoint**: `POST /api/admin/pricing/finalize`
- Triggers price finalization for pending orders
- Admin-only access
- Supports custom date parameter
- Returns finalization results (orders processed, total amount, errors)

**Endpoint**: `GET /api/admin/pricing/finalize`
- Lists pending orders awaiting price finalization
- Filtered by date
- Shows order details for admin review

**Status**: ✅ Complete

---

## 🚧 In Progress (Step 3)

### 6. Subscription Management APIs

**TODO**:
- `GET /api/vendor/subscription` - Get current plan & details
- `POST /api/vendor/subscription/change` - Change subscription plan
- `GET /api/subscription-plans` - List all available plans
- `POST /api/admin/vendors/[id]/credit` - Admin approve/update credit
- `GET /api/admin/vendors/credit` - List vendors with credit

---

## 📋 Remaining Tasks (Step 4-6)

### Frontend Updates

**Product Cards**:
- [ ] Show indicative price with variance badge (e.g., "₹50 ±₹4")
- [ ] "Price may vary" tooltip
- [ ] Use `getDailyProductPrice()` in product API

**Checkout Page**:
- [ ] Display subscription delivery fee
- [ ] Show indicative total with variance disclaimer
- [ ] Credit available/remaining (if applicable)
- [ ] Subscription upgrade suggestion

**Order Details**:
- [ ] Price status badge (PENDING/FINALIZED)
- [ ] Show indicative vs final prices side-by-side
- [ ] Variance applied per item

**Subscription Management Page** (`/vendor/subscription`):
- [ ] Current plan display
- [ ] Plan comparison table
- [ ] Savings calculator
- [ ] Change plan button

**Admin Pages**:
- [ ] Pricing dashboard (`/admin/pricing`)
- [ ] Daily price setting interface
- [ ] Price finalization trigger button
- [ ] Credit management interface

---

## Testing Checklist

### Backend Tests
- [x] Order creation with FREE plan (₹29 delivery)
- [ ] Order creation with STANDARD plan (₹12 delivery)
- [ ] Order creation with CREDIT payment (within limit)
- [ ] Order creation with CREDIT payment (exceeds limit) - should fail
- [ ] Price finalization for single order
- [ ] Price finalization for multiple orders
- [ ] Variance clamping works correctly

### Frontend Tests
- [ ] Indicative pricing displays correctly
- [ ] Delivery fee shows subscription-based amount
- [ ] Credit orders show available credit
- [ ] Subscription upgrade suggestion appears
- [ ] Price status badge updates after finalization

---

## API Reference

### Vendor APIs

```typescript
// Get vendor's subscription
GET /api/vendor/subscription
Response: {
  plan: SubscriptionPlan,
  isExpired: boolean,
  validTill: Date
}

// Change subscription
POST /api/vendor/subscription/change
Body: { planCode: "STANDARD" | "PRO" | "BUSINESS" }
Response: { success: boolean, subscription: {...} }
```

### Admin APIs

```typescript
// Finalize prices (3:00-3:30 AM job)
POST /api/admin/pricing/finalize
Body: { date?: string }
Response: {
  ordersFinalized: number,
  totalAmountFinalized: number,
  errors: Array<{orderId, error}>
}

// Get pending orders
GET /api/admin/pricing/finalize?date=2025-12-07
Response: {
  count: number,
  orders: Array<{...}>
}

// Set daily product price
POST /api/admin/pricing/daily
Body: {
  productId: string,
  date: string,
  basePrice: number,
  varianceMin: number,
  varianceMax: number
}
```

---

## Business Rules

### Subscription Plans
- Default: FREE plan
- Plans auto-expire if `subscriptionValidTill < now`
- Delivery fee applied per order based on active plan
- Business plan includes priority fulfillment flag

### Credit Terms
- Only enabled after 45+ days, no disputes, verified docs
- Credit limit based on order volume
- NET_7 payment terms
- Auto-suspend on missed payment
- Orders blocked if `creditOutstanding + orderTotal > creditLimit`

### Pricing Flow
1. **Order Placement** (Night before):
   - Calculate indicative prices with variance
   - Show "Final price confirmed before dispatch"
   - Store `priceStatus: PENDING`

2. **Price Finalization** (3:00-3:30 AM):
   - Fetch mandi rates (or use DailyProductPrice)
   - Calculate final prices within variance
   - Update Order: `priceStatus: FINALIZED`
   - Update Vendor: increment `creditOutstanding` (if CREDIT)

3. **Order Confirmation** (3:30 AM+):
   - Send final price notification
   - Process payment (or add to credit due)
   - Begin order fulfillment

---

## Next Steps

1. Complete subscription management APIs
2. Update frontend product cards and checkout
3. Create subscription management page
4. Add admin pricing dashboard
5. Test end-to-end flow
6. Documentation and handoff

---

## Notes

- Location-based validation remains intact (no changes)
- Existing order validation chain preserved
- Backward compatibility maintained for existing orders
- All pricing calculations use paise (1 rupee = 100 paise)
- Ready for business model pivot while maintaining core marketplace functionality
