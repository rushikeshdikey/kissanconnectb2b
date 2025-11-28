# PROJECT: Kissan B2B Connect - Progressive Web App (PWA)

## OVERVIEW

You are building a production-ready B2B marketplace PWA that connects vegetable vendors (restaurants, retailers, hotels) with farmers/mandi suppliers in India.

**Business Model:**
- Vendors order fresh produce via web app (mobile-optimized)
- Suppliers fulfill orders, delivered next morning (5-8 AM)
- Platform earns 5-8% commission per transaction
- Net-7 credit terms for verified vendors

**Target Users:**
- 2,000 vendors in Year 1 (Pune city)
- 50+ suppliers (mandi traders, farmers)
- Average order: ₹2,500
- 25 orders/vendor/month
- ₹75L monthly GMV

---

## TECH STACK (BATTLE-TESTED, PRODUCTION-PROVEN)

### Frontend & PWA
```json
{
  "framework": "Next.js 14.2+ (App Router - stable)",
  "language": "TypeScript 5.4+ (strict mode)",
  "styling": "Tailwind CSS 3.4+",
  "ui_components": "shadcn/ui (radix-ui primitives)",
  "pwa": "next-pwa 5.6+ (Workbox service workers)",
  "forms": "React Hook Form 7.51+ (most popular)",
  "validation": "Zod 3.22+",
  "state": "React Context + hooks (built-in)",
  "api_client": "TanStack Query 5+ (React Query)",
  "icons": "Lucide React (tree-shakeable)",
  "notifications": "react-hot-toast"
}
```

**Why this stack:**
- Next.js: Used by Vercel, Netflix, Twitch, TikTok, Uber, Hulu
- Tailwind: Used by GitHub, Shopify, NASA, Laravel
- React Hook Form: 40k+ stars, best performance
- TanStack Query: 40k+ stars, industry standard for data fetching
- shadcn/ui: Most popular component library for 2024

### Backend & Database
```json
{
  "runtime": "Node.js 20 LTS",
  "api": "Next.js API Routes (serverless functions)",
  "database": "PostgreSQL 15+",
  "orm": "Prisma 5.13+",
  "auth": "NextAuth.js 4.24+",
  "cache": "Redis (Upstash - serverless)",
  "queue": "BullMQ (Redis-based job queue)",
  "email": "Nodemailer + SendGrid SMTP"
}
```

**Why this stack:**
- PostgreSQL: Most popular open-source DB (Instagram, Spotify, Reddit use it)
- Prisma: 36k+ stars, best TypeScript ORM
- NextAuth: 22k+ stars, most popular Next.js auth library
- BullMQ: Most popular Node.js queue (14k+ stars)

### Infrastructure & Services
```json
{
  "hosting": "Vercel (free tier for MVP, $20/month for scale)",
  "database_host": "Supabase (managed PostgreSQL, free tier)",
  "storage": "Cloudflare R2 (S3-compatible, cheap)",
  "cdn": "Vercel CDN (automatic, global)",
  "monitoring": "Vercel Analytics + Sentry",
  "payments": "Razorpay (India's #1 payment gateway)",
  "sms": "Twilio (most reliable)",
  "whatsapp": "Twilio WhatsApp Business API",
  "maps": "Google Maps API"
}
```

**Why this stack:**
- Vercel: Best Next.js hosting, used by Next.js team itself
- Supabase: 62k+ stars, Postgres-as-a-service, generous free tier
- Cloudflare R2: 90% cheaper than AWS S3
- Razorpay: Handles 60%+ of India's online payments
- Twilio: Most reliable SMS/WhatsApp provider globally

### Development Tools
```json
{
  "package_manager": "pnpm (faster than npm/yarn)",
  "linting": "ESLint + Prettier",
  "testing": "Jest + React Testing Library",
  "ci_cd": "GitHub Actions",
  "code_quality": "Husky (pre-commit hooks)",
  "env_validation": "t3-env (type-safe env variables)"
}
```

---

