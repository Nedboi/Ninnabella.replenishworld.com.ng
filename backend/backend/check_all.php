<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Service;
use App\Models\Category;

echo "=== All Services ===\n";
$services = Service::all();
foreach ($services as $s) {
    $trans = $s->translation;
    $title = $trans ? $trans->title : $s->slug;
    echo "  ID: {$s->id}, Title: {$title}, Category ID: {$s->category_id}, Price: {$s->price}\n";
}

echo "\n=== All Categories ===\n";
$categories = Category::all();
foreach ($categories as $c) {
    $trans = $c->translation;
    $title = $trans ? $trans->title : $c->slug;
    echo "  ID: {$c->id}, Title: {$title}, Type: {$c->type}, Parent ID: {$c->parent_id}\n";
}
