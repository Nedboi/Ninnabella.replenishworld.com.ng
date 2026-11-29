<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('whatsapp_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->boolean('is_secret')->default(false);
            $table->timestamps();
        });

        Schema::create('whatsapp_notification_preferences', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->boolean('whatsapp_enabled')->default(false);
            $table->boolean('notify_messages')->default(true);
            $table->boolean('notify_orders')->default(true);
            $table->boolean('notify_product_alerts')->default(true);
            $table->boolean('notify_price_drops')->default(true);
            $table->boolean('notify_enquiries')->default(true);
            $table->boolean('notify_marketing')->default(false);
            $table->string('phone')->nullable();
            $table->boolean('phone_verified')->default(false);
            $table->timestamp('consent_at')->nullable();
            $table->string('consent_source')->nullable();
            $table->timestamp('opted_out_at')->nullable();
            $table->timestamps();
            $table->unique('user_id');
        });

        Schema::create('whatsapp_notification_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('set null');
            $table->string('recipient_phone');
            $table->string('notification_type');
            $table->string('event_reference')->nullable();
            $table->string('template_name');
            $table->json('template_variables')->nullable();
            $table->string('message_status')->default('pending');
            $table->string('whatsapp_message_id')->nullable();
            $table->text('error_message')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->timestamp('read_at')->nullable();
            $table->integer('retry_count')->default(0);
            $table->timestamps();

            $table->index('user_id');
            $table->index('notification_type');
            $table->index('message_status');
            $table->index('created_at');
        });

        Schema::create('product_availability_subscriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('product_id')->constrained()->onDelete('cascade');
            $table->boolean('notification_status')->default(true);
            $table->timestamp('notified_at')->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'product_id']);
            $table->index('product_id');
            $table->index('notification_status');
        });

        Schema::create('price_drop_subscriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('product_id')->constrained()->onDelete('cascade');
            $table->decimal('last_known_price', 15, 2);
            $table->decimal('drop_threshold_percent', 5, 2)->default(10);
            $table->boolean('notification_status')->default(true);
            $table->timestamp('notified_at')->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'product_id']);
            $table->index('product_id');
            $table->index('notification_status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('price_drop_subscriptions');
        Schema::dropIfExists('product_availability_subscriptions');
        Schema::dropIfExists('whatsapp_notification_logs');
        Schema::dropIfExists('whatsapp_notification_preferences');
        Schema::dropIfExists('whatsapp_settings');
    }
};
