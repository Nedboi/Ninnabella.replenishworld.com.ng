<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Invitation;
use App\Models\Service;
use App\Models\Shop;
use App\Models\ShopTranslation;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;

class TestShopOwnerSeeder extends Seeder
{
    public function run(): void
    {
        $name    = env('NINNABELLA_TEST_OWNER_NAME');
        $email   = env('NINNABELLA_TEST_OWNER_EMAIL');
        $password = env('NINNABELLA_TEST_OWNER_PASSWORD');
        $shopName = env('NINNABELLA_TEST_SHOP_NAME', 'Test Spa & Wellness');
        $shopSlug = env('NINNABELLA_TEST_SHOP_SLUG', 'test-spa-wellness');

        if (!$name || !$email || !$password) {
            $this->command->info(
                "TestShopOwnerSeeder: Skipped. Set NINNABELLA_TEST_OWNER_NAME, " .
                "NINNABELLA_TEST_OWNER_EMAIL and NINNABELLA_TEST_OWNER_PASSWORD env vars."
            );
            return;
        }

        $this->command->info("TestShopOwnerSeeder: Creating test shop owner and shop...");

        // --- 1. Create test shop-owner user (idempotent) ---
        $user = User::where('email', $email)->first();
        if (!$user) {
            $passwordHash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);

            $user = User::create([
                'uuid'         => Str::uuid(),
                'firstname'    => $name,
                'lastname'     => 'Owner',
                'email'        => $email,
                'phone'        => '+234 800 999 0000',
                'img'          => '/img/providers/test-owner.jpg',
                'password'     => $passwordHash,
                'active'       => 1,
                'lang'         => 'en',
                'provider_type' => User::PROVIDER_SPA_OWNER,
                'r_avg'        => 0.0,
                'r_count'      => 0,
            ]);

            $this->command->info(
                sprintf("  Created test owner user #%d (%s)", $user->id, $email)
            );

            // Assign 'seller' role (spa_owner maps to seller)
            $sellerRole = Role::where('name', 'seller')->first();
            if ($sellerRole) {
                $user->assignRole('seller');
                $this->command->info("  Assigned 'seller' role to test owner.");
            }
        } else {
            $this->command->info(
                sprintf("  Test owner user #%d (%s) already exists.", $user->id, $email)
            );
        }

        // --- 2. Create test spa shop (idempotent) ---
        $shop = Shop::where('slug', $shopSlug)->first();
        if (!$shop) {
            $shop = Shop::create([
                'uuid'         => Str::uuid(),
                'user_id'      => $user->id,
                'slug'         => $shopSlug,
                'tax'          => 0.00,
                'percentage'   => 0,
                'phone'        => '+234 800 999 0000',
                'open'         => 1,
                'visibility'   => 1,
                'background_img' => '/img/providers/test-spa.jpg',
                'logo_img'     => '/img/providers/test-spa.jpg',
                'min_amount'   => 0.1,
                'status'       => 'approved',
                'type'         => 1,
                'shop_type'    => 'spa',
                'verify'       => 1,
                'r_count'      => 0,
                'r_avg'        => 0.0,
                'r_sum'        => 0.0,
                'o_count'      => 0,
                'od_count'     => 0,
                'delivery_time' => json_encode(['from' => '09:00', 'to' => '18:00', 'type' => 'hour']),
                'delivery_type' => 1,
                'min_price'    => 15000,
                'max_price'    => 50000,
                'service_min_price' => 15000,
                'service_max_price' => 50000,
                'b_count'      => 0,
                'b_sum'        => 0.0,
                'email_statuses' => null,
            ]);

            ShopTranslation::create([
                'shop_id'   => $shop->id,
                'locale'    => 'en',
                'title'     => $shopName,
                'description' => 'A test spa shop for verifying the shop owner dashboard experience.',
                'address'   => 'Victoria Island, Lagos, Nigeria',
            ]);

            $this->command->info(
                sprintf("  Created test shop #%d (%s, slug: %s)", $shop->id, $shopName, $shopSlug)
            );
        } else {
            $this->command->info(
                sprintf("  Test shop #%d (%s) already exists.", $shop->id, $shopName)
            );
            // Ensure the shop is owned by our test user
            if ($shop->user_id !== $user->id) {
                $shop->update(['user_id' => $user->id]);
                $this->command->info("  Re-associated test shop with test owner user.");
            }
        }

        // --- 3. Create Invitation linking owner to shop (idempotent) ---
        $invitation = Invitation::where('user_id', $user->id)
            ->where('shop_id', $shop->id)
            ->first();
        if (!$invitation) {
            Invitation::create([
                'user_id'   => $user->id,
                'shop_id'   => $shop->id,
                'status'    => Invitation::ACCEPTED,
            ]);
            $this->command->info("  Created Invitation linking owner to shop.");
        } else {
            $this->command->info("  Invitation already exists.");
        }

