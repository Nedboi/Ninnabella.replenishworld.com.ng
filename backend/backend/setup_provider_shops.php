<?php
/**
 * Backfill: give every existing provider (masseuse, spa, driver) a shop
 * and the seller role so they can use seller features such as stories.
 *
 * Idempotent — safe to run multiple times.
 *
 * Run from backend/backend:   php setup_provider_shops.php
 */

require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Shop;
use App\Models\User;
use Illuminate\Support\Str;

$shopTypeByProvider = [
    User::PROVIDER_SPA_OWNER            => Shop::SHOP_TYPE_SPA,
    User::PROVIDER_SPAS_MASSEUSE        => Shop::SHOP_TYPE_SPA,
    User::PROVIDER_TAXI_DRIVER          => Shop::SHOP_TYPE_TAXI,
    User::PROVIDER_INDEPENDENT_MASSEUSE => Shop::SHOP_TYPE_GENERAL,
];

$providers = User::where('provider_type', '!=', User::PROVIDER_CUSTOMER)
    ->whereDoesntHave('shop')
    ->get();

echo "Found " . $providers->count() . " provider(s) without a shop.\n";

foreach ($providers as $user) {
    $shopType = $shopTypeByProvider[$user->provider_type] ?? Shop::SHOP_TYPE_GENERAL;
    $title = trim(($user->firstname ?? '') . ' ' . ($user->lastname ?? ''));
    $title = $title !== '' ? $title . "'s Shop" : 'My Shop';

    $shop = Shop::create([
        'user_id'    => $user->id,
        'uuid'       => Str::uuid()->toString(),
        'slug'       => Str::slug($title) . '-' . Str::lower(Str::random(6)),
        'status'     => Shop::APPROVED,
        'type'       => Shop::TYPE_SHOP,
        'shop_type'  => $shopType,
        'open'       => true,
        'visibility' => true,
        'tax'        => 0,
        'percentage' => 0,
        'min_amount' => 0,
        'latitude'   => 0,
        'longitude'  => 0,
        'delivery_time' => '{"from":"00:00","to":"23:59","type":"day"}',
    ]);

    $shop->translations()->create(['locale' => 'en', 'title' => $title]);

    if (!$user->hasRole('seller')) {
        $user->assignRole('seller');
    }

    echo "  + user {$user->id} ({$user->provider_type}) → shop #{$shop->id} \"{$title}\"\n";
}

echo "Done.\n";