## PROJECT STRUCTURE
```
kissan-b2b-connect/
├── public/
│   ├── icons/                      # PWA icons (192x192, 512x512)
│   ├── images/                     # Static images
│   ├── manifest.json               # PWA manifest
│   └── sw.js                       # Service worker (auto-generated)
│
├── prisma/
│   ├── schema.prisma               # Database schema
│   ├── seed.ts                     # Seed data script
│   └── migrations/                 # Database migrations
│
├── src/
│   ├── app/                        # Next.js 14 App Router
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   │   └── page.tsx        # Login with phone OTP
│   │   │   ├── register/
│   │   │   │   └── page.tsx        # Vendor registration
│   │   │   └── layout.tsx
│   │   │
│   │   ├── (vendor)/               # Vendor routes (mobile UI)
│   │   │   ├── page.tsx            # Home - Product catalog
│   │   │   ├── products/
│   │   │   │   ├── page.tsx        # Product listing
│   │   │   │   ├── [id]/page.tsx  # Product detail
│   │   │   │   └── search/page.tsx
│   │   │   ├── cart/
│   │   │   │   ├── page.tsx        # Shopping cart
│   │   │   │   └── checkout/page.tsx
│   │   │   ├── orders/
│   │   │   │   ├── page.tsx        # Order history
│   │   │   │   └── [id]/page.tsx  # Order detail & tracking
│   │   │   ├── profile/
│   │   │   │   ├── page.tsx        # Vendor profile
│   │   │   │   └── credit/page.tsx # Credit info
│   │   │   └── layout.tsx
│   │   │
│   │   ├── (supplier)/             # Supplier routes (desktop UI)
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx        # Supplier dashboard
│   │   │   ├── orders/
│   │   │   │   ├── page.tsx        # Order management
│   │   │   │   └── [id]/page.tsx  # Order detail
│   │   │   ├── products/
│   │   │   │   ├── page.tsx        # Product inventory
│   │   │   │   ├── add/page.tsx   # Add product
│   │   │   │   └── [id]/edit/page.tsx
│   │   │   ├── analytics/
│   │   │   │   └── page.tsx        # Sales analytics
│   │   │   └── layout.tsx
│   │   │
│   │   ├── (admin)/                # Admin routes
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── vendors/page.tsx
│   │   │   ├── suppliers/page.tsx
│   │   │   ├── orders/page.tsx
│   │   │   └── layout.tsx
│   │   │
│   │   ├── api/                    # API Routes
│   │   │   ├── auth/
│   │   │   │   ├── [...nextauth]/route.ts  # NextAuth handler
│   │   │   │   ├── send-otp/route.ts
│   │   │   │   └── verify-otp/route.ts
│   │   │   ├── products/
│   │   │   │   ├── route.ts                # GET /api/products
│   │   │   │   ├── [id]/route.ts           # GET /api/products/:id
│   │   │   │   └── search/route.ts
│   │   │   ├── cart/
│   │   │   │   ├── route.ts                # GET /api/cart
│   │   │   │   └── items/route.ts          # POST /api/cart/items
│   │   │   ├── orders/
│   │   │   │   ├── route.ts                # GET, POST /api/orders
│   │   │   │   ├── [id]/route.ts
│   │   │   │   └── [id]/cancel/route.ts
│   │   │   ├── payments/
│   │   │   │   ├── create/route.ts         # Create Razorpay order
│   │   │   │   ├── verify/route.ts         # Verify payment
│   │   │   │   └── webhook/route.ts        # Razorpay webhook
│   │   │   ├── vendor/
│   │   │   │   ├── profile/route.ts
│   │   │   │   └── credit/route.ts
│   │   │   ├── supplier/
│   │   │   │   ├── orders/route.ts
│   │   │   │   ├── products/route.ts
│   │   │   │   └── analytics/route.ts
│   │   │   └── admin/
│   │   │       ├── stats/route.ts
│   │   │       └── reports/route.ts
│   │   │
│   │   ├── layout.tsx              # Root layout
│   │   ├── globals.css             # Global styles + Tailwind
│   │   └── providers.tsx           # Context providers
│   │
│   ├── components/
│   │   ├── ui/                     # shadcn/ui components
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── select.tsx
│   │   │   ├── toast.tsx
│   │   │   └── ...
│   │   ├── layout/
│   │   │   ├── header.tsx
│   │   │   ├── mobile-nav.tsx
│   │   │   ├── sidebar.tsx
│   │   │   └── footer.tsx
│   │   ├── product/
│   │   │   ├── product-card.tsx
│   │   │   ├── product-grid.tsx
│   │   │   ├── product-filters.tsx
│   │   │   └── product-search.tsx
│   │   ├── cart/
│   │   │   ├── cart-item.tsx
│   │   │   ├── cart-summary.tsx
│   │   │   └── checkout-form.tsx
│   │   ├── order/
│   │   │   ├── order-card.tsx
│   │   │   ├── order-status.tsx
│   │   │   └── order-timeline.tsx
│   │   ├── forms/
│   │   │   ├── login-form.tsx
│   │   │   ├── register-form.tsx
│   │   │   └── address-form.tsx
│   │   └── shared/
│   │       ├── loading-spinner.tsx
│   │       ├── error-boundary.tsx
│   │       ├── image-upload.tsx
│   │       └── pwa-install-prompt.tsx
│   │
│   ├── lib/
│   │   ├── db.ts                   # Prisma client singleton
│   │   ├── auth.ts                 # NextAuth configuration
│   │   ├── api-client.ts           # Fetch wrapper with auth
│   │   ├── utils.ts                # Utility functions
│   │   ├── validations.ts          # Zod schemas
│   │   ├── constants.ts            # App constants
│   │   ├── hooks/
│   │   │   ├── use-cart.ts         # Cart hook
│   │   │   ├── use-products.ts     # Products hook (TanStack Query)
│   │   │   ├── use-orders.ts       # Orders hook
│   │   │   └── use-auth.ts         # Auth hook
│   │   ├── services/
│   │   │   ├── product.service.ts
│   │   │   ├── order.service.ts
│   │   │   ├── payment.service.ts
│   │   │   ├── sms.service.ts
│   │   │   └── whatsapp.service.ts
│   │   └── types/
│   │       ├── index.ts
│   │       ├── product.ts
│   │       ├── order.ts
│   │       └── vendor.ts
│   │
│   └── styles/
│       └── globals.css
│
├── .env.example                    # Environment variables template
├── .env.local                      # Local environment (gitignored)
├── .eslintrc.json
├── .gitignore
├── .prettierrc
├── next.config.js                  # Next.js config (with PWA)
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── pnpm-lock.yaml
└── README.md
```

