<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\Invitation;

echo "=== Users with provider_type = independent_masseuse ===\n";
$users = User::where('provider_type', 'independent_masseuse')->get();
foreach ($users as $u) {
    $invite = $u->invite;
    echo "ID: {$u->id}, Name: {$u->firstname} {$u->lastname}\n";
    echo "  Roles: " . $u->roles->pluck('name')->implode(', ') . "\n";
    echo "  ServiceMasters: " . $u->serviceMasters->count() . "\n";
    echo "  Invite: " . ($invite ? "ID={$invite->id}, Status={$invite->status}" : "none") . "\n";
}
