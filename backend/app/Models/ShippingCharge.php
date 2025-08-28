<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ShippingCharge extends Model
{
    protected $table = 'shipping_charges';

    protected $fillable = ['state', 'shipping_charge'];

    protected $casts = [
        'shipping_charge' => 'float',
    ];

    // 🔍 سكوب للاستعلام عن الشحن لمحافظة معيّنة (تجاهل المسافات وحالة الحروف)
    public function scopeForState($query, $state)
    {
        return $query->whereRaw('LOWER(TRIM(state)) = ?', [mb_strtolower(trim($state))]);
    }

    // 🧠 دالة ثابتة لجلب قيمة الشحن أو أقرب تطابق + قيمة افتراضية لو غير موجود
    public static function getChargeFor($state, $default = 50)
    {
        if (empty($state)) {
            return $default;
        }

        $inputState = trim(mb_strtolower($state));
        $allStates = self::pluck('state')->toArray();

        $bestMatch = null;
        $highestPercent = 0;

        foreach ($allStates as $dbState) {
            similar_text($inputState, mb_strtolower($dbState), $percent);
            if ($percent > $highestPercent) {
                $highestPercent = $percent;
                $bestMatch = $dbState;
            }
        }

        if ($highestPercent >= 80 && $bestMatch) {
            return self::where('state', $bestMatch)->value('shipping_charge') ?? $default;
        }

        return $default;
    }
}
