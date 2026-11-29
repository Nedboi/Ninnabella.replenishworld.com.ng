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
        // Provider type on users: customer, independent_masseuse, spa_masseuse, taxi_driver, spa_owner
        Schema::table('users', function (Blueprint $table) {
            $table->string('provider_type')->default('customer')->after('lang');
            $table->index('provider_type');
        });

        // Shop type: spa, taxi, general
        Schema::table('shops', function (Blueprint $table) {
            $table->string('shop_type')->default('general')->after('type');
            $table->index('shop_type');
        });

        // Taxi drivers table (independent taxi service providers)
        Schema::create('taxi_drivers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->onDelete('cascade');
            $table->string('vehicle_make')->nullable();
            $table->string('vehicle_model')->nullable();
            $table->string('vehicle_registration')->nullable()->unique();
            $table->string('vehicle_category')->nullable(); // standard, comfort, suv, executive
            $table->integer('passenger_capacity')->nullable();
            $table->string('vehicle_photo')->nullable();
            $table->string('verification_status')->default('pending'); // pending, verified, rejected
            $table->foreignId('operating_city_id')->nullable()->constrained('cities')->onDelete('set null');
            $table->json('service_coverage')->nullable(); // array of city ids
            $table->string('availability_status')->default('offline'); // online, offline, busy
            $table->json('lat_long')->nullable(); // current driver location
            $table->timestamps();

            $table->index('user_id');
            $table->index('operating_city_id');
            $table->index('availability_status');
            $table->index('verification_status');
        });

        // Taxi-specific columns on bookings (nullable, reuse existing booking engine)
        Schema::table('bookings', function (Blueprint $table) {
            $table->string('taxi_pickup_address')->nullable()->after('note');
            $table->string('taxi_dropoff_address')->nullable();
            $table->string('taxi_pickup_lat')->nullable();
            $table->string('taxi_pickup_lng')->nullable();
            $table->string('taxi_dropoff_lat')->nullable();
            $table->string('taxi_dropoff_lng')->nullable();
            $table->foreignId('taxi_driver_id')->nullable()->constrained('taxi_drivers')->onDelete('set null');
            $table->decimal('taxi_fare', 12, 2)->nullable();
            $table->string('taxi_status')->nullable(); // requested, accepted, driver_arriving, trip_started, completed, canceled
            $table->index('taxi_driver_id');
            $table->index('taxi_status');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropIndex(['taxi_driver_id']);
            $table->dropIndex(['taxi_status']);
            $table->dropForeign(['taxi_driver_id']);
            $table->dropColumn([
                'taxi_pickup_address',
                'taxi_dropoff_address',
                'taxi_pickup_lat',
                'taxi_pickup_lng',
                'taxi_dropoff_lat',
                'taxi_dropoff_lng',
                'taxi_driver_id',
                'taxi_fare',
                'taxi_status',
            ]);
        });

        Schema::dropIfExists('taxi_drivers');

        Schema::table('shops', function (Blueprint $table) {
            $table->dropIndex(['shop_type']);
            $table->dropColumn('shop_type');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['provider_type']);
            $table->dropColumn('provider_type');
        });
    }
};
