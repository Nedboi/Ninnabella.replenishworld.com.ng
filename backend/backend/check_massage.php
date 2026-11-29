<?php

require __DIR__ . '/vendor/autoload.php';

$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Category;

$spa = Category::where('slug', 'spa')->where('type', Category::MAIN)->first();
if ($spa) {
    $children = Category::where('parent_id', $spa->id)->with('translation')->get();
    echo "Spa ID: " . $spa->id . "\n";
    echo "Massage types under Spa:\n";
    foreach ($children as $child) {
        $trans = $child->translation;
        echo "  - " . $child->slug . " | " . ($trans ? $trans->title : 'N/A') . "\n";
    }
} else {
    echo "Spa not found\n";
}
