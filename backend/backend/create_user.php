<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = App\Models\User::where('email', 'flytechng@gmail.com')->first();
if ($user) {
    echo "User already exists: " . $user->email . "\n";
} else {
    $user = App\Models\User::create([
        'email'    => 'flytechng@gmail.com',
        'password' => Hash::make('835568Io!'),
        'phone'    => null,
        'role'     => 'user',
        'status'   => 1,
        'email_verified_at' => now(),
    ]);
    echo "User created: " . $user->email . "\n";
    echo "User ID: " . $user->id . "\n";
}
