<?php
declare(strict_types=1);

namespace App\Services\AuthService;

use App\Helpers\ResponseError;
use App\Http\Resources\UserResource;
use App\Models\Shop;
use App\Models\User;
use App\Models\WhatsappNotificationPreference;
use App\Services\CoreService;
use App\Services\SMSGatewayService\SMSBaseService;
use App\Services\UserServices\UserService;
use App\Services\UserServices\UserWalletService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;
use Throwable;

class AuthByMobilePhone extends CoreService
{
    /**
     * @return string
     */
    protected function getModelClass(): string
    {
        return User::class;
    }

    /**
     * @param array $array
     * @return JsonResponse
     */
    public function authentication(array $array): JsonResponse
    {
        $phone = preg_replace('/\D/', '', data_get($array, 'phone'));

        $sms = (new SMSBaseService)->smsGateway($phone);

        if (!data_get($sms, 'status')) {

            return $this->onErrorResponse([
                'code'    => ResponseError::ERROR_400,
                'message' => data_get($sms, 'message', '')
            ]);

        }

        return $this->successResponse(__('errors.' . ResponseError::SUCCESS, locale: $this->language), [
            'verifyId'  => data_get($sms, 'verifyId'),
            'phone'     => data_get($sms, 'phone'),
            'message'   => data_get($sms, 'message', '')
        ]);
    }

