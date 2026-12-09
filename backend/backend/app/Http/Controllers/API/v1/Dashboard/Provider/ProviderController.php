<?php

declare(strict_types=1);

namespace App\Http\Controllers\API\v1\Dashboard\Provider;

use App\Helpers\ResponseError;
use App\Http\Requests\FilterParamsRequest;
use App\Models\Category;
use App\Models\Service;
use App\Models\ServiceMaster;
use App\Models\User;
use App\Repositories\DashboardRepository\DashboardRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Throwable;

class ProviderController extends ProviderBaseController
{
    /**
     * Get provider dashboard statistics based on provider type.
     *
     * @param FilterParamsRequest $request
     * @return JsonResponse
     */
    public function statistics(FilterParamsRequest $request): JsonResponse
    {
        $user = auth('sanctum')->user();
        $filter = $request->merge(['user_id' => $user->id])->all();

        return $this->successResponse(
            __('errors.' . ResponseError::NO_ERROR, locale: $this->language),
            (new DashboardRepository)->providerStatistics($filter, $user->provider_type)
        );
    }

    /**
     * Get provider profile with type-specific details.
     *
     * @return JsonResponse
     */
    public function profile(): JsonResponse
    {
        $user = auth('sanctum')->user()->load(['shop', 'taxiDriver']);

        $data = [
            'id'               => $user->id,
            'firstname'        => $user->firstname,
            'lastname'         => $user->lastname,
            'phone'            => $user->phone,
            'email'            => $user->email,
            'provider_type'    => $user->provider_type,
            'provider_type_label' => $user->getProviderTypeLabel(),
            'role'             => $user->getRoleAttribute(),
            'shop'             => $user->shop,
            'taxi_driver'      => $user->taxiDriver,
            'active'           => $user->active,
        ];

        return $this->successResponse(
            __('errors.' . ResponseError::NO_ERROR, locale: $this->language),
            $data
        );
    }

    /**
     * Update provider profile.
     *
     * @param FilterParamsRequest $request
     * @return JsonResponse
     */
    public function updateProfile(FilterParamsRequest $request): JsonResponse
    {
        $user = auth('sanctum')->user();
        $validated = $request->validated();

        $updatable = ['firstname', 'lastname', 'email', 'phone'];
        $data = array_intersect_key($validated, array_flip($updatable));

        if (!empty($data)) {
            $user->update($data);
        }

        return $this->successResponse(
            __('errors.' . ResponseError::RECORD_WAS_SUCCESSFULLY_UPDATED, locale: $this->language),
            $user->fresh()
        );
    }

    /**
     * Get available provider types for registration.
     *
     * @return JsonResponse
     */
    public function types(): JsonResponse
    {
        return $this->successResponse(
            __('errors.' . ResponseError::NO_ERROR, locale: $this->language),
            User::PROVIDER_TYPES
        );
    }

    /**
     * List provider's services.
     *
     * @param FilterParamsRequest $request
     * @return JsonResponse
     */
    public function services(FilterParamsRequest $request): JsonResponse
    {
        $user = auth('sanctum')->user();

        $query = Service::query()
            ->with(['category.translation', 'serviceMasters.master', 'serviceMasters.pricing'])
            ->where('status', Service::STATUS_ACCEPTED);

        if ($user->isSpaOwner() && $user->shop) {
            $query->where('shop_id', $user->shop->id);
        } elseif ($user->isIndependentMasseuse() || $user->isSpaMasseuse()) {
            $query->whereHas('serviceMasters', fn($q) => $q->where('master_id', $user->id));
        }

        $categoryId = $request->input('category_id');
        if ($categoryId) {
            $query->where('category_id', $categoryId);
        }

        $services = $query->paginate($request->input('perPage', 15));

        return $this->successResponse(
            __('errors.' . ResponseError::NO_ERROR, locale: $this->language),
            $services
        );
    }

