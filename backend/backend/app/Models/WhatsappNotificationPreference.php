<?php

declare(strict_types=1);

namespace App\Models;

use Eloquent;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * App\Models\WhatsappNotificationPreference
 *
 * @property int $id
 * @property int $user_id
 * @property bool $whatsapp_enabled
 * @property bool $notify_messages
 * @property bool $notify_orders
 * @property bool $notify_product_alerts
 * @property bool $notify_price_drops
 * @property bool $notify_enquiries
 * @property bool $notify_marketing
 * @property string|null $phone
 * @property bool $phone_verified
 * @property \Carbon\Carbon|null $consent_at
 * @property string|null $consent_source
 * @property \Carbon\Carbon|null $opted_out_at
 * @property \Carbon\Carbon|null $created_at
 * @property \Carbon\Carbon|null $updated_at
 * @property-read User $user
 */
class WhatsappNotificationPreference extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    protected $casts = [
        'whatsapp_enabled' => 'bool',
        'notify_messages'  => 'bool',
        'notify_orders'    => 'bool',
        'notify_product_alerts' => 'bool',
        'notify_price_drops' => 'bool',
        'notify_enquiries'   => 'bool',
        'notify_marketing'   => 'bool',
        'phone_verified'     => 'bool',
        'consent_at'         => 'datetime',
        'opted_out_at'       => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public static function forUser(User $user): self
    {
        return self::firstOrCreate(['user_id' => $user->id]);
    }

    public function canReceive(string $type): bool
    {
        if (!$this->whatsapp_enabled || $this->opted_out_at) {
            return false;
        }

        return match ($type) {
            'messages' => $this->notify_messages,
            'orders'   => $this->notify_orders,
            'product_alerts' => $this->notify_product_alerts,
            'price_drops' => $this->notify_price_drops,
            'enquiries' => $this->notify_enquiries,
            'marketing' => $this->notify_marketing,
            default => true,
        };
    }
}