    /**
     * @param array $array
     * @return JsonResponse
     */
    public function confirmOPTCode(array $array): JsonResponse
    {
        if (data_get($array, 'type') !== 'firebase') {

            $data = Cache::get('sms-' . data_get($array, 'verifyId'));

            if (empty($data)) {
                return $this->onErrorResponse([
                    'code'      => ResponseError::ERROR_404,
                    'message'   => __('errors.' . ResponseError::ERROR_404, locale: $this->language)
                ]);
            }

            if (Carbon::parse(data_get($data, 'expiredAt')) < now()) {
                return $this->onErrorResponse([
                    'code'      => ResponseError::ERROR_203,
                    'message'   => __('errors.' . ResponseError::ERROR_203, locale: $this->language)
                ]);
            }

            if ((int)data_get($data, 'OTPCode') !== (int)data_get($array, 'verifyCode')) {
                return $this->onErrorResponse([
                    'code'      => ResponseError::ERROR_201,
                    'message'   => __('errors.' . ResponseError::ERROR_201, locale: $this->language)
                ]);
            }

            $user = $this->model()->where('phone', data_get($data, 'phone'))->first();

        } else {
            $phone = preg_replace('/\D/', '', (string)data_get($array, 'phone'));
            $data['phone']      = $phone;
            $data['email']      = data_get($array, 'email');
            $data['referral']   = data_get($array, 'referral');
            $data['firstname']  = data_get($array, 'firstname', $phone);
            $data['lastname']   = data_get($array, 'lastname');
            $data['password']   = data_get($array, 'password');
            $data['gender']     = data_get($array, 'gender', 'male');
        }

        if (empty($user)) {
            try {
                $phone = preg_replace('/\D/', '', (string)data_get($data, 'phone'));
                $providerType = data_get($data, 'provider_type', User::PROVIDER_CUSTOMER);
                $user = $this->model()
                    ->updateOrCreate([
                        'phone'             => $phone
                    ], [
                        'phone'             => $phone,
                        'email'             => data_get($data, 'email'),
                        'referral'          => data_get($data, 'referral'),
                        'active'            => 1,
                        'phone_verified_at' => now(),
                        'firstname'         => data_get($data, 'firstname', $phone),
                        'lastname'          => data_get($data, 'lastname'),
                        'gender'            => data_get($data, 'gender'),
                        'password'          => bcrypt(data_get($data, 'password', 'password')),
                        'provider_type'     => $providerType,
                    ]);
            } catch (Throwable $e) {
                $this->error($e);
                return $this->onErrorResponse([
                    'code'    => ResponseError::ERROR_400,
                    'message' => 'Email or phone already exist',
                ]);
            }

            (new UserService)->notificationSync($user);

            $user->emailSubscription()->updateOrCreate([
                'user_id' => $user->id
            ], [
                'active' => true
            ]);

            // Create WhatsApp notification preference with phone opt-in
            WhatsappNotificationPreference::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'phone'             => $phone,
                    'phone_verified'    => true,
                    'consent_at'        => now(),
                    'consent_source'    => 'registration',
                    'whatsapp_enabled'  => true,
                ]
            );
        }

        // Assign role based on provider_type
        $roleByProvider = [
            User::PROVIDER_CUSTOMER         => 'user',
            User::PROVIDER_INDEPENDENT_MASSEUSE => 'master',
            User::PROVIDER_SPAS_MASSEUSE    => 'master',
            User::PROVIDER_TAXI_DRIVER      => 'deliveryman',
            User::PROVIDER_SPA_OWNER        => 'seller',
            User::PROVIDER_AGENT            => 'seller',
        ];
        $assignedRole = $roleByProvider[$user->provider_type] ?? 'user';

        if (!$user->hasAnyRole(Role::query()->pluck('name')->toArray())) {
            $user->syncRoles($assignedRole);
        }

        // Every vendor (provider) gets a shop so they can use seller features
        // such as adding stories from their dashboard. Customers are excluded.
        if ($user->provider_type !== User::PROVIDER_CUSTOMER) {
            if (!$user->shop) {
                $this->createProviderShop($user);
            }
            if (!$user->hasRole('seller')) {
                $user->assignRole('seller');
            }
        }

        if (empty($user->wallet?->uuid)) {
            $user = (new UserWalletService)->create($user);
        }

        $token = $user->createToken('api_token')->plainTextToken;

        Cache::forget('sms-' . data_get($array, 'verifyId'));

        return $this->successResponse(__('errors.' . ResponseError::NO_ERROR, locale: $this->language), [
            'access_token'  => $token,
            'token_type'    => 'Bearer',
            'user'          => UserResource::make($user->load('shop')),
        ]);

    }

    /**
     * @param array $data
     * @return JsonResponse
     */
    public function forgetPasswordBefore(array $data): JsonResponse
    {
        $user = User::where('phone', data_get($data, 'phone'))->first();

        if (empty($user)) {
            return $this->onErrorResponse(['code' => ResponseError::ERROR_404]);
        }

        return $this->successResponse(__('errors.' . ResponseError::ERROR_400, locale: $this->language));
    }

    /**
     * @param array $data
     * @return JsonResponse
     */
    public function forgetPasswordVerify(array $data): JsonResponse
    {
        $user = User::where('phone', str_replace('+', '', data_get($data, 'phone')))->first();

        if (empty($user)) {
            return $this->onErrorResponse(['code' => ResponseError::ERROR_404]);
        }

        $user->update([
            'password' => bcrypt(data_get($data, 'password')),
        ]);

        $token = $user->createToken('api_token')->plainTextToken;

        return $this->successResponse('User successfully login', [
            'access_token'  => $token,
            'user'          => UserResource::make($user),
        ]);
    }

    /**
     * Create a shop for a provider so they can use seller features (e.g. stories).
     * Maps the provider type to a shop type and seeds a default translation.
     *
     * @param User $user
     * @return Shop
     */
    private function createProviderShop(User $user): Shop
    {
        $shopTypeByProvider = [
            User::PROVIDER_SPA_OWNER        => Shop::SHOP_TYPE_SPA,
            User::PROVIDER_SPAS_MASSEUSE    => Shop::SHOP_TYPE_SPA,
            User::PROVIDER_TAXI_DRIVER      => Shop::SHOP_TYPE_TAXI,
            User::PROVIDER_INDEPENDENT_MASSEUSE => Shop::SHOP_TYPE_GENERAL,
            User::PROVIDER_AGENT            => Shop::SHOP_TYPE_SHORTLET,
        ];
        $shopType = $shopTypeByProvider[$user->provider_type] ?? Shop::SHOP_TYPE_GENERAL;

        $title = trim(($user->firstname ?? '') . ' ' . ($user->lastname ?? ''));
        $title = $title !== '' ? $title . "'s Shop" : 'My Shop';

        $shop = Shop::create([
            'user_id'    => $user->id,
            'uuid'       => Str::uuid()->toString(),
            'slug'       => Str::slug($title) . '-' . Str::lower(Str::random(6)),
            'status'     => Shop::APPROVED,
            'type'       => Shop::TYPE_SHOP,
            'shop_type'  => $shopType,
            'open'       => true,
            'visibility' => true,
            'tax'        => 0,
            'percentage' => 0,
            'min_amount' => 0,
            'latitude'   => 0,
            'longitude'  => 0,
            'delivery_time' => '{"from":"00:00","to":"23:59","type":"day"}',
        ]);

        $shop->translations()->create([
            'locale' => 'en',
            'title'  => $title,
        ]);

        return $shop;
    }

    /**
     * Password-based registration (no OTP) for customers and providers.
     * Accepts { email|phone, password, provider_type }.
     */
    public function passwordRegister(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email'         => 'nullable|email',
            'phone'         => 'nullable',
            'password'      => 'required|string|min:4',
            'provider_type' => 'nullable|string|in:customer,independent_masseuse,spa_masseuse,taxi_driver,spa_owner,agent',
        ]);

        $email = $validated['email'] ?? null;
        $phone = $validated['phone'] ?? null;

        if (!$email && !$phone) {
            return $this->onErrorResponse(['code' => ResponseError::ERROR_400, 'message' => 'Email or phone is required']);
        }

        $user = User::where('email', $email)->orWhere('phone', $phone)->first();

        // If the account exists but has no password (e.g. created via Google),
        // complete it by setting the password instead of rejecting.
        if ($user && empty($user->password)) {
            $user->password = bcrypt($validated['password']);
            $user->save();
            $user = (new AccountProvisioningService())->provision($user, $providerType);
            $token = $user->createToken('api_token')->plainTextToken;
            return $this->successResponse(__('errors.' . ResponseError::NO_ERROR, locale: $this->language), [
                'access_token' => $token,
                'token_type'   => 'Bearer',
                'user'         => UserResource::make($user->load('shop')),
            ]);
        }

        if ($user) {
            return $this->onErrorResponse(['code' => ResponseError::ERROR_102, 'message' => __('errors.ERROR_102')]);
        }

        $providerType = $validated['provider_type'] ?? User::PROVIDER_CUSTOMER;

        $user = User::create([
            'uuid'          => Str::uuid()->toString(),
            'firstname'     => 'New',
            'lastname'      => 'User',
            'email'         => $email,
            'phone'         => $phone,
            'password'      => bcrypt($validated['password']),
            'provider_type' => $providerType,
            'active'        => true,
        ]);

        // Unified provisioning (role, shop, wallet, preferences)
        $user = (new AccountProvisioningService())->provision($user, $providerType);

        $token = $user->createToken('api_token')->plainTextToken;

        return $this->successResponse(__('errors.' . ResponseError::NO_ERROR, locale: $this->language), [
            'access_token' => $token,
            'token_type'   => 'Bearer',
            'user'         => UserResource::make($user->load('shop')),
        ]);
    }

}
