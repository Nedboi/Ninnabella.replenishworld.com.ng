<?php
declare(strict_types=1);

namespace App\Http\Controllers\API\v1\Auth;

use App\Helpers\ResponseError;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\AuthService\AccountProvisioningService;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class LoginController extends Controller
{
    use ApiResponse;

    public function login(LoginRequest $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'email'    => 'nullable|email',
            'phone'    => 'nullable|numeric',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return $this->onErrorResponse([
                'code'    => ResponseError::ERROR_400,
                'message' => $validator->errors()->first(),
            ]);
        }

        $email    = $request->input('email');
        $phone    = $request->input('phone');
        $password = $request->input('password');

        $query = User::query();

        if ($email) {
            $query->where('email', $email);
        } elseif ($phone) {
            $query->where('phone', $phone);
        } else {
            return $this->onErrorResponse([
                'code'    => ResponseError::ERROR_400,
                'message' => 'Email or phone is required.',
            ]);
        }

        $user = $query->first();

        if (!$user || !Hash::check($password, $user->password)) {
            return $this->onErrorResponse([
                'code'    => ResponseError::ERROR_102,
                'message' => __('errors.ERROR_102'),
            ]);
        }

        $token = $user->createToken('api_token')->plainTextToken;
        $user->load('shop', 'currency');

        $redirectUrl = match ($user->provider_type) {
            User::PROVIDER_SPA_OWNER => '/shop/dashboard',
            User::PROVIDER_SPAS_MASSEUSE => '/provider/masseuse',
            User::PROVIDER_INDEPENDENT_MASSEUSE => '/provider/masseuse',
            User::PROVIDER_TAXI_DRIVER => '/provider/taxi',
            User::PROVIDER_AGENT => '/provider/agent',
            default => '/',
        };

        return $this->successResponse('User successfully login', [
            'access_token' => $token,
            'token_type'   => 'Bearer',
            'redirect_url' => $redirectUrl,
            'user'         => UserResource::make($user),
        ]);
    }

    public function redirectToProvider($provider = 'google')
    {
        $clientId = config('services.google.client_id');
        $redirectUri = config('services.google.redirect_uri');
        $state = Str::random(40);
        session(['google_state' => $state]);

        $url = 'https://accounts.google.com/o/oauth2/v2/auth?' . http_build_query([
            'client_id'     => $clientId,
            'redirect_uri'  => $redirectUri,
            'response_type' => 'code',
            'scope'         => 'openid email profile',
            'state'         => $state,
        ]);

        return redirect($url);
    }

    public function handleProviderCallback(Request $request)
    {
        $state = $request->query('state');
        if (!$state || $state !== session('google_state')) {
            return redirect(rtrim(config('app.frontend_url'), '/') . '/sign-up?error=invalid_state');
        }
        $request->session()->forget('google_state');

        $code = $request->query('code');
        $tokenRes = Http::post('https://oauth2.googleapis.com/token', [
            'client_id'     => config('services.google.client_id'),
            'client_secret' => config('services.google.client_secret'),
            'code'          => $code,
            'grant_type'    => 'authorization_code',
            'redirect_uri'  => config('services.google.redirect_uri'),
        ]);
        $tokens = json_decode($tokenRes->body(), true);
        $idToken = $tokens['id_token'] ?? null;

        if (!$idToken) {
            return redirect(rtrim(config('app.frontend_url'), '/') . '/sign-up?error=no_token');
        }

        $info = json_decode(Http::get('https://oauth2.googleapis.com/tokeninfo', ['id_token' => $idToken])->body(), true);
        $email = $info['email'] ?? null;

        if (!$email) {
            return redirect(rtrim(config('app.frontend_url'), '/') . '/sign-up?error=no_email');
        }

        $user = User::where('email', $email)->first();

        if (!$user) {
            $name = trim($info['name'] ?? 'User');
            $parts = explode(' ', $name, 2);
            $user = User::create([
                'uuid'              => Str::uuid()->toString(),
                'firstname'         => $parts[0] ?: 'User',
                'lastname'          => $parts[1] ?? '',
                'email'             => $email,
                'provider_type'     => User::PROVIDER_CUSTOMER,
                'active'            => true,
                'email_verified_at' => now(),
            ]);
        }

        $user = (new AccountProvisioningService())->provision($user, User::PROVIDER_CUSTOMER);
        $token = $user->createToken('api_token')->plainTextToken;

        return redirect(rtrim(config('app.frontend_url'), '/') . '/?token=' . $token);
    }

    public function checkPhone()
    {
        return $this->onErrorResponse(['code' => ResponseError::ERROR_400]);
    }

    public function logout()
    {
        $user = auth('sanctum')->user();

        if ($user) {
            $user->tokens()->delete();
        }

        return $this->successResponse('Logged out', []);
    }

    public function forgetPassword()
    {
        return $this->onErrorResponse(['code' => ResponseError::ERROR_400]);
    }

    public function forgetPasswordBefore()
    {
        return $this->onErrorResponse(['code' => ResponseError::ERROR_400]);
    }

    public function forgetPasswordVerify()
    {
        return $this->onErrorResponse(['code' => ResponseError::ERROR_400]);
    }

    public function forgetPasswordEmail()
    {
        return $this->onErrorResponse(['code' => ResponseError::ERROR_400]);
    }
}