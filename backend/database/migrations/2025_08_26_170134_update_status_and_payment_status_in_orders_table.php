<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            // تعديل القيم المسموح بها للـ payment_status
            $table->enum('payment_status', ['مدفوع', 'غير مدفوع'])
                        ->default('غير مدفوع')
                        ->change();

            // تعديل القيم المسموح بها للـ status
            $table->enum('status', ['قيد المراجعة', 'تم الشحن', 'تم التسليم', 'ملغي'])
                        ->default('قيد المراجعة')
                        ->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            // رجوع للوضع السابق إذا لزم الأمر (عدّل هنا إذا كانت القيم القديمة مختلفة)
            $table->string('payment_status')->change();
            $table->string('status')->change();
        });
    }
};
