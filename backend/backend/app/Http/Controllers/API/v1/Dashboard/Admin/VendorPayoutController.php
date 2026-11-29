<?php
declare(strict_types=1);

namespace App\Http\Controllers\API\v1\Dashboard\Admin;

use App\Helpers\ResponseError;
use App\Models\Payout;
use App\Models\User;
use App\Services\PaymentService\FlutterWaveService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Throwable;

class VendorPayoutController extends AdminBaseController
{
    /**
     * Pay a vendor: collect from admin balance, take commission, transfer the
     * remainder to the vendor's saved Nigerian bank account via Flutterwave.
     */
    public function payVendor(Request $request, FlutterWaveService $service): JsonResponse
    {
        $validated = $request->validate([
            'user_id'           => 'required|integer|exists:users,id',
            'amount'            => 'required|numeric|min:1',
            'commission_percent'=> 'nullable|numeric|min:0|max:100',
            'narration'         => 'nullable|string|max:255',
        ]);

        /** @var User $vendor */
        $vendor = User::find($validated['user_id']);

        if (empty($vendor->bank_code) || empty($vendor->account_number)) {
            return $this->onErrorResponse(['code' => ResponseError::ERROR_400, 'message' => 'Vendor has no bank account configured']);
        }

        $gross      = round((float) $validated['amount'], 2);
        $commission = round($gross * ((float) ($validated['commission_percent'] ?? 0) / 100), 2);
        $net        = round($gross - $commission, 2);

        if ($net <= 0) {
            return $this->onErrorResponse(['code' => ResponseError::ERROR_400, 'message' => 'Net payout must be greater than zero']);
        }

        try {
            $transfer = $service->transferPayout([
                'account_bank'   => $vendor->bank_code,
                'account_number' => $vendor->account_number,
                'amount'         => $net,
                'currency'       => 'NGN',
                'reference'      => 'payout-' . $vendor->id . '-' . Str::upper(Str::random(8)),
                'narration'      => $validated['narration'] ?? 'Vendor payout',
            ]);

            $payout = Payout::create([
                'status'      => Payout::STATUS_PENDING,
                'created_by'  => auth('sanctum')->id(),
                'approved_by' => auth('sanctum')->id(),
                'price'       => $net,
                'cause'       => 'Vendor payout to ' . $vendor->firstname,
                'answer'      => json_encode($transfer),
            ]);

            return $this->successResponse(__('errors.' . ResponseError::NO_ERROR, locale: $this->language), [
                'payout_id'     => $payout->id,
                'gross'         => $gross,
                'commission'    => $commission,
                'net'           => $net,
                'transfer'      => $transfer,
            ]);
        } catch (Throwable $e) {
            return $this->onErrorResponse(['code' => ResponseError::ERROR_400, 'message' => $e->getMessage()]);
        }
    }
}