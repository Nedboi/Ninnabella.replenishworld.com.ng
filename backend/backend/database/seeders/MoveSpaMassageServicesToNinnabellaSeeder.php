<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Service;
use App\Models\Shop;
use Illuminate\Database\Seeder;

class MoveSpaMassageServicesToNinnabellaSeeder extends Seeder
{
    public function run(): void
    {
        // Find the Ninnabella shop
        $ninnabella = Shop::where('slug', 'ninna-bella')->first();

        if (!$ninnabella) {
            $this->command->info('Ninnabella shop not found. Skipping service move.');
            return;
        }

        $this->command->info("Found Ninnabella shop #{$ninnabella->id}");

        // Find spa and masseuse root categories
        $spaRoot = Category::where('slug', 'spa')
            ->where('type', Category::MAIN)
            ->first();

        $masseuseRoot = Category::where('slug', 'masseuse')
            ->where('type', Category::MAIN)
            ->first();

        $rootIds = [];
        if ($spaRoot) {
            $rootIds[] = $spaRoot->id;
            $this->command->info("Found spa root category #{$spaRoot->id}");
        }
        if ($masseuseRoot) {
            $rootIds[] = $masseuseRoot->id;
            $this->command->info("Found masseuse root category #{$masseuseRoot->id}");
        }

        if (empty($rootIds)) {
            $this->command->info('No spa or masseuse root categories found. Nothing to move.');
            return;
        }

        // Collect all descendant category IDs (children and grandchildren)
        $categoryIds = $this->collectDescendantCategoryIds($rootIds);

        $this->command->info("Found " . count($categoryIds) . " spa/massage categories");

        // Move categories to Ninnabella shop
        $movedCategories = Category::whereIn('id', $categoryIds)
            ->update(['shop_id' => $ninnabella->id]);

        $this->command->info("Moved {$movedCategories} categories to Ninnabella shop");

        // Move services to Ninnabella shop
        $movedServices = Service::whereIn('category_id', $categoryIds)
            ->update(['shop_id' => $ninnabella->id]);

        $this->command->info("Moved {$movedServices} services to Ninnabella shop");

        // Also move any services directly under spa/masseuse root categories
        $directServices = Service::whereIn('category_id', $rootIds)
            ->update(['shop_id' => $ninnabella->id]);

        if ($directServices > 0) {
            $this->command->info("Moved {$directServices} additional services under root categories");
        }

        $this->command->info('Done. All spa and massage services are now under Ninnabella shop.');
    }

    /**
     * Recursively collect all descendant category IDs.
     *
     * @param array $rootIds
     * @return array
     */
    private function collectDescendantCategoryIds(array $rootIds): array
    {
        $allIds = $rootIds;
        $currentLevel = $rootIds;

        while (!empty($currentLevel)) {
            $children = Category::whereIn('parent_id', $currentLevel)
                ->pluck('id')
                ->toArray();

            if (!empty($children)) {
                $allIds = array_merge($allIds, $children);
                $currentLevel = $children;
            } else {
                break;
            }
        }

        return array_unique($allIds);
    }
}
