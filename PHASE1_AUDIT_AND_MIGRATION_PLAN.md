# ONDEMAND24 — PHASE 1 CODEBASE AUDIT & DATABASE MIGRATION PLAN

## 1. EXECUTIVE SUMMARY

The existing Ondemand24 platform is a mature Laravel + Next.js marketplace originally built as a beauty salon / service booking platform. It is **not** a blank slate — it has a full booking engine, vendor/shop system, payment providers (18), WhatsApp notifications, location hierarchy (Region→Country→City→Area), role-based access (Spatie), and a multi-step booking flow. The transformation to a Spa / Masseuse / Taxi marketplace can reuse ~85% of the existing architecture. Only the category taxonomy, provider-type modeling, homepage, and dashboards need significant rework.

---

## 2. BACKEND AUDIT (LARAVEL)

### 2.1 Core architecture (reusable as-is)
| Component | File(s) | Reuse verdict |
|-----------|---------|---------------|
| Auth (phone/email OTP, Sanctum, social login) | `app/Http/Controllers/API/v1/Auth/` | ✅ Reuse — works for all 3 provider types |
| Roles/Permissions (Spatie) | `config/auth.php`, `config/permission.php` | ✅ Reuse — roles: user(1), seller(11), master(22), deliveryman(13), admin(99) |
| Booking engine (calculate, create, status, times, extras, coupons, reviews) | `app/Models/Booking.php`, `app/Services/BookingService/`, `app/Repositories/BookingRepository/`, `app/Http/Controllers/API/v1/Dashboard/*/BookingController.php` | ✅ Reuse — extend for spa/masseuse appointments + taxi rides |
| Payments (18 providers, Transaction morphTo, Wallet) | `app/Models/Payment.php`, `Transaction.php`, `Wallet.php`, `app/Services/PaymentService/`, `app/Http/Controllers/API/v1/Dashboard/Payment/` | ✅ Reuse — unchanged |
| WhatsApp notifications (Meta Graph, templates, logs, opt-in/out) | `app/Services/WhatsAppService/`, `app/Models/WhatsappNotificationPreference.php`, `WhatsappNotificationLog.php`, `app/Http/Controllers/API/v1/Rest/WhatsappWebhookController.php` | ✅ Reuse — map new event types to existing templates |
| Push notifications (FCM) | `app/Traits/Notification.php`, `app/Models/PushNotification.php` | ✅ Reuse |
| Location hierarchy (Region→Country→City→Area) | `app/Models/{Region,Country,City,Area}.php`, Traits `Regions/Countries/Cities/Areas` | ✅ Reuse — already supports Lagos/Abuja/Port Harcourt |
| Shop/vendor system (Shop, ShopLocation, ShopWorkingDay, ShopClosedDate, ShopSocial, ShopGallery, ShopPayment) | `app/Models/Shop.php` + related | ✅ Reuse for Spa business profiles (branches = ShopLocation) |
| Service/ServiceMaster/ServiceExtra | `app/Models/Service.php`, `ServiceMaster.php`, `ServiceExtra.php` | ✅ Reuse for spa treatments & masseuse services |
| Master (staff) system | `app/Models/User.php` → `serviceMaster()`, `ServiceMaster.php`, `UserWorkingDay.php`, `MasterClosedDate.php`, `MasterDisabledTime.php` | ✅ Reuse for spa masseuses & independent masseuses |
| Categories (self-referencing parent/child, types, translations) | `app/Models/Category.php`, `CategoryTranslation.php`, `app/Http/Controllers/API/v1/Rest/CategoryController.php` | ⚠️ Extend — add Spa/Masseuse/Taxi root categories + subcategories |
| Cities default settings | `settings` table: `default_country_id=1` (Nigeria), `default_city_id=1` (Lagos) | ✅ Already correct — Nigerian cities Lagos(1), Abuja(2), Port Harcourt(3) exist |

