<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Service;
use App\Models\Category;

echo "=== Services count ===\n";
echo Service::count() . "\n\n";

echo "=== Categories with slug 'spa' ===\n";
$spaCategories = Category::where('slug', 'spa')->get();
foreach ($spaCategories as $c) {
    $trans = $c->translation;
    $title = $trans ? $trans->title : $c->slug;
    echo "ID: {$c->id}, Title: {$title}, Type: {$c->type}\n";
}

echo "\n=== Services under Spa category ===\n";
$spaCat = Category::where('slug', 'spa')->where('type', 1)->first();
if ($spaCat) {
    $services = Service::where('category_id', $spaCat->id)->get();
    echo "Count: " . $services->count() . "\n";
    foreach ($services as $s) {
        $trans = $s->translation;
        $title = $trans ? $trans->title : $s->slug;
        echo "  ID: {$s->id}, Title: {$title}, Price: {$s->price}\n";
    }
} else {
    echo "No spa category found!\n";
}
