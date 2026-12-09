<?php

declare(strict_types=1);

namespace App\Services\WhatsappNotification;

use App\Models\WhatsappSetting;

class WhatsappTemplateRegistry
{
    const CATEGORY_TRANSACTIONAL = 'transactional';
    const CATEGORY_AUTHENTICATION = 'authentication';
    const CATEGORY_MARKETING = 'marketing';

    /**
     * All WhatsApp message templates with their Meta template names and variables.
     * Templates must be created and approved in Meta WhatsApp Manager before use.
     */
    public static function all(): array
    {
        return [
            // Buyer notifications
            'buyer_new_message' => [
                'meta_template_name' => 'buyer_new_message',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['sender_name', 'shop_name', 'product_name'],
                'description' => 'Notify buyer of new message from vendor',
            ],
            'buyer_order_confirmation' => [
                'meta_template_name' => 'buyer_order_confirmation',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['order_id', 'order_total', 'shop_name'],
                'description' => 'Confirm buyer order placement',
            ],
            'buyer_order_accepted' => [
                'meta_template_name' => 'buyer_order_accepted',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['order_id', 'status', 'shop_name'],
                'description' => 'Notify buyer order accepted by vendor',
            ],
            'buyer_order_ready' => [
                'meta_template_name' => 'buyer_order_ready',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['order_id', 'status', 'shop_name'],
                'description' => 'Notify buyer order is ready',
            ],
            'buyer_order_dispatched' => [
                'meta_template_name' => 'buyer_order_dispatched',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['order_id', 'status', 'shop_name'],
                'description' => 'Notify buyer order dispatched',
            ],
            'buyer_order_delivered' => [
                'meta_template_name' => 'buyer_order_delivered',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['order_id', 'status', 'shop_name'],
                'description' => 'Notify buyer order delivered',
            ],
            'buyer_order_canceled' => [
                'meta_template_name' => 'buyer_order_canceled',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['order_id', 'status', 'shop_name'],
                'description' => 'Notify buyer order canceled',
            ],
            'buyer_product_available' => [
                'meta_template_name' => 'buyer_product_available',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['product_name', 'shop_name'],
                'description' => 'Notify buyer product is back in stock',
            ],
            'buyer_price_drop' => [
                'meta_template_name' => 'buyer_price_drop',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['product_name', 'old_price', 'new_price', 'shop_name'],
                'description' => 'Notify buyer of price drop on watched product',
            ],
            'buyer_quotation_received' => [
                'meta_template_name' => 'buyer_quotation_received',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['vendor_name', 'product_name', 'quoted_price'],
                'description' => 'Notify buyer of vendor quotation',
            ],

            // Booking notifications
            'staff_new_booking' => [
                'meta_template_name' => 'staff_new_booking',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['booking_id', 'service_name', 'customer_name', 'booking_date', 'shop_name'],
                'description' => 'Notify staff of a new booking assignment',
            ],
            'vendor_new_booking' => [
                'meta_template_name' => 'vendor_new_booking',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['booking_id', 'service_name', 'customer_name', 'booking_date', 'staff_name'],
                'description' => 'Notify shop owner of a new booking',
            ],
            'customer_booking_confirmation' => [
                'meta_template_name' => 'customer_booking_confirmation',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['booking_id', 'service_name', 'staff_name', 'booking_date', 'shop_name'],
                'description' => 'Confirm customer booking placement',
            ],
            'customer_booking_status_update' => [
                'meta_template_name' => 'customer_booking_status_update',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['booking_id', 'status', 'service_name', 'shop_name'],
                'description' => 'Notify customer of booking status change',
            ],
            'staff_booking_status_update' => [
                'meta_template_name' => 'staff_booking_status_update',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['booking_id', 'status', 'service_name', 'customer_name'],
                'description' => 'Notify staff of booking status change',
            ],
            'vendor_new_message' => [
                'meta_template_name' => 'vendor_new_message',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['buyer_name', 'shop_name', 'product_name'],
                'description' => 'Notify vendor of new customer message',
            ],
            'vendor_new_order' => [
                'meta_template_name' => 'vendor_new_order',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['order_id', 'order_total', 'buyer_name'],
                'description' => 'Notify vendor of new order',
            ],
            'vendor_new_enquiry' => [
                'meta_template_name' => 'vendor_new_enquiry',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['product_name', 'buyer_name'],
                'description' => 'Notify vendor of new product enquiry',
            ],
            'vendor_payment_received' => [
                'meta_template_name' => 'vendor_payment_received',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['order_id', 'payment_amount', 'buyer_name'],
                'description' => 'Notify vendor of customer payment',
            ],
            'vendor_low_stock' => [
                'meta_template_name' => 'vendor_low_stock',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['product_name', 'current_stock'],
                'description' => 'Notify vendor of low stock',
            ],
            'vendor_product_approved' => [
                'meta_template_name' => 'vendor_product_approved',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['product_name'],
                'description' => 'Notify vendor product listing approved',
            ],
            'vendor_product_rejected' => [
                'meta_template_name' => 'vendor_product_rejected',
                'category' => self::CATEGORY_TRANSACTIONAL,
                'language' => 'en',
                'variables' => ['product_name', 'reason'],
                'description' => 'Notify vendor product listing rejected',
            ],
        ];
    }

    public static function get(string $templateKey): ?array
    {
        $templates = self::all();
        return $templates[$templateKey] ?? null;
    }

    public static function getMetaTemplateName(string $templateKey): ?string
    {
        $template = self::get($templateKey);
        return $template['meta_template_name'] ?? null;
    }

    public static function isApproved(string $templateKey): bool
    {
        $approved = WhatsappSetting::get('whatsapp_approved_templates', '[]');
        $approvedList = json_decode($approved, true) ?? [];
        return in_array($templateKey, $approvedList);
    }

    public static function markApproved(string $templateKey, string $metaTemplateId): void
    {
        $approved = WhatsappSetting::get('whatsapp_approved_templates', '[]');
        $approvedList = json_decode($approved, true) ?? [];
        $approvedList[$templateKey] = $metaTemplateId;
        WhatsappSetting::set('whatsapp_approved_templates', json_encode($approvedList));
    }

    public static function getCategories(): array
    {
        return [
            self::CATEGORY_TRANSACTIONAL,
            self::CATEGORY_AUTHENTICATION,
            self::CATEGORY_MARKETING,
        ];
    }
}

