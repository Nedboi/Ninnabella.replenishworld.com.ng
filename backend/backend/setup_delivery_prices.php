<?php
/**
 * Setup script: seed random delivery prices for all countries and cities
 * so the `has_price` filter (whereHas('deliveryPrice')) returns data.
 *
 * Idempotent — safe to run multiple times.
 *
 * Run from backend/backend:   php setup_delivery_prices.php
 */

require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Country;
use App\Models\City;
use App\Models\DeliveryPrice;
use App\Models\Region;

$regionId = Region::value('id');
if (!$regionId) {
    $region = Region::create(['active' => true]);
    $region->translations()->create(['title' => 'Africa', 'locale' => 'en']);
    $regionId = $region->id;
    echo "Created default region #{$regionId} (Africa)\n";
}

function randomPrice(): float
{
    // Random price between 5.00 and 50.00
    return round(mt_rand(500, 5000) / 100, 2);
}

// 1. Country-level delivery price (country_id set, city_id null)
echo "Seeding country-level delivery prices...\n";
foreach (Country::all() as $country) {
    $exists = DeliveryPrice::where('country_id', $country->id)
        ->whereNull('city_id')
        ->whereNull('area_id')
        ->first();
    if ($exists) {
        echo "  = country {$country->id} already has a delivery price\n";
        continue;
    }
    DeliveryPrice::create([
        'country_id' => $country->id,
        'city_id'    => null,
        'area_id'    => null,
        'region_id'  => $regionId,
        'shop_id'    => null,
        'price'      => randomPrice(),
    ]);
    echo "  + country {$country->id} delivery price created\n";
}

// 2. City-level delivery price (city_id set)
echo "\nSeeding city-level delivery prices...\n";
foreach (City::all() as $city) {
    $exists = DeliveryPrice::where('city_id', $city->id)->first();
    if ($exists) {
        echo "  = city {$city->id} already has a delivery price\n";
        continue;
    }
    DeliveryPrice::create([
        'country_id' => $city->country_id,
        'city_id'    => $city->id,
        'area_id'    => null,
        'region_id'  => $regionId,
        'shop_id'    => null,
        'price'      => randomPrice(),
    ]);
    echo "  + city {$city->id} delivery price created\n";
}

echo "\nDone.\n";
