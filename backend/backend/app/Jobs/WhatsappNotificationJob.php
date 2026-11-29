<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Models\WhatsappNotificationLog;
use App\Services\WhatsappService\WhatsappService;
use Exception;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class WhatsappNotificationJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;
    public int $backoff = 60;
    public int $timeout = 120;

    protected int $logId;
    protected string $templateName;
    protected array $variables;
    protected string $recipientPhone;
    protected string $languageCode;

    public function __construct(
        int $logId,
        string $templateName,
        array $variables,
        string $recipientPhone,
        string $languageCode = 'en'
    ) {
        $this->logId = $logId;
        $this->templateName = $templateName;
        $this->variables = $variables;
        $this->recipientPhone = $recipientPhone;
        $this->languageCode = $languageCode;
    }

    public function handle(WhatsappService $whatsapp): void
    {
        $log = WhatsappNotificationLog::find($this->logId);

        if (!$log) {
            Log::warning("WhatsApp notification log {$this->logId} not found");
            return;
        }

        // Check if already processed
        if (!in_array($log->message_status, [
            WhatsappNotificationLog::STATUS_PENDING,
            WhatsappNotificationLog::STATUS_FAILED,
        ])) {
            return;
        }

        // Check retry limit
        if ($log->retry_count >= $this->tries && $log->message_status === WhatsappNotificationLog::STATUS_FAILED) {
            $log->update(['message_status' => WhatsappNotificationLog::STATUS_FAILED]);
            Log::warning("WhatsApp notification {$this->logId} exceeded max retries");
            return;
        }

        // Determine if this is a template or text message
        $result = $whatsapp->sendTemplate(
            $this->recipientPhone,
            $this->templateName,
            $this->variables,
            $this->languageCode
        );

        if ($result['success']) {
            $log->update([
                'message_status' => WhatsappNotificationLog::STATUS_SENT,
                'whatsapp_message_id' => $result['message_id'] ?? null,
                'sent_at' => now(),
                'error_message' => null,
            ]);
            Log::info("WhatsApp notification {$this->logId} sent successfully");
        } else {
            $log->increment('retry_count');
            $log->update([
                'message_status' => WhatsappNotificationLog::STATUS_FAILED,
                'error_message' => $result['error'] ?? 'Unknown error',
            ]);

            if ($log->retry_count < $this->tries) {
                $this->release($this->backoff);
                Log::warning("WhatsApp notification {$this->logId} failed, retrying: {$result['error']}");
            } else {
                Log::error("WhatsApp notification {$this->logId} failed permanently: {$result['error']}");
            }
        }
    }

    public function failed(Exception $exception): void
    {
        $log = WhatsappNotificationLog::find($this->logId);
        if ($log) {
            $log->increment('retry_count');
            $log->update([
                'message_status' => WhatsappNotificationLog::STATUS_FAILED,
                'error_message' => $exception->getMessage(),
            ]);
        }
    }
}
