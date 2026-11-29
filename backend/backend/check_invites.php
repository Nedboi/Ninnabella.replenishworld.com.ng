<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\Invitation;

echo "=== Masseuse users with their invites ===\n";
$users = User::where('provider_type', 'independent_masseuse')->get();
foreach ($users as $u) {
    $invite = $u->invite;
    echo "ID: {$u->id}, Name: {$u->firstname} {$u->lastname}\n";
    echo "  Invite: " . ($invite ? "ID={$invite->id}, Status={$invite->status}" : "none") . "\n";
}

echo "\n=== Invitation model constants ===\n";
$reflection = new ReflectionClass(App\Models\Invitation::class);
foreach ($reflection->getConstants() as $name => $value) {
    echo "  {$name} = {$value}\n";
}
