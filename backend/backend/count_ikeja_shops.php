<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
use Illuminate\Support\Facades\DB;

$shops = DB::table('shop_locations')
    ->where('city_id', 1) // Lagos (Ikeja is in Lagos)
    ->distinct()
    ->pluck('shop_id');

echo "Shops with a Lagos/Ikeja location: " . $shops->count() . PHP_EOL;
foreach ($shops as $id) {
    $s = DB::table('shops')->where('id', $id)->first();
    $t = DB::table('shop_translations')->where('shop_id', $id)->first();
    echo "  shop #{$id} " . ($t->title ?? '?') . " (lat={$s->latitude}, lng={$s->longitude})" . PHP_EOL;
}