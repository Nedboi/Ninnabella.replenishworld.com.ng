<?php
declare(strict_types=1);

namespace App\Services\PaymentService;

use App\Models\Payment;
use App\Models\PaymentPayload;
use App\Models\PaymentProcess;
use App\Models\Payout;
use App\Models\User;
use Exception;
use Http;
use Illuminate\Database\Eloquent\Model;
use Str;
use Throwable;

class FlutterWaveService extends BaseService
{
    protected function getModelClass(): string
    {
        return Payout::class;
    }

    /**
     * @param array $data
     * @return PaymentProcess|Model
     * @throws Throwable
     */
    public function processTransaction(array $data): Model|PaymentProcess
    {
        $payment = Payment::where('tag', Payment::TAG_FLUTTER_WAVE)->first();

        $paymentPayload = PaymentPayload::where('payment_id', $payment?->id)->first();

//        if (empty($paymentPayload)) {
//            $paymentPayload = PaymentPayload::updateOrCreate([
//                'payment_id' => $payment?->id
//            ], [
//                'payload' => [
//                    'flw_sk'   => 'FLWSECK_TEST-c50755cf332df1bccfee03c523727d67-X',
//                    'currency' => Currency::whereDefault(1)->first()?->title ?? 'USD',
//                ]
//            ]);
//        }

        $payload        = $paymentPayload?->payload;

        $host = request()->getSchemeAndHttpHost();

        $headers = [
            'Accept'        => 'application/json',
            'Content-Type'  => 'application/json',
            'Authorization' => 'Bearer ' . data_get($payload, 'flw_sk')
        ];

        [$key, $before] = $this->getPayload($data, $payload);

        $modelId    = data_get($before, 'model_id');
        $totalPrice = round(data_get($before, 'total_price'), 2) / 100;

        $trxRef     = "$modelId-" . time();

        /** @var User $user */
        $user       = auth('sanctum')->user();

        $data = [
            'tx_ref'            => $trxRef,
            'amount'            => $totalPrice,
            'currency'          => Str::upper(data_get($before, 'currency')),
            'payment_options'   => 'card,account,ussd,mobilemoneyghana,mobilemoneyfranco',
            'redirect_url'      => "$host/payment-success?$key=$modelId&lang=$this->language",
            'customer'          => [
                'name'          => "$user?->firstname $user?->lastname",
                'phonenumber'   => $user?->phone,
                'email'         => $user?->email
            ],
            'customizations'    => [
                'title'         => data_get($payload, 'title', ''),
                'description'   => data_get($payload, 'description', ''),
                'logo'          => data_get($payload, 'logo', ''),
            ]
        ];

        $request = Http::withHeaders($headers)->post('https://api.flutterwave.com/v3/payments', $data);

        $body = json_decode($request->body());

        if (data_get($body, 'status') === 'error') {
            throw new Exception(data_get($body, 'message'));
        }

        return PaymentProcess::updateOrCreate([
            'user_id'    => auth('sanctum')->id(),
            'model_type' => data_get($before, 'model_type'),
            'model_id'   => data_get($before, 'model_id'),
        ], [
            'id'    => $trxRef,
            'data'  => array_merge([
                'url' => data_get($body, 'data.link'),
                'payment_id' => $payment->id,
            ], $before)
        ]);
    }

    /**
     * Transfer funds to a vendor's Nigerian bank account via Flutterwave.
     *
     * @param array $data  account_bank, account_number, amount, currency, reference, narration
     * @return array
     * @throws Throwable
     */
    public function transferPayout(array $data): array
    {
        $payment = Payment::where('tag', Payment::TAG_FLUTTER_WAVE)->first();
        $payload = PaymentPayload::where('payment_id', $payment?->id)->first()?->payload;
        $secret  = data_get($payload, 'flw_sk');

        if (empty($secret)) {
            throw new Exception('Flutterwave secret key is not configured');
        }

        $body = [
            'account_bank'    => $data['account_bank'],
            'account_number'  => $data['account_number'],
            'amount'          => round((float) $data['amount'], 2),
            'currency'        => $data['currency'] ?? 'NGN',
            'debit_currency'  => 'NGN',
            'reference'       => $data['reference'] ?? ('payout-' . time() . '-' . Str::random(6)),
            'narration'       => $data['narration'] ?? 'Vendor payout',
        ];

        $request = Http::withHeaders([
            'Authorization' => 'Bearer ' . $secret,
            'Accept'        => 'application/json',
            'Content-Type'  => 'application/json',
        ])->post('https://api.flutterwave.com/v3/transfers', $body);

        $response = json_decode($request->body(), true);

        if (data_get($response, 'status') !== 'success') {
            throw new Exception(data_get($response, 'message', 'Transfer failed'));
        }

        return data_get($response, 'data', []);
    }

}
