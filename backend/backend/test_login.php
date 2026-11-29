<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = App\Models\User::where('email', 'owner@githubit.com')->first();
if ($user) {
    echo "User found: " . $user->email . "\n";
    echo "Password hash: " . $user->password . "\n";
    echo "Hash check: " . (Hash::check('githubit', $user->password) ? 'TRUE' : 'FALSE') . "\n";
} else {
    echo "User not found\n";
}