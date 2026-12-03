<?php
declare(strict_types=1);

namespace App\Services\AuthService;

use App\Models\Shop;
use App\Models\User;
use App\Models\WhatsappNotificationPreference;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;

class AccountProvisioningService
{
    /**
     * Idempotently provision a user's account: role, shop, wallet, preferences.
     * Safe to call on every login/registration — no duplicates, no overwrites.
     */
    public function provision(User $user, ?string $providerType = null): User
    {
        $providerType = $providerType ?: ($user->provider_type ?? User::PROVIDER_CUSTOMER);

        DB::transaction(function () use ($user, $providerType) {
            // 1. Role assignment
            $roleByProvider = [
                User::PROVIDER_CUSTOMER         => 'user',
                User::PROVIDER_INDEPENDENT_MASSEUSE => 'master',
                User::PROVIDER_SPAS_MASSEUSE    => 'master',
                User::PROVIDER_TAXI_DRIVER      => 'deliveryman',
                User::PROVIDER_SPA_OWNER        => 'seller',
                User::PROVIDER_AGENT            => 'seller',
            ];
            $role = $roleByProvider[$providerType] ?? 'user';

            if (!$user->hasAnyRole(Role::query()->pluck('name')->toArray())) {
                $user->syncRoles($role);
            }

            // Providers get the seller role (for seller features) without removing their provider role.
            if ($providerType !== User::PROVIDER_CUSTOMER && !$user->hasRole('seller')) {
                $user->assignRole('seller');
            }

            // 2. Provider shop
            if ($providerType !== User::PROVIDER_CUSTOMER && !$user->shop) {
                $this->createProviderShop($user, $providerType);
            }

            // 3. Wallet (idempotent)
            if (!$user->wallet) {
                $user->wallet()->create(['uuid' => Str::uuid()->toString()]);
            }

            // 4. WhatsApp notification preferences (never overwrite consent)
            if (!WhatsappNotificationPreference::forUser($user)) {
                WhatsappNotificationPreference::create([
                    'user_id'        => $user->id,
                    'phone'          => $user->whatsapp_number ?: $user->phone,
                    'marketing_opt_in' => false,
                ]);
            }
        });

        return $user->load('shop');
    }

    /**
     * Create a shop for a provider with the correct type.
     */
    private function createProviderShop(User $user, string $providerType): Shop
    {
        $shopTypeByProvider = [
            User::PROVIDER_SPA_OWNER        => Shop::SHOP_TYPE_SPA,
            User::PROVIDER_SPAS_MASSEUSE    => Shop::SHOP_TYPE_SPA,
            User::PROVIDER_TAXI_DRIVER      => Shop::SHOP_TYPE_TAXI,
            User::PROVIDER_INDEPENDENT_MASSEUSE => Shop::SHOP_TYPE_GENERAL,
            User::PROVIDER_AGENT            => Shop::SHOP_TYPE_SHORTLET,
        ];
        $shopType = $shopTypeByProvider[$providerType] ?? Shop::SHOP_TYPE_GENERAL;

        $title = trim(($user->firstname ?? '') . ' ' . ($user->lastname ?? ''));
        $title = $title !== '' ? $title . "'s Shop" : 'My Shop';

        $shop = Shop::create([
            'user_id'       => $user->id,
            'uuid'          => Str::uuid()->toString(),
            'slug'          => Str::slug($title) . '-' . Str::lower(Str::random(6)),
            'status'        => Shop::APPROVED,
            'type'          => Shop::TYPE_SHOP,
            'shop_type'     => $shopType,
            'open'          => true,
            'visibility'    => true,
            'tax'           => 0,
            'percentage'    => 0,
            'min_amount'    => 0,
            'latitude'      => 0,
            'longitude'     => 0,
            'delivery_time' => '{"from":"00:00","to":"23:59","type":"day"}',
        ]);

        $shop->translations()->create(['locale' => 'en', 'title' => $title]);

        return $shop;
    }
}