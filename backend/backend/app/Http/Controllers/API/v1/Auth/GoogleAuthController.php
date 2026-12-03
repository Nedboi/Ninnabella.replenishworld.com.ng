<?php
declare(strict_types=1);

namespace App\Http\Controllers\API\v1\Auth;

use App\Helpers\ResponseError;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\AuthService\AccountProvisioningService;
use App\Services\AuthService\AuthByMobilePhone;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class GoogleAuthController extends AuthByMobilePhone
{
    /**
     * Sign in / sign up a regular user with a Google ID token.
     * Accepts { id_token } from the client (Google Identity Services).
     */
    public function google(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'id_token' => 'required|string',
        ]);

        // Verify the ID token with Google's tokeninfo endpoint.
        $response = Http::get('https://oauth2.googleapis.com/tokeninfo', [
            'id_token' => $validated['id_token'],
        ]);

        $info = json_decode($response->body(), true);

        if (empty($info) || (isset($info['error']) && $info['error'] !== '')) {
            return $this->onErrorResponse([
                'code'    => ResponseError::ERROR_400,
                'message' => 'Invalid Google token',
            ]);
        }

        $email = $info['email'] ?? null;
        $emailVerified = ($info['email_verified'] ?? 'false') === 'true' || ($info['email_verified'] ?? false) === true;

        if (empty($email)) {
            return $this->onErrorResponse([
                'code'    => ResponseError::ERROR_400,
                'message' => 'Google account has no email',
            ]);
        }

        $name = trim($info['name'] ?? '');
        $parts = $name !== '' ? explode(' ', $name, 2) : ['User', ''];
        $first = $parts[0] ?: 'User';
        $last  = $parts[1] ?? '';

        $user = User::where('email', $email)->first();

        if (!$user) {
            $user = User::create([
                'uuid'              => Str::uuid()->toString(),
                'firstname'         => $first,
                'lastname'          => $last,
                'email'             => $email,
                'provider_type'     => User::PROVIDER_CUSTOMER,
                'active'            => true,
                'email_verified_at' => $emailVerified ? now() : null,
            ]);
        } elseif (empty($user->email_verified_at) && $emailVerified) {
            $user->email_verified_at = now();
            $user->save();
        }

        // Unified provisioning (role, wallet, preferences)
        $user = (new AccountProvisioningService())->provision($user, User::PROVIDER_CUSTOMER);

        $token = $user->createToken('api_token')->plainTextToken;

        return $this->successResponse(__('errors.' . ResponseError::NO_ERROR, locale: $this->language), [
            'access_token' => $token,
            'token_type'   => 'Bearer',
            'user'         => UserResource::make($user->load('shop')),
        ]);
    }
}