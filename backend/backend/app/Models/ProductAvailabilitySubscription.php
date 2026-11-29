<?php

declare(strict_types=1);

namespace App\Models;

use Eloquent;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * App\Models\ProductAvailabilitySubscription
 *
 * @property int $id
 * @property int $user_id
 * @property int $product_id
 * @property bool $notification_status
 * @property \Carbon\Carbon|null $notified_at
 * @property \Carbon\Carbon|null $created_at
 * @property \Carbon\Carbon|null $updated_at
 * @property-read User $user
 * @property-read Product $product
 */
class ProductAvailabilitySubscription extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    protected $casts = [
        'notification_status' => 'bool',
        'notified_at'         => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
