<?php

namespace Database\Seeders;

use App\Models\Shop;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class BackfillShopSlugsSeeder extends Seeder
{
    /**
     * Assign a unique slug to every existing shop that is missing one.
     *
     * Idempotent — safe to run multiple times. Shops that already have a
     * slug are left untouched.
     *
     * Run from backend/backend:   php artisan db:seed --class=BackfillShopSlugsSeeder
     *
     * @return void
     */
    public function run(): void
    {
        if (!Schema::hasColumn('shops', 'slug')) {
            $this->command?->info('shops.slug column does not exist — skipping slug backfill.');
            return;
        }

        $shops = Shop::whereNull('slug')
            ->orWhere('slug', '')
            ->with('translation')
            ->get();

        $count = 0;

        foreach ($shops as $shop) {
            $title = $shop->translation?->title ?? $shop->seller?->firstname . ' ' . $shop->seller?->lastname ?? 'Shop #' . $shop->id;
            $base  = Str::slug($title) ?: 'shop';

            $slug = $base;
            $counter = 2;
            while (Shop::where('slug', $slug)->where('id', '!=', $shop->id)->exists()) {
                $slug = $base . '-' . $counter++;
            }

            $shop->update(['slug' => $slug]);
            $count++;

            $this->command?->info("  + shop #{$shop->id} → slug '{$slug}'");
        }

        $this->command?->info("Backfilled {$count} shop(s) with slugs.");
    }
}
