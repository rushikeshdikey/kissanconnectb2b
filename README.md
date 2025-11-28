# 🌾 Kissan B2B Connect

A production-ready B2B marketplace PWA that connects vegetable vendors (restaurants, retailers, hotels) with farmers and mandi suppliers in India.

## 🚀 Tech Stack

### Frontend & PWA
- **Framework**: Next.js 14.2+ (App Router)
- **Language**: TypeScript 5.4+ (strict mode)
- **Styling**: Tailwind CSS 3.4+
- **UI Components**: shadcn/ui (radix-ui primitives)
- **PWA**: next-pwa 5.6+ (Workbox service workers)
- **Forms**: React Hook Form 7.51+
- **Validation**: Zod 3.22+
- **State**: Zustand + React Context
- **Data Fetching**: TanStack Query 5+
- **Icons**: Lucide React

### Backend & Database
- **Runtime**: Node.js 20 LTS
- **API**: Next.js API Routes (serverless)
- **Database**: PostgreSQL 15+
- **ORM**: Prisma 5.13+
- **Auth**: NextAuth.js 4.24+
- **Cache**: Redis (Upstash)
- **Queue**: BullMQ

### Infrastructure
- **Hosting**: Vercel
- **Database**: Supabase (managed PostgreSQL)
- **Storage**: Cloudflare R2
- **Payments**: Razorpay
- **SMS/WhatsApp**: Twilio
- **Maps**: Google Maps API

## 📁 Project Structure

```
kissanconnectb2b/
├── app/                        # Next.js 14 App Router
│   ├── (auth)/                 # Auth routes (login, register)
│   ├── (vendor)/               # Vendor routes (products, cart, orders)
│   ├── (supplier)/             # Supplier routes (dashboard, inventory)
│   ├── (admin)/                # Admin routes
│   ├── api/                    # API routes
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # Homepage
├── components/
│   ├── ui/                     # shadcn/ui components
│   ├── layout/                 # Layout components
│   ├── product/                # Product components
│   ├── cart/                   # Cart components
│   ├── order/                  # Order components
│   └── shared/                 # Shared components
├── lib/
│   ├── db.ts                   # Prisma client
│   ├── utils.ts                # Utility functions
│   ├── constants.ts            # App constants
│   ├── hooks/                  # Custom React hooks
│   ├── services/               # Business logic services
│   └── types/                  # TypeScript type definitions
├── prisma/
│   ├── schema.prisma           # Database schema
│   └── migrations/             # Database migrations
├── public/
│   ├── icons/                  # PWA icons
│   ├── images/                 # Static images
│   └── manifest.json           # PWA manifest
└── package.json
```

## 🛠️ Getting Started

### Prerequisites

- Node.js 20+ LTS
- pnpm (package manager)
- PostgreSQL database (or Supabase account)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd kissanconnectb2b
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```

   Update `.env.local` with your credentials:
   - Database URL (Supabase or local PostgreSQL)
   - NextAuth secret
   - Razorpay keys (test mode)
   - Twilio credentials
   - Other API keys

4. **Set up the database**
   ```bash
   # Generate Prisma client
   pnpm prisma generate

   # Push schema to database
   pnpm prisma db push

   # (Optional) Seed database
   pnpm prisma db seed
   ```

5. **Run the development server**
   ```bash
   pnpm dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📝 Development Scripts

```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
pnpm prisma studio # Open Prisma Studio (database GUI)
```

## 🗄️ Database Schema

The database includes the following models:
- **Users & Auth**: User, Account, Session, VerificationToken
- **Vendors**: Vendor, BusinessType
- **Suppliers**: Supplier, Mandi, SupplierType
- **Products**: Product, Category, Unit, Grade
- **Orders**: Order, OrderItem, OrderStatus, PaymentMethod
- **Notifications**: Notification, NotificationType

See `prisma/schema.prisma` for the complete schema.

## 🔐 Authentication

- Phone number-based authentication (OTP via Twilio)
- NextAuth.js with credentials provider
- OTP stored in Redis with 5-minute expiry
- Role-based access control (Vendor, Supplier, Admin)

## 💳 Payment Integration

- Razorpay for UPI/Card payments
- Net-7 credit terms for verified vendors
- Webhook verification for payment confirmations
- Support for COD, UPI, Card, and Credit payment methods

## 📱 PWA Features

- Installable on Android/iOS
- Offline product catalog caching
- Push notifications
- Service worker with Workbox
- Optimized caching strategies

## 🚢 Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Manual Deployment

```bash
pnpm build
pnpm start
```

## 🎯 Roadmap

### Sprint 1 (Completed) ✅
- [x] Project setup
- [x] Database schema
- [x] TypeScript configuration
- [x] Tailwind CSS setup
- [x] PWA configuration
- [x] Basic folder structure

### Sprint 2 (Next)
- [ ] Authentication (Phone OTP)
- [ ] Vendor registration
- [ ] Login flow
- [ ] Protected routes

### Sprint 3
- [ ] Product catalog
- [ ] Search functionality
- [ ] Product details
- [ ] Category filtering

### Sprint 4
- [ ] Shopping cart
- [ ] Checkout flow
- [ ] Order placement
- [ ] Payment integration

### Sprint 5
- [ ] Supplier dashboard
- [ ] Order management
- [ ] Inventory management
- [ ] Analytics

### Sprint 6
- [ ] Admin dashboard
- [ ] Performance optimization
- [ ] Testing
- [ ] Production deployment

## 📄 License

Proprietary - All rights reserved

## 👥 Team

- Lead Architect & Full-Stack Engineer

## 📞 Support

For questions or issues, please contact the development team.
