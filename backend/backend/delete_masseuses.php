<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;

$deleted = User::where('provider_type', 'independent_masseuse')->delete();
echo "Deleted {$deleted} users with provider_type = independent_masseuse\n";
