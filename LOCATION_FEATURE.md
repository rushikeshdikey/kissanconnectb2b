# Location-Based Product Filtering Feature

## ✅ Completed Implementation

This document describes the location-based product filtering system that allows vendors to select their delivery location and only see products from suppliers that service their area, similar to Zomato/Blinkit.

---

## 🎯 Features Implemented

### 1. **Location Selector Component** (`components/location-selector.tsx`)

Interactive component with two modes:

**Header Mode** (Compact):
- Shows "Deliver to [City]" button in navigation
- Click to open location selection modal
- Displays current selected city

**Inline Mode** (Full):
- Shows warning banner with location importance message
- "Detect My Location" button for GPS detection
- Displays detected location with coordinates

**Key Features**:
- 📍 **GPS Auto-Detection**: Uses browser Geolocation API
- 🗺️ **Reverse Geocoding**: Converts coordinates to address using Nominatim (OpenStreetMap)
- 🏙️ **Popular Cities**: Quick select from 6 major Maharashtra cities
- 🔍 **Search**: Filter cities by name
- 💾 **Persistence**: Saves to localStorage
- 🔄 **Real-time Updates**: Dispatches custom event when location changes

### 2. **Location-Filtered Products API** (`app/api/vendor/products/route.ts`)

**Query Parameters**:
```
GET /api/vendor/products?city=Nagpur&pincode=440001&latitude=21.1458&longitude=79.0882
```

**Filtering Logic**:
1. Accepts location from query params (user-selected) or vendor profile
2. Calls `getSuppliersForLocation()` to find serviceable suppliers
3. Returns only products from suppliers that can deliver to the location
4. Includes current location and serviceable supplier count in response

**Response Format**:
```json
{
  "products": [...],
  "serviceableSuppliers": 3,
  "currentLocation": {
    "city": "Nagpur",
    "pincode": "440001",
    "isUserSelected": true
  },
  "vendorLocation": {
    "city": "Mumbai",
    "pincode": "400001"
  }
}
```

### 3. **Products Page Integration** (`app/(vendor)/products/page.tsx`)

**Changes**:
- Reads location from localStorage on load
- Passes location params to `/api/vendor/products`
- Listens for `locationChanged` event
- Auto-refreshes products when location changes

**Event Handling**:
```javascript
window.addEventListener("locationChanged", () => {
  fetchProducts(); // Reload with new location
});
```

### 4. **Header Navigation** (`app/(vendor)/layout.tsx`)

**Added**:
- LocationSelector component in top navigation
- Positioned between logo and navigation links
- Always visible for easy location changes

---

## 🗄️ Database Setup

### Supplier Location Fields

All suppliers now have:
```typescript
{
  city: "Nagpur",
  state: "Maharashtra",
  pincode: "440001",
  latitude: 21.1458,
  longitude: 79.0882,
  deliveryRadius: 10 // km
}
```

### ServiceableArea Records

Each supplier has 6 serviceable pincodes:
```sql
ServiceableArea {
  supplierId: "supplier_id"
  city: "Nagpur"
  pincode: "440001"
  isActive: true
}
```

### Current Distribution

| Supplier | City | Pincodes |
|----------|------|----------|
| Fresh Vegetables Hub | Nagpur | 440001, 440010, 440012, 440013, 440022, 440024 |
| Main Kissan | Mumbai | 400001, 400002, 400011, 400012, 400051, 400052 |
| Veegie | Pune | 411001, 411002, 411003, 411004, 411005, 411006 |

---

## 📊 Location Validation System

### Multi-Level Validation (from `lib/geolocation.ts`)

1. **Pincode Match** (Highest Priority)
   - Checks if delivery pincode exists in supplier's ServiceableAreas
   - ✅ If found → Location is serviceable

2. **City + Distance Match**
   - If same city, calculates distance using Haversine formula
   - ✅ If within deliveryRadius → Location is serviceable
   - ❌ If beyond radius → Shows distance and radius limit

3. **State Match**
   - Ensures delivery is within same state
   - ❌ Different state → Rejected

---

## 🧪 Testing the Feature

### Step 1: Visit Products Page
```
Navigate to: https://veegie.in/products
```

### Step 2: Check Header
- You should see "Deliver to: Select Location" or current city
- Click on it to open location modal

### Step 3: Try GPS Detection
1. Click "Detect My Location"
2. Browser will ask for location permission
3. Should detect your current city/area
4. Check browser console for geocoding details

### Step 4: Manual City Selection
1. Search for "Nagpur" or select from popular cities
2. Click on Nagpur
3. Toast notification: "Delivery location set to Nagpur"
4. Products page should refresh

### Step 5: Verify Filtering
**With Nagpur selected**:
- Should see products from "Fresh Vegetables Hub" only
- Should NOT see products from Mumbai or Pune suppliers

**Change to Mumbai**:
- Click location selector again
- Select Mumbai
- Should see products from "Main Kissan" only

**Change to Pune**:
- Select Pune
- Should see products from "Veegie" only

### Step 6: Check Console Logs
```javascript
// Look for these logs in browser console:
"Fetching products for location: {city: 'Nagpur', ...}"
"Found 1 serviceable suppliers for location: Nagpur"
"Returning 20 products for vendor"
```

---

## 🔧 Scripts

### Seed Supplier Locations
```bash
npx tsx scripts/seed-supplier-locations.ts
```