### 2.2 Key models & relationships (relevant to transformation)
- **Category**: `parent_id` self-ref, `type` (MAIN/SUB_MAIN/CHILD/SERVICE/SUB_SERVICE), `shop_id`, translations
- **Shop**: vendor profile, `lat_long` JSON, status (NEW/EDITED/APPROVED/REJECTED/INACTIVE), `verify`, locations, working days, services, serviceMasters
- **Service**: belongs to Category + Shop, `type` (ONLINE/OFFLINE_IN/OFFLINE_OUT), price, interval, gender
- **ServiceMaster**: links Service + Master(User) + Shop, pricing table (`ServiceMasterPrice` with duration/price/smart JSON)
- **Booking**: polymorphic-ish via `service_master_id`, `shop_id`, `master_id`, `user_id`, `service_id`, `category_id`, statuses (new/canceled/booked/progress/ended), extras, activities
- **User**: `shop()` HasOne, `serviceMaster()` HasOne, `serviceMasters()` HasMany, `bookings()` HasMany, `masterBookings()` HasMany, roles via Spatie

### 2.3 What needs to change (backend)
1. **Categories**: Add root categories Spa(MAIN), Masseuse(MAIN), Taxi Services(MAIN) + subcategories. Migrate any existing "salon" category records → Spa.
2. **Provider type**: Need a way to distinguish Shop type (spa vs taxi vs general). Add `shop.type` enum or a `provider_type` on User/Shop.
3. **Masseuse affiliation**: Independent vs spa-affiliated. Reuse `ServiceMaster.shop_id` (nullable = independent, set = spa-affiliated). Add `User.provider_type` enum (independent_masseuse, spa_masseuse, taxi_driver, spa_owner).
4. **Taxi-specific fields**: Vehicle make/model, registration, category, passenger capacity — add to a new `TaxiDriver`/`Vehicle` model or extend User with JSON `data`.
5. **Taxi booking statuses**: Requested/Accepted/Driver arriving/Trip started/Completed/Cancelled — extend Booking statuses or create a separate taxi booking flow.
6. **Seeding**: Category seeder currently creates only 6 placeholder categories. Replace with real taxonomy.

---

## 3. FRONTEND AUDIT (NEXT.JS)

### 3.1 Structure (reusable as-is)
| Component | File(s) | Reuse verdict |
|-----------|---------|---------------|
| App router (~75 pages) | `app/` | ✅ Reuse structure — repurpose pages |
| Category service | `services/category.ts` | ✅ Reuse |
| Shop service | `services/shop.ts` | ✅ Reuse for spa/taxi listings |
| Booking service | `services/booking.ts` | ✅ Reuse |
| Master service | `services/master.ts` | ✅ Reuse for masseuses |
| Country/City service | `services/country.ts` | ✅ Reuse |
| Google Maps integration | `components/map/map.tsx`, `search-field-core/`, `useJsApiLoader` | ✅ Reuse — key already in `.env` |
| Translate component | `components/translate/translate.tsx` | ✅ Reuse (hydration fix applied) |
| Country/city selector | `components/country-select/` | ✅ Reuse — already defaults to Nigeria/Lagos |
| Bottom navigation | `components/bottom-navigation/` | ✅ Reuse |
| Booking flow (staff→date→location→notes→payment) | `shops/[id]/booking/*` | ✅ Reuse for spa/masseuse appointments |
| Cart/checkout | `services/cart.ts`, `context/checkout/` | ⚠️ May not be needed for service bookings |

### 3.2 Salon/saloon references to replace (55 matches)
**Frontend UI copy / translation keys:**
- `find-best-salon.tsx`: `best.salon.and.master`
- `layout.tsx`: meta description "Book beauty services in your city"
- `liked-shops.tsx` / `liked-products.tsx`: `favorite.salons`, `LikedSalons` component name, `/img/empty_salon.png`, `add.your.favorite.salons`
- `home/page.tsx` + home-2/3/4: `new.salons`, `popular.salons`, `Salons` component
- `hero.tsx`: `beauty.services`, `book.beauty.services`, `find.the.best.salons`, `find.salon`
- `services-section.tsx`: `beauty.services`
- `how-it-works.tsx`: `Find a Salon`, `Search for beauty salons and services near you`
- `trust-section.tsx`: testimonials mention "salon", "Beauty Enthusiast"
- `cta-section.tsx`: `find.salon`
- `main-info.tsx`: commented "NEWBEAUTY30" promo

**Backend labels (to verify in translations table):**
- Need to inspect `translations` table for "salon"/"beauty" keys and replace with "spa".

