<?php

namespace Database\Seeders;

use App\Models\Shop;
use App\Models\ShopTranslation;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ImportTaxiCarsFromBookingCoreSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run(): void
    {
        // Car data migrated from Booking Core (ninna database, bc_cars table)
        $cars = [
            [
                'id' => 1,
                'title' => 'BMW X6 Facelift',
                'slug' => 'bmw-x6-facelift',
                'price' => 500.00,
                'sale_price' => 233.00,
                'image_id' => 143,
                'image_file' => 'car-1.jpg',
                'location_id' => 1,
                'status' => 'publish',
            ],
            [
                'id' => 2,
                'title' => '2019 Honda Clarity',
                'slug' => '2019-honda-clarityt-1',
                'price' => 300.00,
                'sale_price' => 0.00,
                'image_id' => 144,
                'image_file' => 'car-2.jpg',
                'location_id' => 1,
                'status' => 'publish',
            ],
            [
                'id' => 3,
                'title' => '2019 Honda Clarity',
                'slug' => '2019-honda-clarityt',
                'price' => 300.00,
                'sale_price' => 0.00,
                'image_id' => 144,
                'image_file' => 'car-3.jpg',
                'location_id' => 3,
                'status' => 'publish',
            ],
            [
                'id' => 4,
                'title' => '2019 BMW M6 Gran Coupe',
                'slug' => '2019-bmw-m6-gran-coupe',
                'price' => 300.00,
                'sale_price' => 0.00,
                'image_id' => 145,
                'image_file' => 'car-4.jpg',
                'location_id' => 1,
                'status' => 'publish',
            ],
            [
                'id' => 5,
                'title' => '2019 Audi S3',
                'slug' => '2019-audi-s3',
                'price' => 300.00,
                'sale_price' => 0.00,
                'image_id' => 146,
                'image_file' => 'car-5.jpg',
                'location_id' => 5,
                'status' => 'publish',
            ],
            [
                'id' => 6,
                'title' => 'Vinfast Fadil Plus',
                'slug' => 'vinfast-fadil-plus',
                'price' => 400.00,
                'sale_price' => 0.00,
                'image_id' => 147,
                'image_file' => 'car-6.jpg',
                'location_id' => 1,
                'status' => 'publish',
            ],
            [
                'id' => 7,
                'title' => 'Mercedes Benz',
                'slug' => 'mercedes-benz',
                'price' => 200.00,
                'sale_price' => 0.00,
                'image_id' => 148,
                'image_file' => 'car-7.jpg',
                'location_id' => 1,
                'status' => 'publish',
            ],
            [
                'id' => 8,
                'title' => 'Vinfast Lux SA2.0 Plus',
                'slug' => 'vinfast-lux-sa20-plus',
                'price' => 600.00,
                'sale_price' => 0.00,
                'image_id' => 149,
                'image_file' => 'car-8.jpg',
                'location_id' => 1,
                'status' => 'publish',
            ],
            [
                'id' => 9,
                'title' => 'Honda Civic',
                'slug' => 'honda-civic',
                'price' => 450.00,
                'sale_price' => 0.00,
                'image_id' => 150,
                'image_file' => 'car-9.jpg',
                'location_id' => 6,
                'status' => 'publish',
            ],
            [
                'id' => 10,
                'title' => 'Toyota Prius Plus',
                'slug' => 'toyota-prius-plus',
                'price' => 199.00,
                'sale_price' => 0.00,
                'image_id' => 151,
                'image_file' => 'car-10.jpg',
                'location_id' => 7,
                'status' => 'publish',
            ],
            [
                'id' => 11,
                'title' => 'Vinfast Lux V8 (SUV)',
                'slug' => 'vinfast-lux-v8-suv',
                'price' => 250.00,
                'sale_price' => 0.00,
                'image_id' => 152,
                'image_file' => 'car-11.jpg',
                'location_id' => 8,
                'status' => 'publish',
            ],
            [
                'id' => 12,
                'title' => 'Vinfast Lux A2.0 Plus',
                'slug' => 'vinfast-lux-a20-plus',
                'price' => 350.00,
                'sale_price' => 0.00,
                'image_id' => 153,
                'image_file' => 'car-12.jpg',
                'location_id' => 3,
                'status' => 'publish',
            ],
            [
                'id' => 13,
                'title' => 'Vinfast Fadil Standard',
                'slug' => 'vinfast-fadil-standard',
                'price' => 400.00,
                'sale_price' => 0.00,
                'image_id' => 154,
                'image_file' => 'car-12.jpg',
                'location_id' => 1,
                'status' => 'publish',
            ],
        ];

        $ownerId = 103; // Owner user
        $cityMap = [
            1 => 1, // Lagos
            2 => 2, // Abuja
            3 => 3, // Port Harcourt
            5 => 1, // Default to Lagos
            6 => 1, // Default to Lagos
            7 => 1, // Default to Lagos
            8 => 1, // Default to Lagos
        ];

        foreach ($cars as $car) {
            $cityId = $cityMap[$car['location_id']] ?? 1;
            $price = $car['sale_price'] > 0 ? $car['sale_price'] : $car['price'];

            $shop = Shop::create([
                'uuid' => Str::uuid(),
                'user_id' => $ownerId,
                'slug' => $car['slug'],
                'tax' => 0.00,
                'percentage' => 0,
                'phone' => '+234 998 911 9025',
                'open' => 1,
                'visibility' => 1,
                'background_img' => 'img/taxi/' . $car['image_file'],
                'logo_img' => 'img/taxi/' . $car['image_file'],
                'min_amount' => 0.1,
                'status' => 'approved',
                'type' => 1,
                'shop_type' => 'taxi',
                'verify' => 1,
                'r_count' => 0,
                'r_avg' => 0.0,
                'r_sum' => 0.0,
                'o_count' => 0,
                'od_count' => 0,
                'delivery_time' => json_encode(['from' => '01-00', 'to' => '23-00', 'type' => 'hour']),
                'delivery_type' => 1,
                'latitude' => null,
                'longitude' => null,
                'min_price' => $price,
                'max_price' => $price,
                'service_min_price' => $price,
                'service_max_price' => $price,
                'b_count' => 0,
                'b_sum' => 0.0,
                'email_statuses' => null,
            ]);

            ShopTranslation::create([
                'shop_id' => $shop->id,
                'locale' => 'en',
                'title' => $car['title'],
                'description' => 'Professional taxi service - ' . $car['title'],
                'address' => null,
            ]);
        }
    }
}