**What it does**:
- Updates all suppliers with location data
- Assigns cities in round-robin: Nagpur → Mumbai → Pune → Nashik → Amravati → Aurangabad
- Creates 6 ServiceableArea records per supplier
- Sets 10km delivery radius

**Output**:
```
🌍 Starting supplier location data seeding...
Found 3 suppliers in database

📍 Updating Fresh Vegetables Hub...
   Assigning to: Nagpur, Maharashtra - 440001
   Creating 6 serviceable areas...
   ✅ Updated successfully
...
```

---

## 🚀 How It Works (User Flow)

```mermaid
sequenceDiagram
    participant V as Vendor
    participant LS as LocationSelector
    participant LS_Storage as localStorage
    participant API as /api/vendor/products
    participant GEO as Geolocation Service
    participant DB as Database

    V->>LS: Opens products page
    LS->>LS_Storage: Read saved location
    alt No saved location
        LS->>V: Show location modal
        V->>LS: Click "Detect Location"
        LS->>Browser: Request GPS coordinates
        Browser->>LS: Return coordinates
        LS->>Nominatim: Reverse geocode
        Nominatim->>LS: Return city/state/pincode
    else Manual selection
        V->>LS: Select city from list
    end
    LS->>LS_Storage: Save location
    LS->>Window: Dispatch "locationChanged" event

    V->>API: GET /api/vendor/products?city=Nagpur
    API->>GEO: getSuppliersForLocation(Nagpur)
    GEO->>DB: Query suppliers where city=Nagpur
    DB->>GEO: Return [supplier_1]
    GEO->>API: Return [supplier_1]
    API->>DB: Query products where supplierId IN [supplier_1]
    DB->>API: Return products
    API->>V: Show Nagpur products only
```

---

## 📱 User Interface

### Location Modal
```
┌────────────────────────────────────┐
│  Select Delivery Location          │
├────────────────────────────────────┤
│  Choose your delivery location to  │
│  see available products in your    │
│  area                              │
├────────────────────────────────────┤
│  [📍 Detect My Location]           │
├────────────────────────────────────┤
│       Or select manually           │
├────────────────────────────────────┤
│  [🔍 Search city...]               │
├────────────────────────────────────┤
│  📍 Nagpur                         │
│     Maharashtra - 440001           │
├────────────────────────────────────┤
│  📍 Mumbai                         │
│     Maharashtra - 400001           │
├────────────────────────────────────┤
│  📍 Pune                           │
│     Maharashtra - 411001           │
└────────────────────────────────────┘
```

### Header Display
```
┌─────────────────────────────────────────────────┐
│  [LOGO]  📍 Deliver to: Nagpur ▼   [Menu...]   │
└─────────────────────────────────────────────────┘
```

---

## 🔐 Validation Rules

| Check | Validation | Action |
|-------|------------|--------|
| Vendor exists | Must be active vendor | Reject if not found |
| Supplier exists | Must be active & verified | Reject if not found |
| **Location Match** | **Pincode in ServiceableAreas** | ✅ **Allow** |
| **Location Match** | **Same city + within radius** | ✅ **Allow** |
| **Location Match** | **Different city** | ❌ **Reject** |
| Stock availability | Product must be in stock | Reject if out of stock |
| Minimum order value | Meet supplier's minimum | Reject if below |

---

## 🎨 Popular Cities Configuration

```typescript
const POPULAR_CITIES = [
  { city: "Nagpur", state: "Maharashtra", pincode: "440001" },
  { city: "Mumbai", state: "Maharashtra", pincode: "400001" },
  { city: "Pune", state: "Maharashtra", pincode: "411001" },
  { city: "Nashik", state: "Maharashtra", pincode: "422001" },
  { city: "Amravati", state: "Maharashtra", pincode: "444601" },
  { city: "Aurangabad", state: "Maharashtra", pincode: "431001" },
];
```

**To add more cities**: Edit `components/location-selector.tsx` line 26

---

## 🐛 Troubleshooting

### Issue: Products not filtering by location

**Solution**:
1. Check browser console for location data
2. Verify `localStorage.getItem('vendorDeliveryLocation')` has data
3. Check API call includes city parameter
4. Verify suppliers have city field populated

### Issue: GPS detection not working

**Solution**:
1. Ensure HTTPS (required for Geolocation API)
2. Check browser permissions for location access
3. Try manual city selection instead

### Issue: No products showing for a city

**Solution**:
1. Check if any suppliers serve that city:
   ```sql
   SELECT * FROM "Supplier" WHERE city = 'Nagpur';
   ```
2. Run seeding script to add supplier locations
3. Check ServiceableArea table has records for that city

---

## 📚 Related Documentation

- [LOCATION_VALIDATION.md](./LOCATION_VALIDATION.md) - Complete validation architecture
- [lib/geolocation.ts](./lib/geolocation.ts) - Geolocation utilities
- [lib/validation.ts](./lib/validation.ts) - Order validation logic

---

## 🎉 Success Criteria

✅ Vendors can detect their location using GPS
✅ Vendors can manually select a city
✅ Location is saved and persists across sessions
✅ Products are filtered based on selected location
✅ Only serviceable suppliers' products are shown
✅ Changing location instantly refreshes products
✅ Location validation prevents cross-city orders
✅ Similar UX to Zomato/Blinkit location selection

---

**Status**: ✅ **FULLY IMPLEMENTED AND DEPLOYED**

Last Updated: 2025-12-06
