<?php

declare(strict_types=1);

namespace App\Services\WhatsappService;

use App\Models\WhatsappNotificationLog;
use App\Models\WhatsappSetting;
use Exception;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class WhatsappService
{
    const API_VERSION = 'v18.0';

    const STATUS_SENT   = 'sent';
    const STATUS_DELIVERED = 'delivered';
    const STATUS_READ   = 'read';
    const STATUS_FAILED = 'failed';

    protected string $accessToken;
    protected string $phoneNumberId;
    protected string $apiVersion;
    protected bool $enabled;

    public function __construct()
    {
        $this->enabled     = WhatsappSetting::get('whatsapp_enabled', config('services.whatsapp.enabled', 'false')) === 'true';
        $this->accessToken = WhatsappSetting::get('whatsapp_access_token', config('services.whatsapp.access_token', ''));
        $this->phoneNumberId = WhatsappSetting::get('whatsapp_phone_number_id', config('services.whatsapp.phone_number_id', ''));
        $this->apiVersion  = WhatsappSetting::get('whatsapp_api_version', config('services.whatsapp.api_version', self::API_VERSION));
    }

    public function isEnabled(): bool
    {
        return $this->enabled && !empty($this->accessToken) && !empty($this->phoneNumberId);
    }

    public function sendText(string $to, string $text, array $buttons = []): array
    {
        if (!$this->isEnabled()) {
            return ['success' => false, 'error' => 'WhatsApp not configured or disabled'];
        }

        $payload = [
            'messaging_product' => 'whatsapp',
            'to'                => $this->formatPhone($to),
            'type'              => 'text',
            'text'              => ['body' => $text],
        ];

        if (!empty($buttons)) {
            $payload['text'] = array_merge($payload['text'], [
                'preview_url' => false,
            ]);
            // Interactive buttons for text are not supported, use interactive type instead
            if (count($buttons) > 0) {
                $payload['type'] = 'interactive';
                $payload['interactive'] = [
                    'type' => 'button',
                    'body' => ['text' => $text],
                    'action' => [
                        'buttons' => array_map(fn($btn) => [
                            'type' => 'reply',
                            'reply' => ['id' => $btn['id'] ?? Str::uuid()->toString(), 'title' => $btn['title']],
                        ], $buttons),
                    ],
                ];
                unset($payload['text']);
            }
        }

        return $this->send($payload);
    }

    public function sendTemplate(string $to, string $templateName, array $variables = [], string $languageCode = 'en'): array
    {
        if (!$this->isEnabled()) {
            return ['success' => false, 'error' => 'WhatsApp not configured or disabled'];
        }

        $components = [];

        if (!empty($variables)) {
            $components[] = [
                'type' => 'body',
                'parameters' => array_map(fn($var) => [
                    'type' => 'text',
                    'text' => (string) $var,
                ], $variables),
            ];
        }

        $payload = [
            'messaging_product' => 'whatsapp',
            'to'                => $this->formatPhone($to),
            'type'              => 'template',
            'template'          => [
                'name'      => $templateName,
                'language'  => ['code' => $languageCode],
                'components' => $components,
            ],
        ];

        return $this->send($payload);
    }

    public function sendInteractiveButtons(string $to, string $bodyText, string $headerText, array $buttons): array
    {
        if (!$this->isEnabled()) {
            return ['success' => false, 'error' => 'WhatsApp not configured or disabled'];
        }

        $payload = [
            'messaging_product' => 'whatsapp',
            'to'                => $this->formatPhone($to),
            'type'              => 'interactive',
            'interactive'       => [
                'type' => 'button',
                'body' => ['text' => $bodyText],
                'action' => [
                    'buttons' => array_map(fn($btn, $index) => [
                        'type' => 'reply',
                        'reply' => [
                            'id' => $btn['id'] ?? 'btn_' . $index,
                            'title' => $btn['title'],
                        ],
                    ], $buttons),
                ],
            ],
        ];

        if (!empty($headerText)) {
            $payload['interactive']['header'] = ['type' => 'text', 'text' => $headerText];
        }

        return $this->send($payload);
    }

    protected function send(array $payload): array
    {
        $url = "https://graph.facebook.com/{$this->apiVersion}/{$this->phoneNumberId}/messages";

        try {
            $response = Http::timeout(30)
                ->withHeaders([
                    'Authorization' => "Bearer {$this->accessToken}",
                    'Content-Type'  => 'application/json',
                ])
                ->post($url, $payload);

            $data = $response->json();

            if ($response->successful() && isset($data['messages'][0]['id'])) {
                return [
                    'success' => true,
                    'message_id' => $data['messages'][0]['id'],
                    'contact_id' => $data['contacts'][0]['wa_id'] ?? null,
                ];
            }

            Log::error('WhatsApp API error', [
                'status' => $response->status(),
                'response' => $data,
                'payload' => $payload,
            ]);

            return [
                'success' => false,
                'error' => $data['error']['message'] ?? 'Unknown error',
                'error_code' => $data['error']['code'] ?? null,
            ];

        } catch (Exception $e) {
            Log::error('WhatsApp exception', ['message' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);

            return [
                'success' => false,
                'error' => $e->getMessage(),
            ];
        }
    }

    protected function formatPhone(string $phone): string
    {
        $phone = preg_replace('/[^0-9+]/', '', $phone);

        if (!Str::startsWith($phone, '+')) {
            if (Str::startsWith($phone, '0')) {
                $phone = '234' . substr($phone, 1);
            }
            $phone = '+' . $phone;
        }

        return $phone;
    }

    public function markAsRead(string $messageId): array
    {
        if (!$this->isEnabled()) {
            return ['success' => false, 'error' => 'WhatsApp not configured or disabled'];
        }

        $url = "https://graph.facebook.com/{$this->apiVersion}/{$this->phoneNumberId}/messages";

        try {
            $response = Http::post($url, [
                'messaging_product' => 'whatsapp',
                'status'            => 'read',
                'message_id'        => $messageId,
            ], [
                'Authorization' => "Bearer {$this->accessToken}",
                'Content-Type'  => 'application/json',
            ]);

            return ['success' => $response->successful()];
        } catch (Exception $e) {
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }

    public function logNotification(
        int|null $userId,
        string $recipientPhone,
        string $notificationType,
        string $templateName,
        array $variables = [],
        string $status = WhatsappNotificationLog::STATUS_PENDING,
        string|null $whatsappMessageId = null,
        string|null $errorMessage = null,
        string|null $eventReference = null
    ): WhatsappNotificationLog {
        return WhatsappNotificationLog::create([
            'user_id'               => $userId,
            'recipient_phone'       => $recipientPhone,
            'notification_type'     => $notificationType,
            'event_reference'       => $eventReference,
            'template_name'         => $templateName,
            'template_variables'    => $variables,
            'message_status'        => $status,
            'whatsapp_message_id'   => $whatsappMessageId,
            'error_message'         => $errorMessage,
            'sent_at'               => $status === WhatsappNotificationLog::STATUS_SENT ? now() : null,
        ]);
    }

    public function updateLogStatus(int $logId, string $status, string|null $whatsappMessageId = null): void
    {
        $data = ['message_status' => $status];

        if ($whatsappMessageId) {
            $data['whatsapp_message_id'] = $whatsappMessageId;
        }

        if ($status === WhatsappNotificationLog::STATUS_DELIVERED) {
            $data['delivered_at'] = now();
        }

        if ($status === WhatsappNotificationLog::STATUS_READ) {
            $data['read_at'] = now();
        }

        WhatsappNotificationLog::where('id', $logId)->update($data);
    }

    public function incrementRetry(int $logId): void
    {
        WhatsappNotificationLog::where('id', $logId)->increment('retry_count');
    }
}
