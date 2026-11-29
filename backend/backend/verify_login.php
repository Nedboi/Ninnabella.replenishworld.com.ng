<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$ctrl = new App\Http\Controllers\API\v1\Auth\LoginController();
echo "Class loaded OK\n";

// Simulate a login request for owner@githubit.com / githubit
$request = Illuminate\Http\Request::create('/api/v1/auth/login', 'POST', [], [], [], [], json_encode([
    'email'    => 'owner@githubit.com',
    'password' => 'githubit',
]));
$request->headers->set('Content-Type', 'application/json');
$response = $ctrl->login($request);
$content = $response->getContent();
echo "Status: " . $response->getStatusCode() . "\n";
echo "Body: " . $content . "\n";

// Simulate a login request for flytechng@gmail.com / 835568Io! (should fail - user not in DB)
$request2 = Illuminate\Http\Request::create('/api/v1/auth/login', 'POST', [], [], [], [], json_encode([
    'email'    => 'flytechng@gmail.com',
    'password' => '835568Io!',
]));
$request2->headers->set('Content-Type', 'application/json');
$response2 = $ctrl->login($request2);
$content2 = $response2->getContent();
echo "Status2: " . $response2->getStatusCode() . "\n";
echo "Body2: " . $content2 . "\n";
