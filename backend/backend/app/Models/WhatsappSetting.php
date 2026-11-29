<?php

declare(strict_types=1);

namespace App\Models;

use Eloquent;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * App\Models\WhatsappSetting
 *
 * @property int $id
 * @property string $key
 * @property string|null $value
 * @property bool $is_secret
 * @property \Carbon\Carbon|null $created_at
 * @property \Carbon\Carbon|null $updated_at
 */
class WhatsappSetting extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    protected $casts = [
        'is_secret' => 'bool',
    ];

    public static function get(string $key, $default = null): ?string
    {
        $value = self::where('key', $key)->value('value');

        if ($value !== null) {
            return $value;
        }

        // Cast scalar/bool defaults to string so callers comparing === 'true' work.
        if (is_bool($default)) {
            return $default ? 'true' : 'false';
        }

        return is_scalar($default) ? (string) $default : null;
    }

    public static function set(string $key, string $value, bool $isSecret = false): void
    {
        self::updateOrCreate(
            ['key' => $key],
            ['value' => $value, 'is_secret' => $isSecret]
        );
    }
}
