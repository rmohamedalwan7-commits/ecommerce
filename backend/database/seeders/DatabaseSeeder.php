<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 🟢 إنشاء أو تحديث حساب الأدمن
        User::updateOrInsert(
            ['email' => 'admin@example.com'],
            [
                'name'              => 'Admin',
                'password'          => bcrypt('password'), // غيّر كلمة المرور
                'email_verified_at' => now(),
                'remember_token'    => Str::random(10),
                'updated_at'        => now(),
                'created_at'        => now(),
            ]
        );

        // 🟢 تشغيل Seeder المحافظات بأسعار الشحن المختلفة
        $this->call(ShippingChargesSeeder::class);
    }
}