---

## DATABASE SCHEMA (Prisma)
```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ==================== USERS & AUTH ====================

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String?   @unique
  emailVerified DateTime?
  image         String?
  phone         String?   @unique
  phoneVerified DateTime?
  password      String?
  role          UserRole  @default(VENDOR)

  accounts Account[]
  sessions Session[]
  vendor   Vendor?
  supplier Supplier?

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([phone])
  @@index([email])
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}

enum UserRole {
  VENDOR
  SUPPLIER
  ADMIN
}

// ==================== VENDORS ====================

model Vendor {
  id           String       @id @default(cuid())
  userId       String       @unique
  user         User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  businessName String
  businessType BusinessType
  gstNumber    String?
  
  // Address (JSON for flexibility)
  address      Json         // {street, area, city, state, pincode, lat, lng}
  
  // Credit Profile
  creditLimit  Int          @default(0)
  creditUsed   Int          @default(0)
  creditDays   Int          @default(7)
  creditScore  Int          @default(50)
  
  // Status
  isVerified   Boolean      @default(false)
  isActive     Boolean      @default(true)
  
  // Preferences
  language     String       @default("hi")
  
  // Relations
  orders       Order[]
  
  createdAt    DateTime     @default(now())
  updatedAt    DateTime     @updatedAt
  
  @@index([businessType])
  @@index([isActive])
}

enum BusinessType {
  RESTAURANT
  RETAIL_SHOP
  HOTEL
  CATERER
  MESS
  OTHER
}

// ==================== SUPPLIERS ====================

model Supplier {
  id           String       @id @default(cuid())
  userId       String       @unique
  user         User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  businessName String
  type         SupplierType
  gstNumber    String?
  fssaiNumber  String?
  
  // Location
  mandiId      String?
  mandi        Mandi?       @relation(fields: [mandiId], references: [id])
  address      Json
  
  // Service Terms
  deliveryRadius Int        @default(10) // km
  minOrderValue  Int        @default(500) // ₹
  
  // Status
  isVerified   Boolean      @default(false)
  isActive     Boolean      @default(true)
  
  // Relations
  products     Product[]
  orders       Order[]
  
  createdAt    DateTime     @default(now())
  updatedAt    DateTime     @updatedAt
  
  @@index([type])
  @@index([mandiId])
  @@index([isActive])
}

enum SupplierType {
  FARMER
  MANDI_TRADER
  WHOLESALER
}

model Mandi {
  id        String     @id @default(cuid())
  name      String
  city      String
  state     String
  location  Json       // {lat, lng, address}
  
  suppliers Supplier[]
  
  createdAt DateTime   @default(now())
  
  @@index([city])
}

// ==================== PRODUCTS ====================

model Category {
  id          String    @id @default(cuid())
  name        String
  nameHindi   String
  slug        String    @unique
  description String?
  image       String?
  sortOrder   Int       @default(0)
  isActive    Boolean   @default(true)
  
  products    Product[]
  
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  
  @@index([sortOrder])
  @@index([isActive])
}

model Product {
  id            String   @id @default(cuid())
  
  // Basic Info
  name          String
  nameHindi     String
  nameLocal     String?
  slug          String
  description   String?  @db.Text
  
  // Category
  categoryId    String
  category      Category @relation(fields: [categoryId], references: [id])
  
  // Images
  image         String   // Primary image
  images        String[] // Additional images
  
  // Pricing
  basePrice     Int      // Price in paise (₹40.00 = 4000)
  unit          Unit     @default(KG)
  minimumOrder  Int      @default(1)
  
  // Inventory
  stockQuantity Int      @default(0)
  isInStock     Boolean  @default(true)
  
  // Quality
  grade         Grade?
  origin        String?  // "Nashik", "Bangalore"
  
  // Supplier
  supplierId    String
  supplier      Supplier @relation(fields: [supplierId], references: [id], onDelete: Cascade)
  
  // SEO & Search
  searchTerms   String[] // ["tomato", "tamatar", "टमाटर"]
  
  // Relations
  orderItems    OrderItem[]
  
  // Status
  isActive      Boolean  @default(true)
  
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  @@index([categoryId])
  @@index([supplierId])
  @@index([slug])
  @@index([isInStock])
  @@index([isActive])
}

enum Unit {
  KG
  GRAM
  DOZEN
  PIECE
  BOX
  BUNDLE
}

enum Grade {
  A // Premium
  B // Standard
  C // Economy
}

// ==================== ORDERS ====================

model Order {
  id              String        @id @default(cuid())
  orderNumber     String        @unique // "KBC240001"
  
  // Parties
  vendorId        String
  vendor          Vendor        @relation(fields: [vendorId], references: [id])
  supplierId      String
  supplier        Supplier      @relation(fields: [supplierId], references: [id])
  
  // Items
  items           OrderItem[]
  
  // Pricing (in paise)
  subtotal        Int
  deliveryFee     Int           @default(0)
  discount        Int           @default(0)
  tax             Int           @default(0)
  total           Int
  
  // Delivery
  deliveryAddress Json
  deliverySlot    DateTime      // Scheduled delivery time
  deliveryNotes   String?
  
  // Status
  status          OrderStatus   @default(PENDING)
  
  // Payment
  paymentMethod   PaymentMethod
  paymentStatus   PaymentStatus @default(PENDING)
  paidAt          DateTime?
  dueDate         DateTime?     // For credit orders
  razorpayOrderId String?
  razorpayPaymentId String?
  
  // Fulfillment
  confirmedAt     DateTime?
  packedAt        DateTime?
  dispatchedAt    DateTime?
  deliveredAt     DateTime?
  deliveryProof   String?       // Photo URL
  
  // Feedback
  rating          Int?          // 1-5
  feedback        String?       @db.Text
  hasIssue        Boolean       @default(false)
  issueDetails    String?       @db.Text
  
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt
  
  @@index([vendorId])
  @@index([supplierId])
  @@index([status])
  @@index([paymentStatus])
  @@index([deliverySlot])
  @@index([createdAt])
}

model OrderItem {
  id           String  @id @default(cuid())
  
  orderId      String
  order        Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  
  productId    String
  product      Product @relation(fields: [productId], references: [id])
  
  quantity     Int
  unit         Unit
  pricePerUnit Int     // Locked at order time (in paise)
  discount     Int     @default(0)
  total        Int     // quantity * pricePerUnit - discount
  
  // Quality Issues
  hasIssue     Boolean @default(false)
  issueType    String?
  
  @@index([orderId])
  @@index([productId])
}

enum OrderStatus {
  PENDING
  CONFIRMED
  PACKED
  DISPATCHED
  DELIVERED
  COMPLETED
  CANCELLED
}

enum PaymentMethod {
  COD
  UPI
  CARD
  CREDIT // Net-7/15/30
}

enum PaymentStatus {
  PENDING
  PAID
  FAILED
  OVERDUE
}

// ==================== NOTIFICATIONS ====================

model Notification {
  id        String   @id @default(cuid())
  userId    String
  title     String
  message   String   @db.Text
  type      NotificationType
  data      Json?    // Additional data
  isRead    Boolean  @default(false)
  
  createdAt DateTime @default(now())
  
  @@index([userId, isRead])
  @@index([createdAt])
}

enum NotificationType {
  ORDER_PLACED
  ORDER_CONFIRMED
  ORDER_DELIVERED
  PAYMENT_REMINDER
  PAYMENT_RECEIVED
  CREDIT_APPROVED
  LOW_STOCK
  PRICE_CHANGE
}
```

