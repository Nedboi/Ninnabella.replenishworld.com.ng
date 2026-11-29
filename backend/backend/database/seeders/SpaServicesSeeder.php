<?php

namespace Database\Seeders;

use App\Models\Shop;
use App\Models\ShopTranslation;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class SpaServicesSeeder extends Seeder
{
    public function run(): void
    {
        // Delete existing spa shops first
        Shop::where('shop_type', 'spa')->delete();

        $spas = [
            [
                'slug' => 'serenity-spa-wellness',
                'title' => 'Serenity Spa & Wellness',
                'description' => 'Luxury spa offering Swedish massage, facials, and body treatments.',
                'price' => 25000,
                'image' => '/img/service1.jpg',
                'location' => 'Victoria Island, Lagos',
            ],
            [
                'slug' => 'zen-garden-spa',
                'title' => 'Zen Garden Spa',
                'description' => 'Authentic Japanese spa experience with hot stone and aromatherapy.',
                'price' => 28000,
                'image' => '/img/service2.jpg',
                'location' => 'Ikoyi, Lagos',
            ],
            [
                'slug' => 'bliss-wellness-spa',
                'title' => 'Bliss Wellness Spa',
                'description' => 'Relaxation and rejuvenation with couples massage and body treatments.',
                'price' => 22000,
                'image' => '/img/service3.jpg',
                'location' => 'Maitama, Abuja',
            ],
            [
                'slug' => 'oasis-spa-retreat',
                'title' => 'Oasis Spa Retreat',
                'description' => 'Premium spa services including deep tissue massage and facials.',
                'price' => 32000,
                'image' => '/img/service4.jpg',
                'location' => 'Port Harcourt, Rivers',
            ],
            [
                'slug' => 'serene-wellness-center',
                'title' => 'Serene Wellness Center',
                'description' => 'Holistic wellness treatments including aromatherapy and reflexology.',
                'price' => 24000,
                'image' => '/img/service5.jpg',
                'location' => 'Victoria Island, Lagos',
            ],
        ];

        $ownerId = 103;

        foreach ($spas as $spa) {
            $shop = Shop::create([
                'uuid' => Str::uuid(),
                'user_id' => $ownerId,
                'slug' => $spa['slug'],
                'tax' => 0.00,
                'percentage' => 0,
                'phone' => '+234 800 000 0000',
                'open' => 1,
                'visibility' => 1,
                'background_img' => $spa['image'],
                'logo_img' => $spa['image'],
                'min_amount' => 0.1,
                'status' => 'approved',
                'type' => 1,
                'shop_type' => 'spa',
                'verify' => 1,
                'r_count' => rand(5, 50),
                'r_avg' => rand(40, 50) / 10,
                'r_sum' => 0.0,
                'o_count' => 0,
                'od_count' => 0,
                'delivery_time' => json_encode(['from' => '09-00', 'to' => '18-00', 'type' => 'hour']),
                'delivery_type' => 1,
                'latitude' => null,
                'longitude' => null,
                'min_price' => $spa['price'],
                'max_price' => $spa['price'],
                'service_min_price' => $spa['price'],
                'service_max_price' => $spa['price'],
                'b_count' => 0,
                'b_sum' => 0.0,
                'email_statuses' => null,
            ]);

            ShopTranslation::create([
                'shop_id' => $shop->id,
                'locale' => 'en',
                'title' => $spa['title'],
                'description' => $spa['description'],
                'address' => $spa['location'],
            ]);
        }
    }
}
