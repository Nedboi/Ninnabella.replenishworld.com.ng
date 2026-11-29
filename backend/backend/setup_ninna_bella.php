<?php
/**
 * Setup: create Ninna Bella spa business + 3 branches + 4 categories + 18 services.
 * Idempotent — safe to run multiple times.
 *
 * Run from backend/backend:   php setup_ninna_bella.php
 */

require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\User;
use App\Models\Shop;
use App\Models\Category;
use App\Models\Service;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

$REGION = 1;      // Africa
$COUNTRY = 1;     // Nigeria
$LAGOS = 1;       // Lagos city
$PH = 3;          // Port Harcourt city

// ---------------------------------------------------------------------------
// 1. Vendor user (spa owner / seller)
// ---------------------------------------------------------------------------
$user = User::where('email', 'ninna.bella@example.com')->first();
if (!$user) {
    $user = User::create([
        'uuid'          => Str::uuid()->toString(),
        'firstname'     => 'Ninna Bella',
        'lastname'      => 'Spa',
        'email'         => 'ninna.bella@example.com',
        'phone'         => '+2348000000001',
        'provider_type' => User::PROVIDER_SPA_OWNER,
        'active'        => true,
        'gender'        => 'female',
    ]);
    if (!$user->hasRole('seller')) $user->assignRole('seller');
    echo "Created vendor user #{$user->id}\n";
} else {
    echo "Vendor user already exists #{$user->id}\n";
}

// ---------------------------------------------------------------------------
// 2. Shop (business)
// ---------------------------------------------------------------------------
$shop = Shop::where('slug', 'ninna-bella')->first();
if (!$shop) {
    $shop = Shop::create([
        'user_id'       => $user->id,
        'uuid'          => Str::uuid()->toString(),
        'slug'          => 'ninna-bella',
        'status'        => Shop::APPROVED,
        'type'          => Shop::TYPE_SHOP,
        'shop_type'     => Shop::SHOP_TYPE_SPA,
        'open'          => true,
        'visibility'    => true,
        'tax'           => 0,
        'percentage'    => 0,
        'min_amount'    => 0,
        'latitude'      => 0,
        'longitude'     => 0,
        'delivery_time' => '{"from":"00:00","to":"23:59","type":"day"}',
    ]);
    $shop->translations()->create([
        'locale'      => 'en',
        'title'       => 'Ninna Bella',
        'description' => 'Ninna Bella Spa & Beauty — waxing, nails, facials and body wellness.',
        'address'     => "Ikeja: 4, Seidu Ajibowu Street, off Toyin Street, Ikeja, Lagos, Nigeria.\nOregun: 8B, Oje Imanvan Street, Julie Estate, Oregun, Ikeja, Lagos, Nigeria.\nRumuogba: 1, Igwe Close 2, First Artillery, by Ecobank, Rumuogba, Port Harcourt, Nigeria.",
    ]);
    echo "Created shop #{$shop->id} (Ninna Bella)\n";
} else {
    echo "Shop already exists #{$shop->id}\n";
}

// ---------------------------------------------------------------------------
// 3. Three branches (shop_locations)
// ---------------------------------------------------------------------------
$branches = [
    ['city_id' => $LAGOS, 'title' => 'Lagos – Ikeja'],
    ['city_id' => $LAGOS, 'title' => 'Lagos – Oregun'],
    ['city_id' => $PH,    'title' => 'Port Harcourt – Rumuogba'],
];
foreach ($branches as $b) {
    $exists = DB::table('shop_locations')
        ->where('shop_id', $shop->id)
        ->where('city_id', $b['city_id'])
        ->where('region_id', $REGION)
        ->first();
    if ($exists) { echo "  = branch {$b['title']} already exists\n"; continue; }
    DB::table('shop_locations')->insert([
        'shop_id'    => $shop->id,
        'region_id'  => $REGION,
        'country_id' => $COUNTRY,
        'city_id'    => $b['city_id'],
        'area_id'    => null,
        'type'       => 1,
        'created_at' => now(),
        'updated_at' => now(),
    ]);
    echo "  + branch {$b['title']} created\n";
}

// ---------------------------------------------------------------------------
// 4. Categories
// ---------------------------------------------------------------------------
$categoryDefs = [
    'Waxing'                      => 'Waxing',
    'Pedicure & Manicure'         => 'Pedicure & Manicure',
    'Facials'                     => 'Facials',
    'Body Treatments & Wellness'  => 'Body Treatments & Wellness',
];
$catIds = [];
foreach ($categoryDefs as $slug => $title) {
    $cat = Category::where('shop_id', $shop->id)->where('slug', $slug)->first();
    if (!$cat) {
        $cat = Category::create([
            'uuid'      => Str::uuid()->toString(),
            'slug'      => $slug,
            'keywords'  => $slug,
            'parent_id' => 0,
            'type'      => Category::SERVICE,
            'active'    => 1,
            'status'    => 'published',
            'shop_id'   => $shop->id,
        ]);
        $cat->translations()->create(['locale' => 'en', 'title' => $title]);
        echo "Created category \"{$title}\" #{$cat->id}\n";
    } else {
        echo "Category \"{$title}\" already exists #{$cat->id}\n";
    }
    $catIds[$title] = $cat->id;
}

// ---------------------------------------------------------------------------
// 5. Services (18)
// ---------------------------------------------------------------------------
$services = [
    // Waxing
    ['Waxing', 'Under Chin Wax', 10750],
    ['Waxing', 'Underarm Wax', 10750],
    ['Waxing', 'Hollywood Wax', 59125],
    ['Waxing', 'Chest Wax', 21500],
    ['Waxing', 'Back Wax', 26875],
    ['Waxing', 'Full Leg/Hand Wax', 43000],
    ['Waxing', 'Full Body Wax', 107500],
    ['Waxing', 'Half Leg/Half Hand Wax', 21500],
    ['Waxing', 'Eyebrow Wax', 16125],
    // Pedicure & Manicure
    ['Pedicure & Manicure', 'Manicure', 10750],
    ['Pedicure & Manicure', 'Regular Pedicure', 16125],
    ['Pedicure & Manicure', 'Jelly Pedicure', 21500],
    // Facials
    ['Facials', 'Regular Facials', 21500],
    ['Facials', 'Dermaplaning Facials', 26875],
    ['Facials', 'Moroccan Facials', 43000],
    ['Facials', 'Teeth Whitening', 43000],
    // Body Treatments & Wellness
    ['Body Treatments & Wellness', 'Body Scrub', 32250],
    ['Body Treatments & Wellness', 'Sauna (20 minutes)', 16125],
];

$created = 0;
foreach ($services as [$catTitle, $title, $price]) {
    $slug = Str::slug($title);
    $exists = Service::where('shop_id', $shop->id)
        ->where('slug', $slug)->first();
    if ($exists) { echo "  = service \"{$title}\" already exists\n"; continue; }
    $svc = Service::create([
        'slug'            => $slug,
        'category_id'     => $catIds[$catTitle],
        'shop_id'         => $shop->id,
        'status'          => 'accepted',
        'price'           => $price,
        'promotional_price' => null,
        'commission_fee'  => 0,
        'interval'        => 60,
        'pricing_unit'    => 'fixed',
        'pause'           => 10,
        'type'            => 'offline_in',
        'delivery_location' => null,
        'gender'          => 3,
    ]);
    $svc->translations()->create(['locale' => 'en', 'title' => $title]);
    $created++;
    echo "  + service \"{$title}\" (₦{$price}) created\n";
}

echo "\nDone. Created {$created} new services.\n";
echo "Shop #{$shop->id}, categories: " . json_encode($catIds) . "\n";