---

## ENVIRONMENT VARIABLES

Create `.env.local`:
```bash
# Database (Supabase)
DATABASE_URL="postgresql://postgres:[password]@[host]:5432/postgres"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here-min-32-chars"

# Razorpay
RAZORPAY_KEY_ID="rzp_test_xxxxx"
RAZORPAY_KEY_SECRET="your_secret_here"

# Twilio (SMS & WhatsApp)
TWILIO_ACCOUNT_SID="ACxxxxx"
TWILIO_AUTH_TOKEN="your_auth_token"
TWILIO_PHONE_NUMBER="+1234567890"
TWILIO_WHATSAPP_NUMBER="whatsapp:+1234567890"

# Google Maps
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="AIzaxxxxx"

# Cloudflare R2 (S3-compatible storage)
R2_ACCOUNT_ID="your_account_id"
R2_ACCESS_KEY_ID="your_access_key"
R2_SECRET_ACCESS_KEY="your_secret_key"
R2_BUCKET_NAME="kissan-b2b-images"
R2_PUBLIC_URL="https://your-bucket.r2.cloudflarestorage.com"

# Redis (Upstash)
REDIS_URL="redis://default:[password]@[host]:6379"

# Sentry (Error Tracking)
NEXT_PUBLIC_SENTRY_DSN="https://xxxxx@sentry.io/xxxxx"

# App Config
NEXT_PUBLIC_APP_NAME="Kissan B2B Connect"
NEXT_PUBLIC_APP_URL="https://kissanb2b.com"
```

---

## PWA CONFIGURATION

