<?php
declare(strict_types=1);

namespace App\Http\Controllers\API\v1\Rest;

use App\Models\Payment;
use App\Models\PaymentPayload;
use App\Services\PaymentService\FlutterWaveService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Throwable;

class CheckoutController extends RestBaseController
{
    public function __construct(private FlutterWaveService $service)
    {
    }

    /**
     * Initiate a Flutterwave payment link for any service (spa, taxi, shortlet, massage).
     */
    public function initiate(Request $request): JsonResponse
    {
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
            return response()->json([
                'status'  => false,
                'message' => 'Payment gateway is not configured',
            ], 400);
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
            return response()->json([
                'status'  => false,
                'message' => $e->getMessage(),
            ], 400);
        }
    }
}