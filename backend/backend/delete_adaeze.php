<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;

$deleted = User::where('email', 'adaeze@example.com')->delete();
echo "Deleted {$deleted} user(s) with email adaeze@example.com\n";
