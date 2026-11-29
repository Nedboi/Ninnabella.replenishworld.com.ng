<?php
/**
 * Refresh all stories to start from now so they last the next 48 hours.
 * Upload to the backend folder and run:  php refresh_stories.php
 */
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\DB;

$count = DB::table('stories')->count();
DB::table('stories')->update([
    'created_at' => now(),
    'updated_at' => now(),
]);
echo "Refreshed {$count} stories to start from now (last 48h).\n";