        // --- 4. Create sample spa/massage services under the shop ---
        $spaCategory = Category::where('slug', 'spa')->where('type', 1)->first();
        $subCategoryIds = [];
        if ($spaCategory) {
            $subCategoryIds = Category::where('parent_id', $spaCategory->id)
                ->where('type', 11) // SERVICE type
                ->pluck('id')
                ->toArray();
        }

        $services = Service::whereIn('category_id', $subCategoryIds)
            ->limit(5)
            ->get();

        $sampleServices = [
            ['title' => 'Swedish Massage', 'price' => 15000, 'interval' => 60],
            ['title' => 'Deep Tissue Massage', 'price' => 25000, 'interval' => 90],
            ['title' => 'Hot Stone Therapy', 'price' => 30000, 'interval' => 90],
            ['title' => 'Aromatherapy Facial', 'price' => 20000, 'interval' => 60],
            ['title' => 'Couples Massage Package', 'price' => 50000, 'interval' => 120],
        ];

        foreach ($sampleServices as $sample) {
            $service = $services->isEmpty() ? null : $services->random();
            $categoryId = $service ? $service->category_id : ($subCategoryIds[0] ?? null);

            if (!$categoryId) {
                $this->command->warn("  No spa service categories found; skipping service creation.");
                break;
            }

            $existing = Service::where('shop_id', $shop->id)
                ->where('slug', Str::slug($sample['title']))
                ->first();

            if (!$existing) {
                Service::create([
                    'uuid'          => Str::uuid(),
                    'category_id'   => $categoryId,
                    'shop_id'       => $shop->id,
                    'slug'          => Str::slug($sample['title']),
                    'type'          => 'offline_in',
                    'status'        => 'accepted',
                    'price'         => $sample['price'],
                    'promotional_price' => null,
                    'interval'      => $sample['interval'],
                    'img'           => '/img/providers/test-service.jpg',
                    'equipment'     => 'Massage table, oils, towels',
                    'gender'        => 3,
                    'data'          => json_encode(['delivery_location' => ['studio']]),
                ]);

                $this->command->info(
                    sprintf("  Created service: %s (₦%s)", $sample['title'], $sample['price'])
                );
            } else {
                $this->command->info(
                    sprintf("  Service already exists: %s", $sample['title'])
                );
            }
        }

        // --- 5. Create sample staff/masseuse records under the shop ---
        $sampleStaff = [
            ['firstname' => 'Amara', 'lastname' => 'Nwosu', 'email' => 'amara.test@spa.com', 'phone' => '+234 800 999 0001'],
            ['firstname' => 'Bola', 'lastname' => 'Adebayo', 'email' => 'bola.test@spa.com', 'phone' => '+234 800 999 0002'],
        ];

        foreach ($sampleStaff as $staff) {
            $staffUser = User::where('email', $staff['email'])->first();
            if (!$staffUser) {
                $staffUser = User::create([
                    'uuid'         => Str::uuid(),
                    'firstname'    => $staff['firstname'],
                    'lastname'     => $staff['lastname'],
                    'email'        => $staff['email'],
                    'phone'        => $staff['phone'],
                    'img'          => '/img/providers/test-staff.jpg',
                    'password'     => password_hash('password123', PASSWORD_BCRYPT, ['cost' => 12]),
                    'active'       => 1,
                    'lang'         => 'en',
                    'provider_type' => User::PROVIDER_SPAS_MASSEUSE,
                    'r_avg'        => 0.0,
                    'r_count'      => 0,
                ]);

                $masterRole = Role::where('name', 'master')->first();
                if ($masterRole) {
                    $staffUser->assignRole('master');
                }

                Invitation::create([
                    'user_id' => $staffUser->id,
                    'shop_id' => $shop->id,
                    'status'  => Invitation::ACCEPTED,
                ]);

                $this->command->info(
                    sprintf("  Created staff: %s %s (%s)", $staff['firstname'], $staff['lastname'], $staff['email'])
                );
            } else {
                $this->command->info(
                    sprintf("  Staff already exists: %s %s", $staff['firstname'], $staff['lastname'])
                );
            }
        }

        $this->command->info("");
        $this->command->info("================================================");
        $this->command->info("TEST SHOP OWNER CREDENTIALS");
        $this->command->info("------------------------------------------------");
        $this->command->info(sprintf("  Email:    %s", $email));
        $this->command->info(sprintf("  Password: %s", $password));
        $this->command->info(sprintf("  Shop:     %s (%s)", $shopName, $shopSlug));
        $this->command->info("================================================");
        $this->command->info("");
        $this->command->info(
            "Log in at the frontend login page, then you will be redirected to /provider/spa."
        );
        $this->command->info(
            "The Profile page will also show a 'Shop Owner Dashboard' link."
        );
    }
}
