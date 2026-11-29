<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up(): void
    {
        // Add delivery_location and promotional_price to services table
        Schema::table('services', function (Blueprint $table) {
            $table->json('delivery_location')->nullable()->after('type'); // ['studio', 'branch', 'home', 'hotel']
            $table->double('promotional_price')->nullable()->after('price');
            $table->text('equipment')->nullable()->after('img');
        });

        // Add delivery_location to service_masters table (per-provider override)
        Schema::table('service_masters', function (Blueprint $table) {
            $table->json('delivery_location')->nullable()->after('type');
            $table->double('promotional_price')->nullable()->after('price');
            $table->text('equipment')->nullable()->after('data');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->dropColumn(['delivery_location', 'promotional_price', 'equipment']);
        });

        Schema::table('service_masters', function (Blueprint $table) {
            $table->dropColumn(['delivery_location', 'promotional_price', 'equipment']);
        });
    }
};
