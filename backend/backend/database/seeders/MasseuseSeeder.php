<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Service;
use App\Models\ServiceMaster;
use App\Models\Category;
use App\Models\Invitation;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;

class MasseuseSeeder extends Seeder
{
    public function run(): void
    {
        $masseuses = [
            [
                'firstname' => 'Adaeze',
                'lastname' => 'Okonkwo',
                'email' => 'adaeze@example.com',
                'phone' => '+234 800 111 0001',
                'img' => '/img/providers/adaeze.jpg',
            ],
            [
                'firstname' => 'Chioma',
                'lastname' => 'Nwosu',
                'email' => 'chioma@example.com',
                'phone' => '+234 800 111 0002',
                'img' => '/img/providers/chioma.jpg',
            ],
            [
                'firstname' => 'Zainab',
                'lastname' => 'Ibrahim',
                'email' => 'zainab@example.com',
                'phone' => '+234 800 111 0003',
                'img' => '/img/providers/zainab.jpg',
            ],
            [
                'firstname' => 'Fatima',
                'lastname' => 'Ahmed',
                'email' => 'fatima@example.com',
                'phone' => '+234 800 111 0004',
                'img' => '/img/providers/fatima.jpg',
            ],
            [
                'firstname' => 'Grace',
                'lastname' => 'Adebayo',
                'email' => 'grace@example.com',
                'phone' => '+234 800 111 0005',
                'img' => '/img/providers/grace.jpg',
            ],
        ];

        // Get services under Spa subcategories (not the Spa MAIN category itself)
        $spaCategory = Category::where('slug', 'spa')->where('type', 1)->first();
        $subCategoryIds = [];
        if ($spaCategory) {
            $subCategoryIds = Category::where('parent_id', $spaCategory->id)
                ->where('type', 11) // SERVICE type
                ->pluck('id')
                ->toArray();
        }

        $services = Service::whereIn('category_id', $subCategoryIds)->limit(5)->get();

        foreach ($masseuses as $masseuseData) {
            $user = User::where('email', $masseuseData['email'])->first();

            if (!$user) {
                $user = User::create([
                    'uuid' => Str::uuid(),
                    'firstname' => $masseuseData['firstname'],
                    'lastname' => $masseuseData['lastname'],
                    'email' => $masseuseData['email'],
                    'phone' => $masseuseData['phone'],
                    'img' => $masseuseData['img'],
                    'password' => '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
                    'active' => 1,
                    'lang' => 'en',
                    'provider_type' => 'independent_masseuse',
                    'r_avg' => rand(40, 50) / 10,
                    'r_count' => rand(5, 30),
                ]);

                // Assign 'master' role using Spatie
                $masterRole = Role::where('name', 'master')->first();
                if ($masterRole && !$user->hasRole('master')) {
                    $user->assignRole('master');
                }

                // Create Invitation record with ACCEPTED status (independent - no shop)
                Invitation::create([
                    'user_id' => $user->id,
                    'shop_id' => null,
                    'status' => Invitation::ACCEPTED,
                ]);
            }

            // Create ServiceMaster record linking to a random service (independent - no shop)
            $service = $services->isEmpty() ? null : $services->random();
            if ($service) {
                $existingSm = ServiceMaster::where('master_id', $user->id)->first();
                if (!$existingSm) {
                    ServiceMaster::create([
                        'service_id' => $service->id,
                        'master_id' => $user->id,
                        'shop_id' => null,
                        'price' => $service->price,
                        'interval' => $service->interval,
                        'active' => true,
                        'type' => $service->type,
                        'gender' => $service->gender,
                    ]);
                }
            }
        }
    }
}
