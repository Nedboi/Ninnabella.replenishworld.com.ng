<?php
$f = 'c:/xampp/htdocs/nin/backend/backend/app/Http/Controllers/API/v1/Auth/LoginController.php';
$c = '<?php
declare(strict_types=1);

namespace App\Http\Controllers\API\v1\Auth;

use App\Helpers\ResponseError;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Traits\ApiResponse;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Hash;

class LoginController extends Controller
{
    use ApiResponse;

    /** @param LoginRequest $request @return JsonResponse */
    public function login(LoginRequest $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            '"' . 'email' . '"'    => 'nullable|email',
            '"' . 'phone' . '"'    => 'nullable|numeric',
            '"' . 'password' . '"' => 'required|string',
        ]);

        if ($validator->fails()) {
            return $this->onErrorResponse([
                '"' . 'code' . '"'    => ResponseError::ERROR_400,
                '"' . 'message' . '"' => $validator->errors()->first(),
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
                '"' . 'code' . '"'    => ResponseError::ERROR_400,
                '"' . 'message' . '"' => 'Email or phone is required.',
            ]);
        }

        $user = $query->first();

        if (!$user || !Hash::check($password, $user->password)) {
            return $this->onErrorResponse([
                '"' . 'code' . '"'    => ResponseError::ERROR_102,
                '"' . 'message' . '"' => __('errors.ERROR_102'),
            ]);
        }

        $token = $user->createToken('api_token')->plainTextToken;

        $user->load('shop');

        return $this->successResponse('User successfully login', [
            '"' . 'access_token' . '"' => $token,
            '"' . 'token_type' . '"'   => 'Bearer',
            '"' . 'user' . '"'         => UserResource::make($user),
        ]);
    }

    public function checkPhone()
    {
        return $this->onErrorResponse(['code' => ResponseError::ERROR_400]);
    }

    public function logout()
    {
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
}';
file_put_contents($f, $c);
echo "Done\n";