### `next.config.js`
```javascript
/** @type {import('next').NextConfig} */
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/fonts\.(?:gstatic)\.com\/.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'google-fonts-webfonts',
        expiration: {
          maxEntries: 4,
          maxAgeSeconds: 365 * 24 * 60 * 60 // 1 year
        }
      }
    },
    {
      urlPattern: /^https:\/\/fonts\.(?:googleapis)\.com\/.*/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'google-fonts-stylesheets',
        expiration: {
          maxEntries: 4,
          maxAgeSeconds: 7 * 24 * 60 * 60 // 1 week
        }
      }
    },
    {
      urlPattern: /\.(?:eot|otf|ttc|ttf|woff|woff2|font.css)$/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'static-font-assets',
        expiration: {
          maxEntries: 4,
          maxAgeSeconds: 7 * 24 * 60 * 60 // 1 week
        }
      }
    },
    {
      urlPattern: /\.(?:jpg|jpeg|gif|png|svg|ico|webp)$/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'static-image-assets',
        expiration: {
          maxEntries: 64,
          maxAgeSeconds: 24 * 60 * 60 // 1 day
        }
      }
    },
    {
      urlPattern: /\/_next\/image\?url=.+$/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'next-image',
        expiration: {
          maxEntries: 64,
          maxAgeSeconds: 24 * 60 * 60 // 1 day
        }
      }
    },
    {
      urlPattern: /\.(?:mp3|wav|ogg)$/i,
      handler: 'CacheFirst',
      options: {
        rangeRequests: true,
        cacheName: 'static-audio-assets',
        expiration: {
          maxEntries: 32,
          maxAgeSeconds: 24 * 60 * 60 // 1 day
        }
      }
    },
    {
      urlPattern: /\.(?:mp4)$/i,
      handler: 'CacheFirst',
      options: {
        rangeRequests: true,
        cacheName: 'static-video-assets',
        expiration: {
          maxEntries: 32,
          maxAgeSeconds: 24 * 60 * 60 // 1 day
        }
      }
    },
    {
      urlPattern: /\.(?:js)$/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'static-js-assets',
        expiration: {
          maxEntries: 32,
          maxAgeSeconds: 24 * 60 * 60 // 1 day
        }
      }
    },
    {
      urlPattern: /\.(?:css|less)$/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'static-style-assets',
        expiration: {
          maxEntries: 32,
          maxAgeSeconds: 24 * 60 * 60 // 1 day
        }
      }
    },
    {
      urlPattern: /\/_next\/data\/.+\/.+\.json$/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'next-data',
        expiration: {
          maxEntries: 32,
          maxAgeSeconds: 24 * 60 * 60 // 1 day
        }
      }
    },
    {
      urlPattern: /\/api\/products/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'api-products',
        expiration: {
          maxEntries: 32,
          maxAgeSeconds: 5 * 60 // 5 minutes
        },
        networkTimeoutSeconds: 10
      }
    },
    {
      urlPattern: /\.(?:json|xml|csv)$/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'static-data-assets',
        expiration: {
          maxEntries: 32,
          maxAgeSeconds: 24 * 60 * 60 // 1 day
        }
      }
    },
    {
      urlPattern: /.*/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'others',
        expiration: {
          maxEntries: 32,
          maxAgeSeconds: 24 * 60 * 60 // 1 day
        },
        networkTimeoutSeconds: 10
      }
    }
  ]
});

const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    domains: [
      'your-bucket.r2.cloudflarestorage.com',
      'lh3.googleusercontent.com'
    ],
    formats: ['image/avif', 'image/webp']
  },
  // Disable source maps in production for smaller bundles
  productionBrowserSourceMaps: false
};

module.exports = withPWA(nextConfig);
```

### `public/manifest.json`
```json
{
  "name": "Kissan B2B Connect",
  "short_name": "Kissan B2B",
  "description": "B2B Marketplace for Fresh Produce",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#2D5016",
  "orientation": "portrait",
  "icons": [
    {
      "src": "/icons/icon-72x72.png",
      "sizes": "72x72",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-96x96.png",
      "sizes": "96x96",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-128x128.png",
      "sizes": "128x128",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-144x144.png",
      "sizes": "144x144",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-152x152.png",
      "sizes": "152x152",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-384x384.png",
      "sizes": "384x384",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ],
  "categories": ["business", "shopping"],
  "screenshots": [
    {
      "src": "/screenshots/home.png",
      "sizes": "540x720",
      "type": "image/png",
      "form_factor": "narrow"
    }
  ]
}
```

---

## DEVELOPMENT SPRINTS (8 Weeks to MVP)

### SPRINT 1 (Week 1-2): Foundation & Auth

**Goal:** Project setup, authentication, and basic layout

**Tasks:**
1. [ ] Initialize Next.js project with TypeScript
2. [ ] Install dependencies (Prisma, NextAuth, Tailwind, shadcn/ui)
3. [ ] Set up Prisma schema and database connection
4. [ ] Configure NextAuth with credentials provider (phone OTP)
5. [ ] Create database schema and run migrations
6. [ ] Implement login flow (send OTP, verify OTP)
7. [ ] Create vendor registration form
8. [ ] Set up basic layouts (vendor, supplier, admin)
9. [ ] Configure PWA (next-pwa)
10. [ ] Set up Tailwind and shadcn/ui components

**Deliverables:**
- Working authentication (phone OTP)
- Vendor can register and login
- Basic mobile-responsive layout
- PWA manifest and service worker configured

**Acceptance Criteria:**
- OTP sent via Twilio within 10 seconds
- Login persists across page refreshes
- Mobile layout works on 360px width screens
- PWA installable on Android/iOS

---

### SPRINT 2 (Week 3-4): Product Catalog

**Goal:** Browse and search products

**Tasks:**
1. [ ] Seed database with categories and products
2. [ ] Create product listing API (GET /api/products)
3. [ ] Implement product search API (GET /api/products/search)
4. [ ] Build product card component
5. [ ] Build product grid with infinite scroll
6. [ ] Create product detail page
7. [ ] Implement category filtering
8. [ ] Add search bar with debouncing
9. [ ] Implement image optimization (Next.js Image)
10. [ ] Add loading states and error handling