### 3.3 What needs to change (frontend)
1. **Homepage**: Redesign around 3 verticals (Spa, Masseuse, Taxi). Replace "Salons" section with "Featured Spas", add "Independent Masseuses", add "Book a Taxi". New hero copy.
2. **Translation keys**: Replace all salon/beauty keys with spa/masseuse/taxi equivalents.
3. **Provider dashboards**: Build 3 mobile-first dashboards (spa owner, independent masseuse, taxi driver).
4. **Taxi booking flow**: New flow (pickup→destination→vehicle category→driver→confirm→track).
5. **Category pages**: Spa/Masseuse/Taxi landing pages per city.
6. **Remove unrelated marketplace content** (products, parcels, auctions, careers, blogs from customer-facing nav — or at least deprioritize).

---

## 4. DATABASE MIGRATION PLAN

### 4.1 Current state (verified via MySQL)
- Database: `ibeauty_new` on localhost
- `default_country_id = 1` → **Nigeria** (code `NG`)
- `default_city_id = 1` → **Lagos**
- Nigerian cities exist: Lagos(id=1), Abuja(id=2), Port Harcourt(id=3), all country_id=1
- Categories table: only 6 placeholder rows (one per type constant), no real business categories
- No existing "salon"/"spa" category records found (category seeder creates type-based placeholders only)

### 4.2 Migration strategy (preserve historical records)
**Rule: No deletes of referenced records.** Migrate by updating, adding, and soft-mapping.

#### Step A — Add provider_type to users/shops
```sql
-- Add provider_type to users (independent_masseuse, spa_masseuse, taxi_driver, spa_owner, customer)
ALTER TABLE users ADD COLUMN provider_type ENUM('customer','independent_masseuse','spa_masseuse','taxi_driver','spa_owner') DEFAULT 'customer' AFTER lang;

-- Add shop_type to shops (spa, taxi, general)
ALTER TABLE shops ADD COLUMN shop_type ENUM('spa','taxi','general') DEFAULT 'general' AFTER type;
```

#### Step B — Category taxonomy migration
Since categories currently has only 6 placeholder rows (no real business data), we can safely insert new root categories + subcategories without migration risk.

**New category tree (parent_id self-ref):**
```
Spa (MAIN, id=new)
  ├─ Full Body Massage (SERVICE)
  ├─ Swedish Massage (SERVICE)
  ├─ Deep Tissue Massage (SERVICE)
  ├─ Hot Stone Massage (SERVICE)
  ├─ Aromatherapy (SERVICE)
  ├─ Couples Massage (SERVICE)
  ├─ Facials (SERVICE)
  └─ Body Treatments (SERVICE)

Masseuse (MAIN, id=new)
  ├─ Independent Massage Therapist (SERVICE)
  ├─ Mobile Massage Therapist (SERVICE)
  └─ Professional Massage Therapist (SERVICE)

Taxi Services (MAIN, id=new)
  ├─ Standard Taxi (SERVICE)
  ├─ Comfort Taxi (SERVICE)
  ├─ SUV Taxi (SERVICE)
  └─ Executive Taxi (SERVICE)
```

If existing category records reference "salon", UPDATE their `slug` and translation `title` → "spa" (no delete).

#### Step C — Taxi driver / vehicle table
```sql
CREATE TABLE taxi_drivers (
    id bigIncrements,
    user_id unsignedBigInteger,          -- FK → users
    vehicle_make VARCHAR(100),
    vehicle_model VARCHAR(100),
    vehicle_registration VARCHAR(100),
    vehicle_category VARCHAR(50),        -- standard/comfort/suv/executive
    passenger_capacity INTEGER,
    vehicle_photo VARCHAR(255),
    verification_status ENUM('pending','verified','rejected') DEFAULT 'pending',
    operating_city_id INTEGER,           -- FK → cities
    service_coverage JSON,               -- array of city_ids
    availability_status ENUM('online','offline','busy') DEFAULT 'offline',
    lat_long JSON,                       -- current location
    timestamps
);
-- Add index on user_id, operating_city_id, availability_status
```

