# Location-Based Validation System

## Overview

This system implements comprehensive location-based validation to ensure:
1. Vendors can only order from suppliers that deliver to their location
2. Suppliers can only sell within their serviceable areas
3. Delivery addresses are validated before order placement

## Architecture

### Database Schema Changes

#### Vendor Model
- `latitude`: Float (GPS coordinates)
- `longitude`: Float (GPS coordinates)
- `city`: String (indexed)
- `state`: String
- `pincode`: String (indexed, 6-digit Indian pincode)

#### Supplier Model
- `latitude`: Float (GPS coordinates)
- `longitude`: Float (GPS coordinates)
- `city`: String (indexed)
- `state`: String
- `pincode`: String (indexed)
- `deliveryRadius`: Int (km, default 10)

#### ServiceableArea Model (New)
Allows suppliers to define specific pincodes they deliver to:
- `supplierId`: Reference to Supplier
- `city`: String
- `pincode`: String (6-digit)
- `area`: String (optional neighborhood/area name)
- `isActive`: Boolean

**Indexes:**
- Unique: `[supplierId, pincode]`
- Index: `[supplierId, city]`
- Index: `[pincode]`

## Core Services

### 1. Geolocation Service (`lib/geolocation.ts`)

#### Functions:

**`calculateDistance(lat1, lon1, lat2, lon2)`**
- Uses Haversine formula for accurate distance calculation
- Returns distance in kilometers

**`validateDeliveryLocation(supplierId, deliveryAddress)`**
- Multi-level validation:
  1. **Pincode match**: Checks if delivery pincode is in supplier's ServiceableAreas
  2. **City match + distance**: If same city, checks if within delivery radius
  3. **State match**: Ensures delivery is within same state
- Returns: `{ isServiceable: boolean, reason?: string, distance?: number }`

**`getSuppliersForLocation(latitude, longitude, city, pincode)`**
- Returns list of supplier IDs that can deliver to given location
- Used for filtering products by vendor location

**`geocodeAddress(address)`**
- Converts address string to coordinates using Nominatim (OpenStreetMap)
- Returns: `{ latitude, longitude, city, state, pincode }`

**Utility Validators:**
- `isValidPincode(pincode)`: Indian 6-digit pincode validation
- `isValidIndianPhone(phone)`: 10-digit Indian phone validation
- `isValidGSTNumber(gst)`: GST format validation

### 2. Validation Service (`lib/validation.ts`)

#### `validateOrderPlacement(orderData)`

Comprehensive order validation checking:

1. **Vendor validation**
   - Exists and is active
   - Has valid profile

2. **Supplier validation**
   - Exists, active, and verified
   - Can deliver to vendor's location

3. **Location validation** (CRITICAL)
   - Delivery address is within supplier's serviceable area
   - Uses `validateDeliveryLocation()`

4. **Contact validation**
   - Valid 10-digit Indian phone number

5. **Address structure validation**
   - Has valid 6-digit pincode
   - Has city information

6. **Product validation**
   - All products exist and belong to correct supplier
   - Products are active and in stock
   - Sufficient stock quantity available
   - Minimum order quantities met

7. **Order value validation**
   - Meets supplier's minimum order value

8. **Credit limit validation**
   - Checks vendor's available credit

Returns: `{ isValid: boolean, errors: string[], warnings?: string[] }`

## API Endpoints

### `/api/vendor/products` (New)

**GET** - Returns location-filtered products

**Logic:**
1. Gets vendor's location (city, pincode, coordinates)
2. Calls `getSuppliersForLocation()` to find serviceable suppliers
3. Returns only products from those suppliers

**Response includes:**
```json
{
  "products": [...],
  "serviceableSuppliers": 5,
  "vendorLocation": {
    "city": "Nagpur",
    "pincode": "440001"
  }
}
```

### `/api/orders` (Updated)

**POST** - Create order with location validation

**New validation flow:**
1. Extract vendor location
2. Validate all inputs
3. **Call `validateOrderPlacement()`** ← NEW
4. If validation fails, return detailed error messages
5. If valid, proceed with order creation

