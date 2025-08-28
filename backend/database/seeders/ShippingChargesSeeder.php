<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\ShippingCharge;

class ShippingChargesSeeder extends Seeder
{
    public function run(): void
    {
        $governorates = [
            'القاهرة'       => 30,
            'الجيزة'        => 35,
            'الإسكندرية'    => 40,
            'الدقهلية'      => 28,
            'البحر الأحمر'  => 60,
            'البحيرة'       => 32,
            'الفيوم'        => 27,
            'الغربية'       => 25,
            'الإسماعلية'    => 33,
            'المنوفية'      => 26,
            'المنيا'        => 38,
            'القليوبية'     => 29,
            'الوادي الجديد' => 70,
            'السويس'        => 36,
            'أسوان'         => 65,
            'أسيوط'         => 45,
            'بني سويف'      => 34,
            'بورسعيد'       => 31,
            'دمياط'         => 30,
            'الشرقية'       => 28,
            'جنوب سيناء'    => 80,
            'كفر الشيخ'     => 29,
            'مطروح'         => 75,
            'الأقصر'        => 60,
            'قنا'           => 55,
            'شمال سيناء'    => 85,
            'سوهاج'         => 50
        ];

        foreach ($governorates as $gov => $charge) {
            ShippingCharge::updateOrInsert(
                ['state' => $gov],
                ['shipping_charge' => $charge]
            );
        }
    }
}