**Deliverables:**
- Vendor can browse products by category
- Search works in English and Hindi
- Product images load fast
- Pagination/infinite scroll works

**Acceptance Criteria:**
- Product listing loads in <2 seconds
- Search returns results in <500ms
- Images are optimized and lazy-loaded
- Mobile UI is smooth (60fps scrolling)

---

### SPRINT 3 (Week 5-6): Cart & Checkout

**Goal:** Add to cart and place orders

**Tasks:**
1. [ ] Build cart state management (React Context)
2. [ ] Create cart UI (add, remove, update quantity)
3. [ ] Implement cart persistence (localStorage + DB)
4. [ ] Build checkout page (delivery address, slot selection)
5. [ ] Integrate Google Maps for address autocomplete
6. [ ] Create order placement API (POST /api/orders)
7. [ ] Implement order confirmation page
8. [ ] Send order confirmation SMS/WhatsApp
9. [ ] Add order summary component
10. [ ] Handle edge cases (out of stock, minimum order)

**Deliverables:**
- Vendor can add products to cart
- Cart persists across sessions
- Vendor can place order
- Order confirmation sent via SMS

**Acceptance Criteria:**
- Cart updates instantly (optimistic UI)
- Order placement takes <3 seconds
- SMS sent within 30 seconds
- Handles network failures gracefully

---

### SPRINT 4 (Week 7-8): Payments & Orders

**Goal:** Payment integration and order management

**Tasks:**
1. [ ] Integrate Razorpay (create order, verify payment)
2. [ ] Implement payment webhook handler
3. [ ] Build order history page
4. [ ] Create order detail page with tracking
5. [ ] Implement order status timeline UI
6. [ ] Add order cancellation (if status = PENDING)
7. [ ] Implement credit eligibility check
8. [ ] Build supplier order management dashboard
9. [ ] Create order status update APIs
10. [ ] Add push notifications (Web Push API)

**Deliverables:**
- Vendor can pay via UPI/cards (Razorpay)
- Credit offered to eligible vendors
- Vendor can view order history
- Supplier can accept/reject orders

**Acceptance Criteria:**
- Payment completes in <10 seconds
- Order updates in real-time (no refresh needed)
- Credit limit calculated correctly
- Push notifications work on mobile

---

### SPRINT 5 (Week 9-10): Supplier Dashboard

**Goal:** Supplier can manage inventory and orders

**Tasks:**
1. [ ] Build supplier dashboard (revenue, orders)
2. [ ] Create product inventory management UI
3. [ ] Implement add/edit product forms
4. [ ] Add image upload (Cloudflare R2)
5. [ ] Build order fulfillment workflow
6. [ ] Create sales analytics charts (Recharts)
7. [ ] Implement bulk order actions
8. [ ] Add low stock alerts
9. [ ] Build supplier profile page
10. [ ] Create payout request feature

**Deliverables:**
- Supplier can add/edit products
- Supplier can manage orders
- Analytics dashboard shows revenue trends
- Image upload works

**Acceptance Criteria:**
- Product updates reflect immediately
- Charts load in <2 seconds
- Image upload supports 10MB files
- Mobile-friendly supplier dashboard

---

### SPRINT 6 (Week 11-12): Polish & Launch

**Goal:** Optimize, test, and deploy

**Tasks:**
1. [ ] Performance optimization (bundle size, lighthouse)
2. [ ] Add offline mode (cache products for offline viewing)
3. [ ] Implement error tracking (Sentry)
4. [ ] Add analytics (Vercel Analytics)
5. [ ] Build admin dashboard (stats, reports)
6. [ ] Create FAQ and help pages
7. [ ] Add rate limiting to APIs
8. [ ] Implement automated testing (Jest)
9. [ ] Security audit (SQL injection, XSS)
10. [ ] Deploy to Vercel production

**Deliverables:**
- PWA installable and works offline
- Lighthouse score >90 (performance, accessibility, PWA)
- Admin can view platform metrics
- Production deployment

**Acceptance Criteria:**
- App size <5MB
- Time to Interactive <3 seconds
- No critical security vulnerabilities
- 99.9% uptime on Vercel

---

## CORE FEATURES IMPLEMENTATION

### 1. Authentication (NextAuth)
```typescript
// src/lib/auth.ts
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        phone: { label: "Phone", type: "text" },
        otp: { label: "OTP", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.phone || !credentials?.otp) {
          throw new Error("Missing credentials");
        }

        // Verify OTP (stored in Redis with 5 min expiry)
        const storedOTP = await redis.get(`otp:${credentials.phone}`);
        
        if (!storedOTP || storedOTP !== credentials.otp) {
          throw new Error("Invalid OTP");
        }

        // Find or create user
        let user = await prisma.user.findUnique({
          where: { phone: credentials.phone },
          include: { vendor: true, supplier: true },
        });

        if (!user) {
          user = await prisma.user.create({
            data: {
              phone: credentials.phone,
              phoneVerified: new Date(),
              role: "VENDOR",
            },
          });
        }

        // Delete OTP after successful verification
        await redis.del(`otp:${credentials.phone}`);

        return {
          id: user.id,
          phone: user.phone,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
};
```
```typescript
// src/app/api/auth/send-otp/route.ts
import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { sendSMS } from "@/lib/services/sms.service";

export async function POST(req: NextRequest) {
  try {
    const { phone } = await req.json();

    // Validate phone number
    if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
      return NextResponse.json(
        { error: "Invalid phone number" },
        { status: 400 }
      );
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store OTP in Redis (5 min expiry)
    await redis.setex(`otp:${phone}`, 300, otp);

    // Send OTP via Twilio
    await sendSMS(phone, `Your Kissan B2B OTP is: ${otp}. Valid for 5 minutes.`);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Send OTP error:", error);
    return NextResponse.json(
      { error: "Failed to send OTP" },
      { status: 500 }
    );
  }
}
```

