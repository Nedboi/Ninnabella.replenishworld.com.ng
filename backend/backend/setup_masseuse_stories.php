<?php
/**
 * Setup script: create personal "masseuse" shops for 3 independent masseuses
 * and attach one highlight video (vendor story) to each.
 *
 * Idempotent — safe to run multiple times.
 *
 * Run from backend/backend:   php setup_masseuse_stories.php
 */

require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Shop;
use App\Models\Story;
use App\Models\User;
use Illuminate\Support\Str;

$highlightsDir = 'C:/xampp/htdocs/nin/highlights';
$targetDir     = storage_path('app/public/mp4/stories');

$masseuses = [
    ['user_id' => 125, 'name' => 'Chioma Nwosu',  'video' => 'WhatsApp Video 2026-11-16 at 8.57.38 AM.mp4'],
    ['user_id' => 126, 'name' => 'Zainab Ibrahim', 'video' => 'WhatsApp Video 2026-11-16 at 8.58.08 AM.mp4'],
    ['user_id' => 127, 'name' => 'Fatima Ahmed',  'video' => 'WhatsApp Video 2026-11-16 at 8.59.18 AM (1).mp4'],
];

if (!is_dir($targetDir)) {
    mkdir($targetDir, 0777, true);
    echo "Created directory: $targetDir\n";
}

$imgHost = rtrim(config('app.img_host') ?: 'http://127.0.0.1:8000/', '/') . '/';
echo "Using img host: $imgHost\n\n";

foreach ($masseuses as $m) {
    $user = User::find($m['user_id']);

    if (!$user) {
        echo "SKIP: user {$m['user_id']} ({$m['name']}) not found\n\n";
        continue;
    }

    // 1. Find or create the masseuse's personal shop
    $shop = Shop::where('user_id', $user->id)->where('shop_type', 'masseuse')->first();

    if (!$shop) {
        $shop = Shop::create([
            'uuid'          => (string) Str::uuid(),
            'slug'          => Str::slug($user->firstname . '-' . $user->lastname) . '-' . $user->id,
            'user_id'       => $user->id,
            'tax'           => 0,
            'percentage'    => 0,
            'phone'         => $user->phone ?? '',
            'open'          => 1,
            'visibility'    => 1,
            'verify'        => 0,
            'background_img' => $user->img ?? '/url.webp',
            'logo_img'      => $user->img ?? '/url.webp',
            'min_amount'    => 0.1,
            'status'        => 'approved',
            'status_note'   => 'approved',
            'delivery_time' => json_encode(['from' => '10', 'to' => '90', 'type' => 'minute']),
            'type'          => 1,
            'delivery_type' => 1,
            'shop_type'     => 'masseuse',
            'latitude'      => 6.4583,
            'longitude'     => 3.3904,
            'r_count'       => 0,
            'r_avg'         => 0,
            'r_sum'         => 0,
            'o_count'       => 0,
            'od_count'      => 0,
        ]);
        echo "Created shop #{$shop->id} for {$m['name']}\n";
    } else {
        echo "Shop #{$shop->id} already exists for {$m['name']}\n";
    }

    // 2. Ensure an English translation exists
    $translation = $shop->translations()->where('locale', 'en')->first();
    if (!$translation) {
        $shop->translations()->create([
            'locale'      => 'en',
            'title'       => $m['name'],
            'description' => $m['name'] . ' — independent massage therapist',
            'address'     => 'Lagos, Nigeria',
        ]);
        echo "  + added 'en' translation\n";
    }

    // 3. Copy the highlight video into Laravel storage
    $source = $highlightsDir . '/' . $m['video'];
    if (!file_exists($source)) {
        echo "  !! source video not found: $source — skipping story creation\n\n";
        continue;
    }

    $fileName = $user->id . '-' . (string) Str::uuid() . '.mp4';
    $destPath = $targetDir . '/' . $fileName;
    copy($source, $destPath);
    $publicUrl = $imgHost . 'storage/mp4/stories/' . $fileName;
    echo "  + video copied: $fileName (" . round(filesize($destPath) / 1048576, 1) . " MB)\n";

    // 4. Replace the shop's stories with this highlight
    Story::where('shop_id', $shop->id)->delete();

    $story = Story::create([
        'shop_id'    => $shop->id,
        'model_id'   => $shop->id,
        'model_type' => Shop::class,
        'active'     => true,
        'file_urls'  => [$publicUrl],
    ]);
    echo "  + story #{$story->id} created (model: shop #{$shop->id}, url: $publicUrl)\n\n";
}

echo "Done.\n";
