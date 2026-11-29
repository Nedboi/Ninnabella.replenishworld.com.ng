<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Category;

$spa = Category::where('slug', 'spa')->where('type', Category::MAIN)->first();
if ($spa) {
    echo "SPA ID: " . $spa->id . "\n";
    echo "SPA Type: " . $spa->type . "\n";
    
    $children = Category::where('parent_id', $spa->id)->get();
    echo "Children count: " . $children->count() . "\n";
    foreach ($children as $child) {
        echo "  - " . $child->slug . " (type: " . $child->type . ")\n";
    }
} else {
    echo "SPA NOT FOUND\n";
}
