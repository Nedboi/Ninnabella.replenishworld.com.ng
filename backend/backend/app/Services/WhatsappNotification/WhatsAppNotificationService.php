<?php

declare(strict_types=1);

namespace App\Services\WhatsappNotification;

use App\Models\Booking;
use App\Models\Order;
use App\Models\PriceDropSubscription;
use App\Models\Product;
use App\Models\ProductAvailabilitySubscription;
use App\Models\Shop;
use App\Models\User;
use App\Models\WhatsappNotificationLog;
use App\Models\WhatsappNotificationPreference;
use App\Models\WhatsappSetting;
use App\Services\WhatsappNotification\WhatsappTemplateRegistry;
use App\Services\WhatsappService\WhatsappService;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class WhatsappNotificationService
{
    protected WhatsappService $whatsapp;

    public function __construct(WhatsappService $whatsapp)
    {
        $this->whatsapp = $whatsapp;
    }

    public function send(
        string $notificationType,
        string $templateName,
        array $variables,
        User|null $recipient = null,
        string|null $phone = null,
        string|null $eventReference = null,
        string $languageCode = 'en'
    ): array {
        if (!$this->whatsapp->isEnabled()) {
            return ['success' => false, 'error' => 'WhatsApp not configured'];
        }

        // Check template approval
        if (!WhatsappTemplateRegistry::isApproved($templateName)) {
            return ['success' => false, 'error' => "Template {$templateName} not approved in WhatsApp Manager"];
        }

        // Determine recipient phone
        $recipientPhone = $phone ?? ($recipient?->phone ?? null);
        if (!$recipientPhone) {
            return ['success' => false, 'error' => 'No recipient phone number'];
        }

        // Check consent and preferences
        if ($recipient) {
            $pref = WhatsappNotificationPreference::forUser($recipient);
            if (!$pref->canReceive($this->mapTypeToPreference($notificationType))) {
                return ['success' => false, 'error' => 'User has disabled this notification type'];
            }
            $userId = $recipient->id;
        } else {
            $userId = null;
        }

        // Idempotency check - prevent duplicate notifications for same event
        if ($eventReference) {
            $existing = WhatsappNotificationLog::where('event_reference', $eventReference)
                ->where('notification_type', $notificationType)
                ->where('recipient_phone', $recipientPhone)
                ->whereIn('message_status', [
                    WhatsappNotificationLog::STATUS_PENDING,
                    WhatsappNotificationLog::STATUS_SENT,
                    WhatsappNotificationLog::STATUS_DELIVERED,
                    WhatsappNotificationLog::STATUS_READ,
                ])
                ->first();

            if ($existing) {
                return ['success' => false, 'error' => 'Duplicate notification suppressed'];
            }
        }

        // Log the notification attempt
        $log = $this->whatsapp->logNotification(
            $userId,
            $recipientPhone,
            $notificationType,
            $templateName,
            $variables,
            WhatsappNotificationLog::STATUS_PENDING,
            null,
            null,
            $eventReference
        );

        // Dispatch async job
        \App\Jobs\WhatsappNotificationJob::dispatch($log->id, $templateName, $variables, $recipientPhone, $languageCode)
            ->onQueue('whatsapp');

        return [
            'success' => true,
            'log_id' => $log->id,
        ];
    }

    protected function mapTypeToPreference(string $type): string
    {
        return match ($type) {
            'buyer_new_message',
            'vendor_new_message' => 'messages',
            'buyer_order_confirmation',
            'buyer_order_dispatched',
            'buyer_order_delivered',
            'vendor_new_order',
            'vendor_payment_received' => 'orders',
            'buyer_product_available' => 'product_alerts',
            'buyer_price_drop' => 'price_drops',
            'vendor_new_enquiry',
            'buyer_quotation_received' => 'enquiries',
            default => 'orders',
        };
    }

    public function sendOrderCreated(Order $order): array
    {
        $order->load(['user', 'shop.seller']);

        $results = [];

        // Notify buyer
        if ($order->user) {
            $results['buyer'] = $this->send(
                'buyer_order_confirmation',
                'buyer_order_confirmation',
                [
                    $order->id,
                    $order->total_price,
                    $order->shop->translation?->title ?? $order->shop->id,
                ],
                $order->user,
                eventReference: "order_{$order->id}_buyer_confirmation",
            );
        }

        // Notify vendor
        if ($order->shop?->seller) {
            $results['vendor'] = $this->send(
                'vendor_new_order',
                'vendor_new_order',
                [
                    $order->id,
                    $order->total_price,
                    $order->user->firstname . ' ' . $order->user->lastname,
                ],
                $order->shop->seller,
                eventReference: "order_{$order->id}_vendor_new",
            );
        }

        return $results;
    }

    public function sendBookingCreated(Booking $booking): array
    {
        $booking->load(['user', 'master', 'serviceMaster.service.translation', 'serviceMaster.shop.seller', 'serviceMaster.shop.translation']);

        $results = [];

        $serviceName = $booking->serviceMaster?->service?->translation?->title ?? "Service #{$booking->service_master_id}";
        $customerName = $booking->user?->firstname . ' ' . $booking->user?->lastname;
        $staffName = $booking->master?->firstname . ' ' . $booking->master?->lastname;
        $shopName = $booking->serviceMaster?->shop?->translation?->title ?? $booking->serviceMaster?->shop?->id;
        $bookingDate = $booking->start_date ?? '';

        // Notify staff (master)
        if ($booking->master) {
            $results['staff'] = $this->send(
                'staff_new_booking',
                'staff_new_booking',
                [
                    $booking->id,
                    $serviceName,
                    $customerName,
                    $bookingDate,
                    $shopName,
                ],
                $booking->master,
                eventReference: "booking_{$booking->id}_staff_new",
            );
        }

        // Notify shop owner (seller)
        if ($booking->serviceMaster?->shop?->seller) {
            $results['vendor'] = $this->send(
                'vendor_new_booking',
                'vendor_new_booking',
                [
                    $booking->id,
                    $serviceName,
                    $customerName,
                    $bookingDate,
                    $staffName,
                ],
                $booking->serviceMaster->shop->seller,
                eventReference: "booking_{$booking->id}_vendor_new",
            );
        }

        // Notify customer
        if ($booking->user) {
            $results['customer'] = $this->send(
                'customer_booking_confirmation',
                'customer_booking_confirmation',
                [
                    $booking->id,
                    $serviceName,
                    $staffName,
                    $bookingDate,
                    $shopName,
                ],
                $booking->user,
                eventReference: "booking_{$booking->id}_customer_confirmation",
            );
        }

        return $results;
    }

    public function sendOrderStatusUpdated(Order $order, string $oldStatus): array
    {
        $order->load(['user', 'shop.seller']);

        $results = [];

        $statusMessages = [
            Order::STATUS_ACCEPTED   => ['buyer_order_accepted', 'vendor_order_accepted'],
            Order::STATUS_READY      => ['buyer_order_ready', 'vendor_order_ready'],
            Order::STATUS_ON_A_WAY   => ['buyer_order_dispatched', 'vendor_order_dispatched'],
            Order::STATUS_DELIVERED  => ['buyer_order_delivered', 'vendor_order_delivered'],
            Order::STATUS_CANCELED   => ['buyer_order_canceled', 'vendor_order_canceled'],
        ];

        $templates = $statusMessages[$order->status] ?? null;
        if (!$templates) {
            return $results;
        }

        [$buyerTemplate, $vendorTemplate] = $templates;

        if ($order->user) {
            $results['buyer'] = $this->send(
                'buyer_order_' . $order->status,
                $buyerTemplate,
                [
                    $order->id,
                    $order->status,
                    $order->shop->translation?->title ?? $order->shop->id,
                ],
                $order->user,
                eventReference: "order_{$order->id}_buyer_{$order->status}",
            );
        }

        if ($order->shop?->seller) {
            $results['vendor'] = $this->send(
                'vendor_order_' . $order->status,
                $vendorTemplate,
                [
                    $order->id,
                    $order->status,
                    $order->user->firstname . ' ' . $order->user->lastname,
                ],
                $order->shop->seller,
                eventReference: "order_{$order->id}_vendor_{$order->status}",
            );
        }

        return $results;
    }

    public function sendProductAvailable(Product $product, array $subscriberUserIds): array
    {
        $product->load(['shop.translation', 'translation']);

        $results = [];

        foreach ($subscriberUserIds as $userId) {
            $user = User::find($userId);
            if (!$user) {
                continue;
            }

            // Mark subscription as notified
            ProductAvailabilitySubscription::where('user_id', $userId)
                ->where('product_id', $product->id)
                ->update(['notified_at' => now(), 'notification_status' => false]);

            $results[] = $this->send(
                'buyer_product_available',
                'buyer_product_available',
                [
                    $product->translation?->title ?? $product->id,
                    $product->shop->translation?->title ?? $product->shop_id,
                ],
                $user,
                eventReference: "product_{$product->id}_available_user_{$userId}",
            );
        }

        return $results;
    }

    public function sendPriceDrop(Product $product, float $oldPrice, float $newPrice, array $subscriberUserIds): array
    {
        $product->load(['shop.translation', 'translation']);

        $results = [];

        foreach ($subscriberUserIds as $userId) {
            $user = User::find($userId);
            if (!$user) {
                continue;
            }

            PriceDropSubscription::where('user_id', $userId)
                ->where('product_id', $product->id)
                ->update(['notified_at' => now(), 'last_known_price' => $newPrice]);

            $results[] = $this->send(
                'buyer_price_drop',
                'buyer_price_drop',
                [
                    $product->translation?->title ?? $product->id,
                    $oldPrice,
                    $newPrice,
                    $product->shop->translation?->title ?? $product->shop_id,
                ],
                $user,
                eventReference: "product_{$product->id}_price_drop_user_{$userId}",
            );
        }

        return $results;
    }

    public function sendNewMessage(User $recipient, User $sender, string $shopName, string $productName = null): array
    {
        $variables = [$sender->firstname . ' ' . $sender->lastname, $shopName];
        if ($productName) {
            $variables[] = $productName;
        }

        return $this->send(
            'buyer_new_message',
            'buyer_new_message',
            $variables,
            $recipient,
            eventReference: "message_user_{$recipient->id}_sender_{$sender->id}",
        );
    }

    public function sendNewEnquiry(User $vendor, string $productName, User $buyer): array
    {
        return $this->send(
            'vendor_new_enquiry',
            'vendor_new_enquiry',
            [
                $productName,
                $buyer->firstname . ' ' . $buyer->lastname,
            ],
            $vendor,
            eventReference: "enquiry_vendor_{$vendor->id}_buyer_{$buyer->id}_product",
        );
    }

    public function getStats(array $filters = []): array
    {
        $query = WhatsappNotificationLog::query();

        if (isset($filters['date_from'])) {
            $query->whereDate('created_at', '>=', $filters['date_from']);
        }
        if (isset($filters['date_to'])) {
            $query->whereDate('created_at', '<=', $filters['date_to']);
        }
        if (isset($filters['notification_type'])) {
            $query->where('notification_type', $filters['notification_type']);
        }
        if (isset($filters['message_status'])) {
            $query->where('message_status', $filters['message_status']);
        }

        $total = $query->count();
        $sent = $query->where('message_status', WhatsappNotificationLog::STATUS_SENT)->count();
        $delivered = $query->where('message_status', WhatsappNotificationLog::STATUS_DELIVERED)->count();
        $read = $query->where('message_status', WhatsappNotificationLog::STATUS_READ)->count();
        $failed = $query->where('message_status', WhatsappNotificationLog::STATUS_FAILED)->count();
        $pending = $query->where('message_status', WhatsappNotificationLog::STATUS_PENDING)->count();

        return [
            'total' => $total,
            'sent' => $sent,
            'delivered' => $delivered,
            'read' => $read,
            'failed' => $failed,
            'pending' => $pending,
        ];
    }

    public function getLogs(array $filters = [], int $perPage = 20)
    {
        $query = WhatsappNotificationLog::with('user');

        if (isset($filters['date_from'])) {
            $query->whereDate('created_at', '>=', $filters['date_from']);
        }
        if (isset($filters['date_to'])) {
            $query->whereDate('created_at', '<=', $filters['date_to']);
        }
        if (isset($filters['notification_type'])) {
            $query->where('notification_type', $filters['notification_type']);
        }
        if (isset($filters['message_status'])) {
            $query->where('message_status', $filters['message_status']);
        }
        if (isset($filters['search'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('recipient_phone', 'like', "%{$filters['search']}%")
                    ->orWhere('template_name', 'like', "%{$filters['search']}%")
                    ->orWhereHas('user', function ($uq) use ($filters) {
                        $uq->where('email', 'like', "%{$filters['search']}%")
                            ->orWhere('firstname', 'like', "%{$filters['search']}%")
                            ->orWhere('lastname', 'like', "%{$filters['search']}%");
                    });
            });
        }

        return $query->orderByDesc('created_at')->paginate($perPage);
    }
}
