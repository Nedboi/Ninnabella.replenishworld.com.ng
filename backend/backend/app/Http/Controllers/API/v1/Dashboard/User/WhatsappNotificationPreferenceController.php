<?php

declare(strict_types=1);

namespace App\Http\Controllers\API\v1\Dashboard\User;

use App\Http\Controllers\Controller;
use App\Http\Requests\Whatsapp\UpdatePreferencesRequest;
use App\Models\User;
use App\Models\WhatsappNotificationPreference;
use App\Services\WhatsappNotification\WhatsappNotificationService;
use App\Services\WhatsappService\WhatsappService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class WhatsappNotificationPreferenceController extends Controller
{
    public function show(): JsonResponse
    {
        $user = Auth::user('sanctum');
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $pref = WhatsappNotificationPreference::forUser($user);
        $approvedTemplates = \App\Services\WhatsappNotification\WhatsappTemplateRegistry::all();

        return response()->json([
            'success' => true,
            'data' => [
                'whatsapp_enabled' => $pref->whatsapp_enabled,
                'phone' => $pref->phone ?? $user->phone,
                'phone_verified' => $pref->phone_verified,
                'consent_at' => $pref->consent_at,
                'consent_source' => $pref->consent_source,
                'opted_out_at' => $pref->opted_out_at,
                'preferences' => [
                    'messages' => $pref->notify_messages,
                    'orders' => $pref->notify_orders,
                    'product_alerts' => $pref->notify_product_alerts,
                    'price_drops' => $pref->notify_price_drops,
                    'enquiries' => $pref->notify_enquiries,
                    'marketing' => $pref->notify_marketing,
                ],
                'available_templates' => array_keys($approvedTemplates),
            ],
        ]);
    }

    public function update(UpdatePreferencesRequest $request): JsonResponse
    {
        $user = Auth::user('sanctum');
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $validated = $request->validated();

        $pref = WhatsappNotificationPreference::forUser($user);

        $updateData = [];

        if (isset($validated['whatsapp_enabled'])) {
            $updateData['whatsapp_enabled'] = (bool)$validated['whatsapp_enabled'];
            if ($validated['whatsapp_enabled'] && !$pref->consent_at) {
                $updateData['consent_at'] = now();
                $updateData['consent_source'] = 'dashboard';
                $updateData['opted_out_at'] = null;
            }
            if (!$validated['whatsapp_enabled'] && !$pref->opted_out_at) {
                $updateData['opted_out_at'] = now();
            }
        }

        if (isset($validated['phone'])) {
            $updateData['phone'] = $validated['phone'];
            $updateData['phone_verified'] = false;
        }

        foreach (['notify_messages', 'notify_orders', 'notify_product_alerts', 'notify_price_drops', 'notify_enquiries', 'notify_marketing'] as $field) {
            if (isset($validated[$field])) {
                $updateData[$field] = (bool)$validated[$field];
            }
        }

        if (!empty($updateData)) {
            $pref->update($updateData);
        }

        return response()->json([
            'success' => true,
            'message' => 'WhatsApp notification preferences updated',
            'data' => $pref->fresh(),
        ]);
    }

    public function optOut(): JsonResponse
    {
        $user = Auth::user('sanctum');
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $pref = WhatsappNotificationPreference::forUser($user);
        $pref->update([
            'whatsapp_enabled' => false,
            'opted_out_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'You have opted out of WhatsApp notifications',
        ]);
    }

    public function testNotification(): JsonResponse
    {
        $user = Auth::user('sanctum');
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $pref = WhatsappNotificationPreference::forUser($user);

        if (!$pref->whatsapp_enabled || $pref->opted_out_at) {
            return response()->json([
                'success' => false,
                'error' => 'WhatsApp notifications are not enabled',
            ], 400);
        }

        if (!$pref->phone) {
            return response()->json([
                'success' => false,
                'error' => 'No phone number registered',
            ], 400);
        }

        $result = (new WhatsappNotificationService(new \App\Services\WhatsappService\WhatsappService()))
            ->send(
                'buyer_order_confirmation',
                'buyer_order_confirmation',
                ['#12345', '₦50,000', 'Test Shop'],
                $user,
                eventReference: "test_whatsapp_{$user->id}_" . now()->timestamp,
            );

        return response()->json($result);
    }
}
