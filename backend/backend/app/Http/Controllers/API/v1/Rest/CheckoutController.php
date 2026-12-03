<?php
declare(strict_types=1);

namespace App\Http\Controllers\API\v1\Rest;

use App\Models\Payment;
use App\Models\PaymentPayload;
use App\Services\PaymentService\FlutterWaveService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Throwable;

class CheckoutController extends RestBaseController
{
    public function __construct(private FlutterWaveService $service)
    {
    }

    public function initiate(Request $request): JsonResponse
    {
        $gateway = DB::table("settings")->where("key", "payment_gateway")->value("value");
        if ($gateway === "paystack" || !$gateway) {
            return $this->paystack($request);
        }

        $validated = $request->validate([
            'amount'      => 'required|numeric|min:1',
            'model_type'  => 'nullable|string|max:191',
            'model_id'    => 'nullable',
            'title'       => 'nullable|string|max:191',
        ]);

        $payment = Payment::where('tag', Payment::TAG_FLUTTER_WAVE)->first();
        $payload = PaymentPayload::where('payment_id', $payment?->id)->first()?->payload;
        $secret  = data_get($payload, 'flw_sk');

        if (empty($secret)) {
            return response()->json(['status' => false, 'message' => 'Payment gateway is not configured'], 400);
        }

        $frontend = rtrim((string) config('app.frontend_url', 'https://ninnabella.replenishworld.com.ng'), '/');

        $before = [
            'model_type'   => $validated['model_type'] ?? 'shop',
            'model_id'     => $validated['model_id'] ?? 0,
            'price'        => round((float) $validated['amount'], 2),
            'currency'     => 'NGN',
            'title'        => $validated['title'] ?? 'Booking payment',
            'user_id'      => auth('sanctum')->id(),
            'payment_type' => 'payment',
        ];

        try {
            $process = $this->service->makePayment($before, [
                'flw_sk'      => $secret,
                'success_url' => $frontend . '/?payment=success',
                'fail_url'    => $frontend . '/payment/error',
            ]);

            return response()->json([
                'status' => true,
                'data'   => ['url' => data_get($process, 'data.url')],
            ]);
        } catch (Throwable $e) {
            return response()->json(['status' => false, 'message' => $e->getMessage()], 400);
        }
    }

    /**
     * Initialize a Paystack payment (NGN) and return the hosted payment URL.
     * Accepts { amount, email?, title? }.
     */
    public function paystack(Request $request): JsonResponse
    {
        if (!auth("sanctum")->id()) {
            return response()->json(["status" => false, "message" => "Login required to book"], 401);
        }
        $validated = $request->validate([
            'amount' => 'required|numeric|min:1',
            'email'  => 'nullable|email',
            'title'  => 'nullable|string|max:191',
        ]);

        $secret = DB::table("settings")->where("key","paystack_secret_key")->value("value") ?: config("services.paystack.secret_key");
        if (empty($secret)) {
            return response()->json(['status' => false, 'message' => 'Paystack not configured'], 400);
        }

        $user = auth('sanctum')->user();
        $email = $validated['email'] ?? $user?->email ?? 'customer@ninnabella.com';
        $amount = (int) round((float) $validated['amount'] * 100);
        $frontend = rtrim((string) config('app.frontend_url', 'https://ninnabella.replenishworld.com.ng'), '/');
        $reference = 'ninna-' . time() . '-' . Str::random(6);

        try {
            $res = Http::withHeaders([
                'Authorization' => 'Bearer ' . $secret,
                'Content-Type'  => 'application/json',
            ])->post('https://api.paystack.co/transaction/initialize', [
                'email'        => $email,
                'amount'       => $amount,
                'currency'     => 'NGN',
                'callback_url' => $frontend . '/?payment=success',
                'reference'    => $reference,
            ]);

            $body = json_decode($res->body(), true);

            if (data_get($body, 'status') !== true) {
                return response()->json([
                    'status'  => false,
                    'message' => data_get($body, 'message', 'Paystack initialization failed'),
                ], 400);
            }

            return response()->json([
                'status' => true,
                'data'   => ['url' => data_get($body, 'data.authorization_url'), 'reference' => $reference],
            ]);
        } catch (Throwable $e) {
            return response()->json(['status' => false, 'message' => $e->getMessage()], 400);
        }
    }
}
