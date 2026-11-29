<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('subscriptions', function (Blueprint $table) {
            $table->id();
            $table->string('type');
            $table->float('price')->nullable();
            $table->integer('month')->nullable();
            $table->integer('active')->default(0);
            $table->string('title')->nullable();
            $table->integer('product_limit')->nullable();
            $table->integer('order_limit')->nullable();
            $table->boolean('with_report')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subscriptions');
    }
};
