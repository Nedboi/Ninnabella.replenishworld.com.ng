<?php

declare(strict_types=1);

namespace App\Http\Controllers\API\v1\Rest;

use App\Http\Controllers\Controller;
use App\Models\WhatsappNotificationLog;
use App\Services\WhatsappService\WhatsappService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class WhatsappWebhookController extends Controller
{
    const VERIFY_TOKEN = 'whatsapp_webhook_verify_token';

    public function verify(Request $request)
    {
        $mode = $request->query('hub_mode');
        $token = $request->query('hub_verify_token');
        $challenge = $request->query('hub_challenge');

        $expectedToken = \App\Models\WhatsappSetting::get('whatsapp_webhook_verify_token', config('services.whatsapp.webhook_verify_token', ''));

        if ($mode === 'subscribe' && $token === $expectedToken) {
            return response($challenge, 200);
        }

        return response()->json(['error' => 'Verification failed'], 403);
    }

    public function handle(Request $request)
    {
        $payload = $request->all();

        Log::info('WhatsApp webhook received', $payload);

        $entries = data_get($payload, 'entry', []);

        foreach ($entries as $entry) {
            $changes = data_get($entry, 'changes', []);

            foreach ($changes as $change) {
                $value = data_get($change, 'value', []);

                // Handle message status updates
                $statuses = data_get($value, 'statuses', []);
                foreach ($statuses as $status) {
                    $this->handleStatusUpdate($status);
                }

                // Handle incoming messages (user replies, opt-outs)
                $messages = data_get($value, 'messages', []);
                foreach ($messages as $message) {
                    $this->handleIncomingMessage($message);
                }
            }
        }

        return response()->json(['status' => 'ok'], 200);
    }

    protected function handleStatusUpdate(array $status): void
    {
        $messageId = data_get($status, 'id');
        $statusType = data_get($status, 'status');
        $timestamp = data_get($status, 'timestamp');

        if (!$messageId || !$statusType) {
            return;
        }

        $log = WhatsappNotificationLog::where('whatsapp_message_id', $messageId)->first();
        if (!$log) {
            Log::warning("WhatsApp log not found for message_id: {$messageId}");
            return;
        }

        $statusMap = [
            'sent'   => WhatsappNotificationLog::STATUS_SENT,
            'delivered' => WhatsappNotificationLog::STATUS_DELIVERED,
            'read'   => WhatsappNotificationLog::STATUS_READ,
            'failed' => WhatsappNotificationLog::STATUS_FAILED,
        ];

        $newStatus = $statusMap[$statusType] ?? $statusType;

        $updateData = ['message_status' => $newStatus];

        if ($newStatus === WhatsappNotificationLog::STATUS_DELIVERED) {
            $updateData['delivered_at'] = now();
        }

        if ($newStatus === WhatsappNotificationLog::STATUS_READ) {
            $updateData['read_at'] = now();
        }

        if ($newStatus === WhatsappNotificationLog::STATUS_FAILED) {
            $updateData['error_message'] = data_get($status, 'errors.0.error_message', 'Delivery failed');
        }

        $log->update($updateData);

        Log::info("WhatsApp message {$messageId} status updated to {$newStatus}");
    }

    protected function handleIncomingMessage(array $message): void
    {
        $from = data_get($message, 'from');
        $messageId = data_get($message, 'id');
        $type = data_get($message, 'type');
        $text = data_get($message, 'text.body', '');
        $timestamp = data_get($message, 'timestamp');

        Log::info("WhatsApp incoming message from {$from}: {$text}");

        // Check for opt-out keywords
        $lowerText = strtolower(trim($text));
        $optOutKeywords = ['stop', 'unsubscribe', 'opt-out', 'opt out', 'cancel', 'quit'];

        if (in_array($lowerText, $optOutKeywords)) {
            $this->processOptOut($from);
        }

        // Log or process the incoming message as needed
        // Could create a WhatsappIncomingMessage model if needed
    }

    protected function processOptOut(string $phone): void
    {
        $formattedPhone = $this->formatPhone($phone);

        $pref = \App\Models\WhatsappNotificationPreference::where('phone', $formattedPhone)->first();
        if ($pref) {
            $pref->update([
                'whatsapp_enabled' => false,
                'opted_out_at' => now(),
            ]);
            Log::info("User opted out via WhatsApp: {$formattedPhone}");
        }

        // Also try matching by user phone
        $user = \App\Models\User::where('phone', $formattedPhone)->first();
        if ($user) {
            $pref = \App\Models\WhatsappNotificationPreference::forUser($user);
            $pref->update([
                'whatsapp_enabled' => false,
                'opted_out_at' => now(),
            ]);
            Log::info("User opted out via WhatsApp (user match): {$formattedPhone}");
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
}
