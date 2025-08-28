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
        Schema::table('shipping_charges', function (Blueprint $table) {
            $table->string('state')->unique()->after('id');
            // اختياري: تأكد أن shipping_charge يسمح بالقيم العشرية
            $table->double('shipping_charge', 10, 2)->change();
        });

    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('shipping_charges', function (Blueprint $table) {
            $table->dropUnique(['state']);
            $table->dropColumn('state');
        });

    }
};
