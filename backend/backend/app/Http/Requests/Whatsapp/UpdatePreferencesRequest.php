<?php

declare(strict_types=1);

namespace App\Http\Requests\Whatsapp;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePreferencesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth('sanctum')->check();
    }

    public function rules(): array
    {
        return [
            'whatsapp_enabled' => 'sometimes|boolean',
            'phone' => 'sometimes|string|max:20',
            'notify_messages' => 'sometimes|boolean',
            'notify_orders' => 'sometimes|boolean',
            'notify_product_alerts' => 'sometimes|boolean',
            'notify_price_drops' => 'sometimes|boolean',
            'notify_enquiries' => 'sometimes|boolean',
            'notify_marketing' => 'sometimes|boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'phone.max' => 'Phone number is too long',
        ];
    }
}
