<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\CategoryTranslation;
use App\Models\Language;
use Illuminate\Database\Seeder;

class ServiceCategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run(): void
    {
        $locale = data_get(Language::first(), 'locale', 'en');

        $taxonomy = [
            'spa' => [
                'title' => 'Spa',
                'slug' => 'spa',
                'children' => [
                    'full-body-massage' => 'Full Body Massage',
                    'swedish-massage' => 'Swedish Massage',
                    'deep-tissue-massage' => 'Deep Tissue Massage',
                    'hot-stone-massage' => 'Hot Stone Massage',
                    'aromatherapy' => 'Aromatherapy',
                    'couples-massage' => 'Couples Massage',
                    'facials' => 'Facials',
                    'body-treatments' => 'Body Treatments',
                    'thai-massage' => 'Thai Massage',
                    'sports-massage' => 'Sports Massage',
                    'reflexology' => 'Reflexology',
                    'pregnancy-massage' => 'Pregnancy / Prenatal Massage',
                    'back-neck-shoulder-massage' => 'Back, Neck and Shoulder Massage',
                    'foot-massage' => 'Foot Massage',
                ],
            ],
            'masseuse' => [
                'title' => 'Masseuse',
                'slug' => 'masseuse',
                'children' => [
                    'independent-massage-therapist' => 'Independent Massage Therapist',
                    'mobile-massage-therapist' => 'Mobile Massage Therapist',
                    'professional-massage-therapist' => 'Professional Massage Therapist',
                ],
            ],
            'taxi-services' => [
                'title' => 'Taxi Services',
                'slug' => 'taxi-services',
                'children' => [
                    'standard-taxi' => 'Standard Taxi',
                    'comfort-taxi' => 'Comfort Taxi',
                    'suv-taxi' => 'SUV Taxi',
                    'executive-taxi' => 'Executive Taxi',
                ],
            ],
        ];

        foreach ($taxonomy as $rootKey => $rootData) {
            // Check if root category already exists (idempotent)
            $root = Category::where('slug', $rootData['slug'])->first();

            if (!$root) {
                $root = Category::create([
                    'uuid'     => \Illuminate\Support\Str::uuid(),
                    'keywords' => $rootKey,
                    'type'     => Category::MAIN,
                    'slug'     => $rootData['slug'],
                    'active'   => true,
                    'status'   => Category::PUBLISHED,
                ]);

                CategoryTranslation::create([
                    'category_id' => $root->id,
                    'locale'      => $locale,
                    'title'       => $rootData['title'],
                    'description' => null,
                ]);
            }

            foreach ($rootData['children'] as $childSlug => $childTitle) {
                $child = Category::where('slug', $childSlug)->first();

                if (!$child) {
                    $child = Category::create([
                        'uuid'     => \Illuminate\Support\Str::uuid(),
                        'keywords' => $childSlug,
                        'type'     => Category::SERVICE,
                        'slug'     => $childSlug,
                        'parent_id'=> $root->id,
                        'active'   => true,
                        'status'   => Category::PUBLISHED,
                    ]);

                    CategoryTranslation::create([
                        'category_id' => $child->id,
                        'locale'      => $locale,
                        'title'       => $childTitle,
                        'description' => null,
                    ]);
                }
            }
        }
    }
}
