<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    public const STATUSES               = ['pending', 'shipped', 'delivered', 'canceled'];
    public const PAYMENT_STATUSES       = ['paid', 'unpaid'];

    public const STATUS_LABELS = [
        'pending'           => 'قيد المراجعة',
        'shipped'           => 'تم الشحن',
        'delivered'         => 'تم التسليم',
        'canceled'          => 'ملغي'
    ];

    public const PAYMENT_LABELS = [
        'paid'          => 'مدفوع',
        'unpaid'        => 'غير مدفوع'
    ];

    public static function mapStatus(string $value): string
    {
        return self::STATUS_LABELS[$value] ?? $value;
    }

    public static function mapPaymentStatus(string $value): string
    {
        return self::PAYMENT_LABELS[$value] ?? $value;
    }

    // الحقول المسموح تعبئتها جماعيًا
    protected $fillable = [
        'user_id',
        'subtotal',
        'grand_total',
        'shipping',
        'discount',
        'payment_status',
        'status',
        'name',
        'email',
        'mobile',
        'address',
        'city',
        'state',
        'zip'
    ];
    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    protected function casts(): array
    {
        return [
            'created_at'        => 'datetime:d M, Y',
            'subtotal'          => 'float',
            'grand_total'       => 'float',
            'shipping'          => 'float',
            'discount'          => 'float'
        ];
    }
}
