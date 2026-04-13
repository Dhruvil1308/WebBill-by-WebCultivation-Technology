# WebBill — Restaurant OS
**by WebCultivation Technology**

## Stack
- Next.js 14 (App Router)
- Supabase (Auth + Database + Realtime)
- Recharts (Analytics)
- Framer Motion + CSS Animations

## Quick Start

### 1. Setup Supabase
1. Create project at https://supabase.com
2. Run `supabase/migrations/001_initial_schema.sql` in SQL editor
3. Copy project URL and anon key

### 2. Configure env
```bash
cp .env.local.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
```

### 3. Run dev server
```bash
npm run dev
```

Visit http://localhost:3000 → Register your restaurant → Start billing!

## Features
- **Waiter Panel**: Live table status, digital ordering, send to kitchen
- **Kitchen Display (KDS)**: Real-time Kanban board, Pending→Preparing→Ready→Served
- **Billing**: GST-compliant bills, WhatsApp receipts, discount support
- **Menu Management**: Categories, veg/non-veg toggle, availability control
- **Analytics**: Revenue trends, payment mix, avg bill value
- **Inventory**: Stock tracking with low-stock alerts
- **CRM**: Customer history, loyalty points, visit tracking
- **Settings**: Restaurant branding, GST number

## Architecture
```
src/
├── services/          # All API calls here (service-based)
│   ├── supabase.js    # Supabase client
│   ├── authService.js
│   ├── tableService.js
│   ├── orderService.js
│   ├── menuService.js
│   ├── billingService.js
│   ├── customerService.js
│   ├── inventoryService.js
│   └── analyticsService.js
├── context/           # Global state (AppContext)
├── components/        # Reusable UI
└── app/               # Next.js routes
```

## Design System
Neo-Brutalist · Acid Yellow accent (#FFE500) · Space Grotesk + Space Mono + Bebas Neue
