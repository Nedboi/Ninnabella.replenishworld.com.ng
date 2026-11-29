<?php
declare(strict_types=1);

namespace App\Http\Controllers\API\v1\Dashboard\User;

use App\Helpers\ResponseError;
use App\Models\Payment;
use App\Models\PaymentPayload;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Throwable;

class VendorBankController extends UserBaseController
{
    /**
     * Resolve a Nigerian bank account name via Flutterwave.
     */
    public function resolve(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'account_number' => 'required|string|max:20',
            'bank_code'      => 'required|string|max:10',
        ]);

        try {
            $payment = Payment::where('tag', Payment::TAG_FLUTTER_WAVE)->first();
            $payload = PaymentPayload::where('payment_id', $payment?->id)->first()?->payload;
            $secret  = data_get($payload, 'flw_sk');

            if (empty($secret)) {
                return $this->onErrorResponse(['code' => ResponseError::ERROR_400, 'message' => 'Flutterwave is not configured']);
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $secret,
                'Accept'        => 'application/json',
            ])->get('https://api.flutterwave.com/v3/bank-resolve', [
                'account_number' => $validated['account_number'],
                'account_bank'   => $validated['bank_code'],
            ]);

            $body = json_decode($response->body(), true);

            if (data_get($body, 'status') !== 'success') {
                return $this->onErrorResponse(['code' => ResponseError::ERROR_400, 'message' => data_get($body, 'message', 'Unable to resolve account')]);
            }

            return $this->successResponse(__('errors.' . ResponseError::NO_ERROR, locale: $this->language), [
                'account_name'   => data_get($body, 'data.account_name'),
                'account_number' => data_get($body, 'data.account_number'),
                'bank_id'        => data_get($body, 'data.bank_id'),
            ]);
        } catch (Throwable $e) {
            return $this->onErrorResponse(['code' => ResponseError::ERROR_400, 'message' => $e->getMessage()]);
        }
    }

    /**
     * Save the authenticated vendor's bank account.
     */
    public function save(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'bank_code'      => 'required|string|max:10',
            'bank_name'      => 'required|string|max:191',
            'account_number' => 'required|string|max:20',
            'account_name'   => 'nullable|string|max:191',
        ]);

        /** @var User $user */
        $user = auth('sanctum')->user();

        $user->update([
            'bank_code'      => $validated['bank_code'],
            'bank_name'      => $validated['bank_name'],
            'account_number' => $validated['account_number'],
            'account_name'   => $validated['account_name'] ?? null,
        ]);

        return $this->successResponse(__('errors.' . ResponseError::NO_ERROR, locale: $this->language), [
            'bank_code'      => $user->bank_code,
            'bank_name'      => $user->bank_name,
            'account_number' => $user->account_number,
            'account_name'   => $user->account_name,
        ]);
    }
}