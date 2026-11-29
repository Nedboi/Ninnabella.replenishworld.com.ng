<?php

declare(strict_types=1);

namespace App\Http\Requests\Whatsapp;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth('sanctum')->check() && auth('sanctum')->user()->hasRole('admin');
    }

    public function rules(): array
    {
        return [
            'whatsapp_enabled' => 'sometimes|boolean',
            'whatsapp_access_token' => 'sometimes|string',
            'whatsapp_phone_number_id' => 'sometimes|string',
            'whatsapp_business_account_id' => 'sometimes|string',
            'whatsapp_webhook_verify_token' => 'sometimes|string',
            'whatsapp_api_version' => 'sometimes|string',
        ];
    }
}