    /**
     * Store a new service for the provider.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function storeService(Request $request): JsonResponse
    {
        $user = auth('sanctum')->user();

        $validated = $request->validate([
            'category_id'         => 'required|exists:categories,id',
            'title'               => 'required|string|max:255',
            'description'         => 'nullable|string',
            'price'               => 'required|numeric|min:0',
            'promotional_price'   => 'nullable|numeric|min:0',
            'interval'            => 'required|integer|min:5',
            'type'                => 'required|in:online,offline_in,offline_out',
            'delivery_location'   => 'nullable|array',
            'delivery_location.*' => 'in:studio,branch,home,hotel',
            'equipment'           => 'nullable|string',
            'gender'              => 'nullable|integer|in:1,2,3',
            'img'                 => 'nullable|string',
            'pricing_unit'        => 'nullable|string|in:fixed,hourly',
        ]);

        try {
            $shopId = null;
            if ($user->isSpaOwner() && $user->shop) {
                $shopId = $user->shop->id;
            }

            $service = Service::create([
                'category_id'      => $validated['category_id'],
                'shop_id'          => $shopId,
                'slug'             => Str::slug($validated['title']),
                'type'             => $validated['type'],
                'status'           => Service::STATUS_ACCEPTED,
                'price'            => $validated['price'],
                'promotional_price'=> $validated['promotional_price'] ?? null,
                'interval'         => $validated['interval'],
                'img'              => $validated['img'] ?? null,
                'equipment'        => $validated['equipment'] ?? null,
                'data'             => array_filter([
                    'delivery_location' => $validated['delivery_location'] ?? [],
                ]),
                'gender'           => $validated['gender'] ?? Service::ALL_GENDERS,
                'pricing_unit'     => $validated['pricing_unit'] ?? 'fixed',
            ]);

            // Create translation
            \App\Models\ServiceTranslation::create([
                'service_id' => $service->id,
                'locale'     => app()->getLocale(),
                'title'      => $validated['title'],
                'description'=> $validated['description'] ?? null,
                'keywords'   => null,
            ]);

            // If independent masseuse, create service_master link
            if ($user->isIndependentMasseuse() || $user->isSpaMasseuse()) {
                ServiceMaster::create([
                    'service_id' => $service->id,
                    'master_id'  => $user->id,
                    'shop_id'    => $shopId,
                    'price'      => $validated['price'],
                    'interval'   => $validated['interval'],
                    'active'     => true,
                    'type'       => $validated['type'],
                    'gender'     => $validated['gender'] ?? Service::ALL_GENDERS,
                ]);
            }

            return $this->successResponse(
                __('errors.' . ResponseError::RECORD_WAS_SUCCESSFULLY_CREATED, locale: $this->language),
                $service->load(['category.translation', 'serviceMasters'])
            );
        } catch (Throwable $e) {
            return $this->onErrorResponse([
                'code'    => ResponseError::ERROR_500,
                'message' => $e->getMessage(),
            ]);
        }
    }

    /**
     * Update a provider's service.
     *
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function updateService(Request $request, int $id): JsonResponse
    {
        $user = auth('sanctum')->user();

        $service = Service::find($id);
        if (!$service) {
            return $this->onErrorResponse(['code' => ResponseError::ERROR_404]);
        }

        // Check ownership
        if ($user->isSpaOwner() && $user->shop && $service->shop_id !== $user->shop->id) {
            return $this->onErrorResponse(['code' => ResponseError::ERROR_403]);
        }
        if (($user->isIndependentMasseuse() || $user->isSpaMasseuse()) &&
            !$service->serviceMasters()->where('master_id', $user->id)->exists()) {
            return $this->onErrorResponse(['code' => ResponseError::ERROR_403]);
        }

        $validated = $request->validate([
            'category_id'         => 'sometimes|required|exists:categories,id',
            'title'               => 'sometimes|required|string|max:255',
            'description'         => 'nullable|string',
            'price'               => 'sometimes|required|numeric|min:0',
            'promotional_price'   => 'nullable|numeric|min:0',
            'interval'            => 'sometimes|required|integer|min:5',
            'type'                => 'sometimes|required|in:online,offline_in,offline_out',
            'delivery_location'   => 'nullable|array',
            'delivery_location.*' => 'in:studio,branch,home,hotel',
            'equipment'           => 'nullable|string',
            'gender'              => 'sometimes|nullable|integer|in:1,2,3',
            'active'              => 'sometimes|boolean',
            'img'                 => 'nullable|string',
            'pricing_unit'        => 'nullable|string|in:fixed,hourly',
        ]);

        try {
            $updateData = [];
            $fields = ['category_id', 'type', 'status', 'price', 'promotional_price', 'interval', 'img', 'equipment', 'gender', 'pricing_unit'];
            foreach ($fields as $field) {
                if (array_key_exists($field, $validated)) {
                    $updateData[$field] = $validated[$field];
                }
            }

            if (array_key_exists('delivery_location', $validated)) {
                $updateData['data'] = array_merge(
                    $service->data ?? [],
                    ['delivery_location' => $validated['delivery_location']]
                );
            }

            if (array_key_exists('title', $validated)) {
                $updateData['slug'] = Str::slug($validated['title']);
            }

            $service->update($updateData);

            // Update translation
            if (array_key_exists('title', $validated) || array_key_exists('description', $validated)) {
                \App\Models\ServiceTranslation::updateOrCreate(
                    ['service_id' => $service->id, 'locale' => app()->getLocale()],
                    [
                        'title'      => $validated['title'] ?? $service->translation?->title,
                        'description'=> $validated['description'] ?? $service->translation?->description,
                    ]
                );
            }

            // Update service_master if masseuse
            if (($user->isIndependentMasseuse() || $user->isSpaMasseuse()) &&
                $serviceMaster = $service->serviceMasters()->where('master_id', $user->id)->first()) {
                $masterUpdate = [];
                $masterFields = ['price', 'interval', 'active', 'type', 'gender'];
                foreach ($masterFields as $field) {
                    if (array_key_exists($field, $validated)) {
                        $masterUpdate[$field] = $validated[$field];
                    }
                }
                if (!empty($masterUpdate)) {
                    $serviceMaster->update($masterUpdate);
                }
            }

            return $this->successResponse(
                __('errors.' . ResponseError::RECORD_WAS_SUCCESSFULLY_UPDATED, locale: $this->language),
                $service->fresh()->load(['category.translation', 'serviceMasters'])
            );
        } catch (Throwable $e) {
            return $this->onErrorResponse([
                'code'    => ResponseError::ERROR_500,
                'message' => $e->getMessage(),
            ]);
        }
    }

    /**
     * Delete a provider's service.
     *
     * @param int $id
     * @return JsonResponse
     */
    public function destroyService(int $id): JsonResponse
    {
        $user = auth('sanctum')->user();

        $service = Service::find($id);
        if (!$service) {
            return $this->onErrorResponse(['code' => ResponseError::ERROR_404]);
        }

        // Check ownership
        if ($user->isSpaOwner() && $user->shop && $service->shop_id !== $user->shop->id) {
            return $this->onErrorResponse(['code' => ResponseError::ERROR_403]);
        }
        if (($user->isIndependentMasseuse() || $user->isSpaMasseuse()) &&
            !$service->serviceMasters()->where('master_id', $user->id)->exists()) {
            return $this->onErrorResponse(['code' => ResponseError::ERROR_403]);
        }

        $service->delete();

        return $this->successResponse(
            __('errors.' . ResponseError::RECORD_WAS_SUCCESSFULLY_DELETED, locale: $this->language),
            null
        );
    }
}