**Error response example:**
```json
{
  "error": "Order validation failed",
  "details": [
    "ABC Suppliers only delivers in Nagpur, but delivery address is in Amravati",
    "Minimum order quantity for Tomato is 10 kg"
  ]
}
```

## Usage Examples

### Example 1: Vendor in Nagpur ordering from Amravati supplier
```
Vendor location: Nagpur, Maharashtra, 440001
Supplier location: Amravati, Maharashtra
Delivery address: Nagpur, 440010

Result: ✅ ALLOWED (same city, within delivery radius)
```

### Example 2: Vendor ordering to different city
```
Vendor location: Nagpur, Maharashtra
Supplier location: Nagpur, Maharashtra
Delivery address: Amravati, Maharashtra

Result: ❌ REJECTED
Error: "ABC Suppliers only delivers in Nagpur, but delivery address is in Amravati"
```

### Example 3: Pincode-based validation
```
Supplier serviceable pincodes: 440001, 440010, 440012
Order delivery pincode: 440015

Result: ❌ REJECTED
Error: "This location is not currently serviceable by the supplier"
```

## Configuration for Suppliers

Suppliers can configure serviceability in two ways:

### 1. Delivery Radius (Broad)
Set `deliveryRadius` field (in km)
- Used when no specific ServiceableAreas are defined
- Calculates distance using GPS coordinates
- Example: 10 km radius from supplier location

### 2. Serviceable Areas (Precise)
Add records to `ServiceableArea` table:
```sql
INSERT INTO "ServiceableArea" (supplierId, city, pincode, isActive)
VALUES
  ('supplier_id', 'Nagpur', '440001', true),
  ('supplier_id', 'Nagpur', '440010', true),
  ('supplier_id', 'Nagpur', '440012', true);
```

**Priority:** ServiceableAreas > Delivery Radius

## Validation Rules Summary

| Check | Level | Action if Fails |
|-------|-------|-----------------|
| Vendor exists & active | Critical | Reject order |
| Supplier exists & active | Critical | Reject order |
| Delivery pincode in ServiceableAreas | High | Check next level |
| Same city + within radius | High | Check next level |
| Same state | Medium | Reject order |
| Valid pincode format | High | Reject order |
| Valid phone format | High | Reject order |
| Products in stock | Critical | Reject order |
| Meets min order value | High | Reject order |
| Within credit limit | Medium | Warning only |

## Future Enhancements

1. **Real-time geocoding on profile update**
   - Auto-geocode when vendor/supplier updates address
   - Store coordinates automatically

2. **Geofencing with polygons**
   - Define complex serviceable boundaries
   - Use PostGIS for polygon queries

3. **Dynamic delivery fees**
   - Calculate based on distance
   - Surge pricing for peak hours

4. **Multi-supplier orders**
   - Split orders by serviceable suppliers
   - Optimize for delivery efficiency

5. **Location-based product recommendations**
   - Show trending products in vendor's area
   - Local seasonal availability

## Testing

### Manual Testing Checklist

- [ ] Vendor in Nagpur can order from Nagpur supplier
- [ ] Vendor in Nagpur cannot order to Amravati address from Nagpur supplier
- [ ] Invalid pincode is rejected
- [ ] Out of stock products are rejected
- [ ] Order below minimum value is rejected
- [ ] Products page shows only serviceable suppliers
- [ ] Validation errors are user-friendly

### API Testing

```bash
# Test order with invalid location
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "items": [{"productId": "xxx", "quantity": 10}],
    "deliveryAddress": "Amravati, Maharashtra, 444601",
    "contactPhone": "9876543210"
  }'

# Expected: 400 error with location validation message
```

## Monitoring

Log all validation failures for analysis:
```typescript
console.log("Location validation failed:", {
  vendorCity: vendor.city,
  supplierCity: supplier.city,
  deliveryCity: extractedCity,
  reason: validation.reason
});
```

## Support

For location validation issues:
1. Check supplier's ServiceableAreas table
2. Verify deliveryRadius is set correctly
3. Ensure vendor profile has city/pincode
4. Check logs for specific validation errors
