<?php

declare(strict_types=1);

namespace App\Http\Controllers\API\v1\Dashboard\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Whatsapp\UpdateSettingsRequest;
use App\Models\WhatsappNotificationLog;
use App\Models\WhatsappNotificationPreference;
use App\Models\WhatsappSetting;
use App\Services\WhatsappNotification\WhatsappNotificationService;
use App\Services\WhatsappService\WhatsappService;
use App\Services\WhatsappNotification\WhatsappTemplateRegistry;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class WhatsAppAdminController extends Controller
{
    public function settings(): JsonResponse
    {
        $user = Auth::user('sanctum');
        if (!$user || !$user->hasRole('admin')) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $settings = [];
        $keys = [
            'whatsapp_enabled',
            'whatsapp_access_token',
            'whatsapp_phone_number_id',
            'whatsapp_business_account_id',
            'whatsapp_webhook_verify_token',
            'whatsapp_api_version',
        ];

        foreach ($keys as $key) {
            $settings[$key] = WhatsappSetting::get($key);
        }

        $approvedTemplates = WhatsappSetting::get('whatsapp_approved_templates', '[]');
        $approvedList = json_decode($approvedTemplates, true) ?? [];

        $templates = WhatsappTemplateRegistry::all();
        $templateList = [];
        foreach ($templates as $key => $template) {
            $templateList[$key] = [
                'meta_template_name' => $template['meta_template_name'],
                'category' => $template['category'],
                'approved' => isset($approvedList[$key]),
                'meta_template_id' => $approvedList[$key] ?? null,
            ];
        }

        return response()->json([
            'success' => true,
            'data' => [
                'settings' => $settings,
                'templates' => $templateList,
            ],
        ]);
    }

    public function updateSettings(UpdateSettingsRequest $request): JsonResponse
    {
        $user = Auth::user('sanctum');
        if (!$user || !$user->hasRole('admin')) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validated();

        foreach ($validated as $key => $value) {
            $isSecret = in_array($key, ['whatsapp_access_token', 'whatsapp_webhook_verify_token']);
            WhatsappSetting::set($key, $value, $isSecret);
        }

        return response()->json([
            'success' => true,
            'message' => 'WhatsApp settings updated',
        ]);
    }

    public function approveTemplate(string $templateKey): JsonResponse
    {
        $user = Auth::user('sanctum');
        if (!$user || !$user->hasRole('admin')) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $template = WhatsappTemplateRegistry::get($templateKey);
        if (!$template) {
            return response()->json(['error' => 'Template not found'], 404);
        }

        // In production, admin would enter the Meta template ID here
        // For now, mark as approved with a placeholder
        WhatsappTemplateRegistry::markApproved($templateKey, 'meta_' . $templateKey);

        return response()->json([
            'success' => true,
            'message' => "Template {$templateKey} marked as approved",
        ]);
    }

    public function logs(array $filters = []): JsonResponse
    {
        $user = Auth::user('sanctum');
        if (!$user || !$user->hasRole('admin')) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $perPage = request('per_page', 20);
        $result = (new WhatsappNotificationService(new \App\Services\WhatsappService\WhatsappService()))
            ->getLogs($filters, $perPage);

        return response()->json([
            'success' => true,
            'data' => $result,
        ]);
    }

    public function stats(): JsonResponse
    {
        $user = Auth::user('sanctum');
        if (!$user || !$user->hasRole('admin')) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $stats = (new WhatsappNotificationService(new \App\Services\WhatsappService\WhatsappService()))
            ->getStats();

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }

    public function toggleGlobal(bool $enabled): JsonResponse
    {
        $user = Auth::user('sanctum');
        if (!$user || !$user->hasRole('admin')) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        WhatsappSetting::set('whatsapp_enabled', $enabled ? 'true' : 'false');

        return response()->json([
            'success' => true,
            'message' => "WhatsApp notifications " . ($enabled ? 'enabled' : 'disabled'),
        ]);
    }
}
