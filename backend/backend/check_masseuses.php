<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\Role;
use App\Models\ServiceMaster;

echo "=== Users with provider_type = independent_masseuse ===\n";
$users = User::where('provider_type', 'independent_masseuse')->get();
echo "Count: " . $users->count() . "\n";
foreach ($users as $u) {
    echo "  ID: {$u->id}, Name: {$u->firstname} {$u->lastname}, Email: {$u->email}, Provider: {$u->provider_type}\n";
    echo "    Roles: " . $u->roles->pluck('name')->implode(', ') . "\n";
    echo "    ServiceMasters: " . $u->serviceMasters->count() . "\n";
}

echo "\n=== All roles ===\n";
$roles = Role::all();
foreach ($roles as $r) {
    echo "  ID: {$r->id}, Name: {$r->name}\n";
}

echo "\n=== All ServiceMasters ===\n";
$sms = ServiceMaster::all();
echo "Count: " . $sms->count() . "\n";
foreach ($sms as $sm) {
    echo "  ID: {$sm->id}, Master ID: {$sm->master_id}, Service ID: {$sm->service_id}, Active: " . ($sm->active ? 'yes' : 'no') . "\n";
}
