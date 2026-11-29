<?php

declare(strict_types=1);

namespace App\Models;

use Eloquent;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * App\Models\WhatsappNotificationLog
 *
 * @property int $id
 * @property int|null $user_id
 * @property string $recipient_phone
 * @property string $notification_type
 * @property string|null $event_reference
 * @property string $template_name
 * @property array|null $template_variables
 * @property string $message_status
 * @property string|null $whatsapp_message_id
 * @property string|null $error_message
 * @property \Carbon\Carbon|null $sent_at
 * @property \Carbon\Carbon|null $delivered_at
 * @property \Carbon\Carbon|null $read_at
 * @property int $retry_count
 * @property \Carbon\Carbon|null $created_at
 * @property \Carbon\Carbon|null $updated_at
 * @property-read User|null $user
 */
class WhatsappNotificationLog extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    protected $casts = [
        'template_variables' => 'array',
        'sent_at'            => 'datetime',
        'delivered_at'       => 'datetime',
        'read_at'            => 'datetime',
    ];

    const STATUS_PENDING   = 'pending';
    const STATUS_SENT      = 'sent';
    const STATUS_DELIVERED = 'delivered';
    const STATUS_READ      = 'read';
    const STATUS_FAILED    = 'failed';

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
