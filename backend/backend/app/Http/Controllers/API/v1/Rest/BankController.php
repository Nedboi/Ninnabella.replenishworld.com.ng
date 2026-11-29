<?php
declare(strict_types=1);

namespace App\Http\Controllers\API\v1\Rest;

use App\Helpers\ResponseError;
use App\Models\Payment;
use App\Models\PaymentPayload;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class BankController extends RestBaseController
{
    /**
     * Fallback list of major Nigerian banks (used when Flutterwave is unreachable).
     */
    private const FALLBACK_BANKS = [
        ['id' => 1, 'code' => '058', 'name' => 'Guaranty Trust Bank'],
        ['id' => 2, 'code' => '011', 'name' => 'First Bank of Nigeria'],
        ['id' => 3, 'code' => '033', 'name' => 'United Bank For Africa'],
        ['id' => 4, 'code' => '044', 'name' => 'Access Bank'],
        ['id' => 5, 'code' => '023', 'name' => 'Zenith Bank'],
        ['id' => 6, 'code' => '035', 'name' => 'Ecobank Nigeria'],
        ['id' => 7, 'code' => '014', 'name' => 'Fidelity Bank'],
        ['id' => 8, 'code' => '026', 'name' => 'Stanbic IBTC Bank'],
        ['id' => 9, 'code' => '050', 'name' => 'Unity Bank'],
        ['id' => 10, 'code' => '032', 'name' => 'Union Bank of Nigeria'],
        ['id' => 11, 'code' => '063', 'name' => 'Access Bank (Diamond)'],
        ['id' => 12, 'code' => '301', 'name' => 'Access Bank'],
        ['id' => 13, 'code' => '999', 'name' => 'OPay'],
        ['id' => 14, 'code' => '999992', 'name' => 'OPay'],
        ['id' => 15, 'code' => '100004', 'name' => 'Kuda Bank'],
        ['id' => 16, 'code' => '090270', 'name' => 'Carbon'],
        ['id' => 17, 'code' => '090175', 'name' => 'Paga'],
        ['id' => 18, 'code' => '120002', 'name' => 'Moniepoint MFB'],
        ['id' => 19, 'code' => '090463', 'name' => 'First City Monument Bank'],
        ['id' => 20, 'code' => '214', 'name' => 'FSDH Merchant Bank'],
    ];

    /**
     * List Nigerian banks (from Flutterwave, cached; falls back to a static list).
     */
    public function index(): JsonResponse
    {
        $banks = Cache::remember('ng-banks', 3600, function () {
            try {
                $payment = Payment::where('tag', Payment::TAG_FLUTTER_WAVE)->first();
                $payload = PaymentPayload::where('payment_id', $payment?->id)->first()?->payload;
                $secret  = data_get($payload, 'flw_sk');

                if ($secret) {
                    $response = Http::withHeaders([
                        'Authorization' => 'Bearer ' . $secret,
                        'Accept'        => 'application/json',
                    ])->get('https://api.flutterwave.com/v3/banks/NG');

                    $body = json_decode($response->body(), true);
                    $data = data_get($body, 'data', []);

                    if (!empty($data)) {
                        return array_map(fn ($bank) => [
                            'id'   => $bank['id'] ?? null,
                            'code' => $bank['code'] ?? '',
                            'name' => $bank['name'] ?? '',
                        ], $data);
                    }
                }
            } catch (\Throwable $e) {
                // fall through to static list
            }

            return self::FALLBACK_BANKS;
        });

        return $this->successResponse(
            __('errors.' . ResponseError::NO_ERROR, locale: $this->language),
            $banks
        );
    }
}