#### Step D — Taxi bookings (extend Booking or separate table)
Option: Add taxi-specific columns to `bookings` (nullable) OR create `taxi_bookings` table. Recommended: extend `bookings` with nullable taxi fields to reuse the existing booking engine:
```sql
ALTER TABLE bookings ADD COLUMN taxi_pickup_address TEXT NULL AFTER note;
ALTER TABLE bookings ADD COLUMN taxi_dropoff_address TEXT NULL AFTER taxi_pickup_address;
ALTER TABLE bookings ADD COLUMN taxi_pickup_lat VARCHAR(50) NULL;
ALTER TABLE bookings ADD COLUMN taxi_pickup_lng VARCHAR(50) NULL;
ALTER TABLE bookings ADD COLUMN taxi_dropoff_lat VARCHAR(50) NULL;
ALTER TABLE bookings ADD COLUMN taxi_dropoff_lng VARCHAR(50) NULL;
ALTER TABLE bookings ADD COLUMN taxi_driver_id INTEGER NULL;  -- FK → taxi_drivers
ALTER TABLE bookings ADD COLUMN taxi_fare DECIMAL(12,2) NULL;
ALTER TABLE bookings ADD COLUMN taxi_status ENUM('requested','accepted','driver_arriving','trip_started','completed','canceled') NULL;
```

Or create a separate `taxi_bookings` table if the Booking model becomes too bloated. Decision to be confirmed.

#### Step E — Seed default cities (idempotent)
Ensure Lagos, Abuja, Port Harcourt exist as active cities under Nigeria (country_id=1). Already verified present.

### 4.3 Migration file naming
`2026_11_16_000000_transform_to_spa_masseuse_taxi.php` — single migration with all schema changes + a seeder for categories.

### 4.4 Rollback safety
- All ADD COLUMN operations are reversible
- Category inserts are reversible via delete by slug
- No DROP TABLE or DROP COLUMN on referenced tables
- Historical bookings/transactions untouched

---

## 5. REUSABLE MODULES INVENTORY (DO NOT REBUILD)

| Module | Location | Lines | Use in transformation |
|--------|----------|-------|----------------------|
| Booking engine | `app/Services/BookingService/BookingService.php` | 867 | Spa appointments + taxi rides |
| Booking statuses | `app/Models/Booking.php` | ~10 | Extend with taxi statuses |
| Service/ServiceMaster | `app/Models/Service.php`, `ServiceMaster.php` | 223+181 | Spa treatments, masseuse services |
| Shop/branch system | `app/Models/Shop.php`, `ShopLocation.php` | 552+58 | Spa branches, taxi operating cities |
| Location hierarchy | `app/Models/{Country,City,Region,Area}.php` | 123+110+125+101 | City selector, provider locations |
| WhatsApp notifications | `app/Services/WhatsAppService/WhatsAppService.php` | 272 | Booking confirmations, reminders |
| Payments (18 providers) | `app/Services/PaymentService/`, `app/Models/Payment.php` | ~90 files | Payment for all bookings |
| Auth (OTP, Sanctum, roles) | `app/Http/Controllers/API/v1/Auth/` | ~200 | Provider + customer registration |
| Google Maps | `web/components/map/map.tsx`, `search-field-core/` | ~200 | Taxi pickup/dropoff, spa locations |
| Category system | `app/Models/Category.php`, `CategoryController.php` | 487+154 | New taxonomy |
| Translate + i18n | `web/components/translate/translate.tsx`, `lib/i18n.ts` | 12+64 | New translation keys |

---

## 6. ARCHITECTURAL DECISIONS REQUIRING CLARIFICATION

Before proceeding to Phase 2, confirm:

1. **Taxi bookings**: Extend `bookings` table with nullable taxi columns (reuses booking engine) vs. create separate `taxi_bookings` table?
2. **Masseuse affiliation**: Use `ServiceMaster.shop_id` NULL=independent, SET=spa-affiliated (reuses existing) vs. new `masseuse_profiles` table?
3. **Taxi driver model**: New `taxi_drivers` table vs. extend `User` with JSON `data`?
4. **Unrelated categories**: Should products/parcels/auctions be fully removed from customer-facing routes, or just hidden/de-prioritized?
5. **Slug redirects**: Should old `/salon*` URLs redirect to `/spa*`? (No existing salon slugs found in categories, but frontend routes reference salons.)

---

## 7. NEXT STEPS

**Phase 1 (audit) is complete.** I recommend proceeding to **Phase 2 — Database Migration**:

1. Create the migration file for provider_type, shop_type, taxi_drivers, taxi booking columns
2. Create category seeder with Spa/Masseuse/Taxi taxonomy
3. Run migrations + seeders against `ibeauty_new`
4. Verify defaults (Nigeria/Lagos) remain intact

Would you like me to proceed with Phase 2 (database migration), or do you want to clarify any of the architectural decisions above first?