---

### 2. Product Listing with Search
```typescript
// src/app/api/products/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const skip = (page - 1) * limit;

  try {
    const where: any = {
      isActive: true,
      isInStock: true,
    };

    if (category) {
      where.category = { slug: category };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { nameHindi: { contains: search, mode: "insensitive" } },
        { searchTerms: { has: search.toLowerCase() } },
      ];
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: true,
          supplier: {
            select: {
              businessName: true,
              mandi: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get products error:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}
```

---

### 3. Cart Management (Client-side)
```typescript
// src/lib/hooks/use-cart.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CartItem {
  productId: string;
  name: string;
  image: string;
  pricePerUnit: number;
  unit: string;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (item) =>
        set((state) => {
          const exists = state.items.find((i) => i.productId === item.productId);
          if (exists) {
            return {
              items: state.items.map((i) =>
                i.productId === item.productId
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i
              ),
            };
          }
          return { items: [...state.items, item] };
        }),

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        })),

      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId ? { ...i, quantity } : i
          ),
        })),

      clearCart: () => set({ items: [] }),

      getTotal: () =>
        get().items.reduce((sum, item) => sum + item.pricePerUnit * item.quantity, 0),

      getItemCount: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    {
      name: "cart-storage",
    }
  )
);
```

---

### 4. Order Placement
```typescript
// src/app/api/orders/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sendWhatsApp } from "@/lib/services/whatsapp.service";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { items, deliveryAddress, deliverySlot, paymentMethod } = await req.json();

    // Get vendor
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.user.id },
    });

    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    // Calculate totals
    const subtotal = items.reduce(
      (sum: number, item: any) => sum + item.pricePerUnit * item.quantity,
      0
    );
    const deliveryFee = subtotal >= 200000 ? 0 : 3000; // Free above ₹2000
    const total = subtotal + deliveryFee;

    // Check credit limit if payment method is CREDIT
    if (paymentMethod === "CREDIT") {
      const availableCredit = vendor.creditLimit - vendor.creditUsed;
      if (total > availableCredit) {
        return NextResponse.json(
          { error: "Insufficient credit limit" },
          { status: 400 }
        );
      }
    }

    // Generate order number
    const orderCount = await prisma.order.count();
    const orderNumber = `KBC${String(orderCount + 1).padStart(6, "0")}`;

    // Get supplier (for now, assume first item's supplier)
    const firstProduct = await prisma.product.findUnique({
      where: { id: items[0].productId },
      include: { supplier: true },
    });

    if (!firstProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Create order
    const order = await prisma.order.create({
      data: {
        orderNumber,
        vendorId: vendor.id,
        supplierId: firstProduct.supplierId,
        subtotal,
        deliveryFee,
        total,
        deliveryAddress,
        deliverySlot: new Date(deliverySlot),
        paymentMethod,
        status: "PENDING",
        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            unit: item.unit,
            pricePerUnit: item.pricePerUnit,
            total: item.pricePerUnit * item.quantity,
          })),
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        vendor: {
          include: {
            user: true,
          },
        },
        supplier: {
          include: {
            user: true,
          },
        },
      },
    });

    // Update credit used if payment method is CREDIT
    if (paymentMethod === "CREDIT") {
      await prisma.vendor.update({
        where: { id: vendor.id },
        data: {
          creditUsed: { increment: total },
        },
      });
    }

    // Send notifications
    await Promise.all([
      sendWhatsApp(
        order.vendor.user.phone!,
        `Order ${orderNumber} placed successfully! Total: ₹${(total / 100).toFixed(2)}. Delivery: ${new Date(deliverySlot).toLocaleString("en-IN")}`
      ),
      sendWhatsApp(
        order.supplier.user.phone!,
        `New order ${orderNumber} received! Total: ₹${(total / 100).toFixed(2)}. Please confirm.`
      ),
    ]);

    return NextResponse.json({ order });
  } catch (error) {
    console.error("Create order error:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}
```

---

