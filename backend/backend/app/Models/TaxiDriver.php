<?php

declare(strict_types=1);

namespace App\Models;

use App\Traits\Loadable;
use Eloquent;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * App\Models\TaxiDriver
 *
 * @property int $id
 * @property int $user_id
 * @property string|null $vehicle_make
 * @property string|null $vehicle_model
 * @property string|null $vehicle_registration
 * @property string|null $vehicle_category
 * @property int|null $passenger_capacity
 * @property string|null $vehicle_photo
 * @property string $verification_status
 * @property int|null $operating_city_id
 * @property array|null $service_coverage
 * @property string $availability_status
 * @property array|null $lat_long
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @property-read User $user
 * @property-read City $operatingCity
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Booking[] $bookings
 * @property-read int|null $bookings_count
 * @mixin Eloquent
 */
class TaxiDriver extends Model
{
    use Loadable;

    protected $guarded = ['id'];

    public $timestamps = true;

    const VERIFICATION_PENDING  = 'pending';
    const VERIFICATION_VERIFIED = 'verified';
    const VERIFICATION_REJECTED = 'rejected';

    const AVAILABILITY_ONLINE  = 'online';
    const AVAILABILITY_OFFLINE = 'offline';
    const AVAILABILITY_BUSY    = 'busy';

    const AVAILABILITY_STATUSES = [
        self::AVAILABILITY_ONLINE  => 'Online',
        self::AVAILABILITY_OFFLINE => 'Offline',
        self::AVAILABILITY_BUSY    => 'Busy',
    ];

    const VERIFICATION_STATUSES = [
        self::VERIFICATION_PENDING  => 'Pending',
        self::VERIFICATION_VERIFIED => 'Verified',
        self::VERIFICATION_REJECTED => 'Rejected',
    ];

    protected $casts = [
        'service_coverage'    => 'array',
        'lat_long'            => 'array',
        'passenger_capacity'  => 'int',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function operatingCity(): BelongsTo
    {
        return $this->belongsTo(City::class, 'operating_city_id');
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class, 'taxi_driver_id');
    }

    public function isOnline(): bool
    {
        return $this->availability_status === self::AVAILABILITY_ONLINE;
    }

    public function isVerified(): bool
    {
        return $this->verification_status === self::VERIFICATION_VERIFIED;
    }
}
