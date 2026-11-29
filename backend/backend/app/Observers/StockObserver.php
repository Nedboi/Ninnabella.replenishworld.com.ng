<?php

declare(strict_types=1);

namespace App\Observers;

use App\Models\PriceDropSubscription;
use App\Models\Product;
use App\Models\ProductAvailabilitySubscription;
use App\Models\Stock;
use App\Services\WhatsappNotification\WhatsappNotificationService;
use App\Services\WhatsappService\WhatsappService;
use Log;

class StockObserver
{
    public function updating(Stock $stock): void
    {
        // Capture original values before update
        $stock->setRelation('original_quantity', $stock->getOriginal('quantity'));
        $stock->setRelation('original_price', $stock->getOriginal('price'));
    }

    public function updated(Stock $stock): void
    {
        $originalQuantity = $stock->getRelation('original_quantity');
        $originalPrice = $stock->getRelation('original_price');

        $stock->load(['product.translation', 'product.shop.translation']);

        $product = $stock->product;

        if (!$product) {
            return;
        }

        // Check for product availability change (out of stock -> in stock)
        if ($originalQuantity === 0 && $stock->quantity > 0) {
            $this->notifyProductAvailable($product);
        }

        // Check for price drop
        if ($originalPrice && $stock->price < $originalPrice) {
            $this->notifyPriceDrop($product, $originalPrice, $stock->price);
        }
    }

    protected function notifyProductAvailable(Product $product): void
    {
        $subscriptions = ProductAvailabilitySubscription::where('product_id', $product->id)
            ->where('notification_status', true)
            ->whereNull('notified_at')
            ->get();

        foreach ($subscriptions as $subscription) {
            try {
                (new WhatsappNotificationService(new \App\Services\WhatsappService\WhatsappService()))
                    ->sendProductAvailable($product, [$subscription->user_id]);
            } catch (\Throwable $e) {
                Log::warning('WhatsApp product availability notification failed: ' . $e->getMessage());
            }
        }
    }

    protected function notifyPriceDrop(Product $product, float $oldPrice, float $newPrice): void
    {
        $subscriptions = PriceDropSubscription::where('product_id', $product->id)
            ->where('notification_status', true)
            ->whereNull('notified_at')
            ->get();

        foreach ($subscriptions as $subscription) {
            $dropPercent = (($oldPrice - $newPrice) / $oldPrice) * 100;
            if ($dropPercent < $subscription->drop_threshold_percent) {
                continue;
            }

            try {
                (new WhatsappNotificationService(new \App\Services\WhatsappService\WhatsappService()))
                    ->sendPriceDrop($product, $oldPrice, $newPrice, [$subscription->user_id]);
            } catch (\Throwable $e) {
                Log::warning('WhatsApp price drop notification failed: ' . $e->getMessage());
            }
        }
    }
}