### 5. Razorpay Integration
```typescript
// src/app/api/payments/create/route.ts
import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { orderId } = await req.json();

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { vendor: { include: { user: true } } },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: order.total, // Amount in paise
      currency: "INR",
      receipt: order.orderNumber,
      notes: {
        orderId: order.id,
        vendorPhone: order.vendor.user.phone,
      },
    });

    // Update order with Razorpay order ID
    await prisma.order.update({
      where: { id: orderId },
      data: { razorpayOrderId: razorpayOrder.id },
    });

    return NextResponse.json({
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Create payment error:", error);
    return NextResponse.json(
      { error: "Failed to create payment" },
      { status: 500 }
    );
  }
}
```
```typescript
// src/app/api/payments/verify/route.ts
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = await req.json();

    // Verify signature
    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(sign)
      .digest("hex");

    if (razorpay_signature !== expectedSign) {
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 400 }
      );
    }

    // Update order
    const order = await prisma.order.update({
      where: { razorpayOrderId: razorpay_order_id },
      data: {
        razorpayPaymentId: razorpay_payment_id,
        paymentStatus: "PAID",
        paidAt: new Date(),
        status: "CONFIRMED",
      },
    });

    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error("Verify payment error:", error);
    return NextResponse.json(
      { error: "Failed to verify payment" },
      { status: 500 }
    );
  }
}
```

---

## DEPLOYMENT INSTRUCTIONS

### 1. Supabase Setup
```bash
# 1. Create Supabase project at supabase.com
# 2. Get connection string from Settings > Database
# 3. Add to .env.local:
DATABASE_URL="postgresql://postgres:[password]@[host]:5432/postgres"
```

### 2. Prisma Migration
```bash
# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# (Optional) Create migration
npx prisma migrate dev --name init

# Seed database
npx prisma db seed
```

### 3. Vercel Deployment
```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# For production
vercel --prod
```

**Environment Variables on Vercel:**
- Add all env vars from `.env.local` to Vercel dashboard
- Settings > Environment Variables

### 4. Domain Setup (Optional)
```bash
# Add custom domain in Vercel dashboard
# Settings > Domains > Add Domain

# Update NEXTAUTH_URL to your domain
NEXTAUTH_URL="https://kissanb2b.com"
```

---

## TESTING CHECKLIST

### Manual Testing (Before Launch)

**Authentication:**
- [ ] OTP sent within 10 seconds
- [ ] OTP verification works
- [ ] Login persists across page refreshes
- [ ] Logout works

**Product Catalog:**
- [ ] Products load on homepage
- [ ] Search works (Hindi + English)
- [ ] Category filtering works
- [ ] Product detail page loads
- [ ] Images are optimized

**Cart & Checkout:**
- [ ] Add to cart works
- [ ] Cart persists across sessions
- [ ] Quantity update works
- [ ] Remove from cart works
- [ ] Checkout flow completes

**Orders:**
- [ ] Order placement works
- [ ] Order confirmation SMS sent
- [ ] Order appears in history
- [ ] Order status updates work
- [ ] Order cancellation works

**Payments:**
- [ ] Razorpay payment works (UPI, cards)
- [ ] Payment verification works
- [ ] Credit eligibility check works
- [ ] Payment history shows correctly

**PWA:**
- [ ] Installable on Android/iOS
- [ ] Works offline (cached catalog)
- [ ] Push notifications work
- [ ] Icons display correctly

**Performance:**
- [ ] Lighthouse score >90 (all categories)
- [ ] Time to Interactive <3 seconds
- [ ] App size <5MB
- [ ] Works on 3G network

---

## SUCCESS METRICS

### Technical KPIs (Month 1)
- Site uptime: 99.9%
- API response time: <500ms (p95)
- Page load time: <3 seconds
- App crash rate: <0.1%
- Lighthouse score: >90

### Business KPIs (Month 3)
- 50 active vendors
- 10 orders/vendor/month
- Average order value: ₹2,500
- Gross merchandise value: ₹12.5L/month
- Commission revenue: ₹75k/month

---

## YOUR FIRST TASK

Initialize the project following these steps:

1. **Create Next.js project:**
```bash
npx create-next-app@latest kissan-b2b-connect --typescript --tailwind --app
cd kissan-b2b-connect
```

2. **Install dependencies:**
```bash
pnpm install prisma @prisma/client next-auth @next-auth/prisma-adapter bcryptjs razorpay twilio ioredis zod react-hook-form @hookform/resolvers @tanstack/react-query next-pwa zustand lucide-react react-hot-toast
pnpm install -D @types/bcryptjs @types/node prisma
```

3. **Initialize Prisma:**
```bash
npx prisma init
```

4. **Copy Prisma schema** (from earlier in this document)

5. **Set up environment variables** (`.env.local`)

6. **Install shadcn/ui:**
```bash
npx shadcn-ui@latest init
npx shadcn-ui@latest add button input card dialog select toast
```

7. **Configure next-pwa** (update `next.config.js`)

8. **Start development:**
```bash
pnpm dev
```

---

## CRITICAL REMINDERS

1. **TypeScript strict mode:** No `any` types allowed
2. **Mobile-first:** Design for 360px width screens first
3. **Performance:** Bundle size matters (<5MB)
4. **Security:** Validate all inputs, sanitize all outputs
5. **Accessibility:** WCAG AA compliance
6. **SEO:** Meta tags on all pages
7. **Error handling:** Never crash, always show user-friendly errors
8. **Loading states:** Show skeletons while loading
9. **Offline:** Cache products for offline viewing
10. **Testing:** Test on real Android devices (mid-range)

---

**NOW START BUILDING! Begin with authentication flow (login, OTP verification, registration). Show me the code for login page and OTP verification API.**
