<?php

declare(strict_types=1);

namespace App\Http\Controllers\API\v1\Dashboard\TaxiDriver;

use App\Helpers\ResponseError;
use App\Http\Requests\DeliveryManSetting\DeliveryManUpdateLocationRequest;
use App\Http\Resources\DeliveryManSettingResource;
use App\Models\TaxiDriver;
use App\Repositories\DeliveryManSettingRepository\DeliveryManSettingRepository;
use App\Services\DeliveryManSettingService\DeliveryManSettingService;
use Illuminate\Http\JsonResponse;

class TaxiDriverController extends \App\Http\Controllers\Controller
{
    use \App\Traits\ApiResponse;

    public function __construct(
        private DeliveryManSettingRepository $repository,
        private DeliveryManSettingService $service
    ) {
        $this->middleware(['sanctum.check', 'role:deliveryman']);
    }

    /**
     * Get taxi driver profile and settings.
     *
     * @return JsonResponse
     */
    public function show(): JsonResponse
    {
        $user = auth('sanctum')->user();
        $taxiDriver = $user->taxiDriver;

        if (empty($taxiDriver)) {
            return $this->onErrorResponse(['code' => ResponseError::ERROR_404]);
        }

        return $this->successResponse(
            __('errors.' . ResponseError::NO_ERROR, locale: $this->language),
            [
                'taxi_driver' => $taxiDriver,
                'user'        => $user->only(['firstname', 'lastname', 'phone', 'email']),
                'verification_status' => $taxiDriver->verification_status,
                'availability_status' => $taxiDriver->availability_status,
                'is_online' => $taxiDriver->isOnline(),
                'is_verified' => $taxiDriver->isVerified(),
            ]
        );
    }

    /**
     * Update taxi driver location.
     *
     * @param DeliveryManUpdateLocationRequest $request
     * @return JsonResponse
     */
    public function updateLocation(DeliveryManUpdateLocationRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $result = $this->service->updateLocation($validated);

        if (!data_get($result, 'status')) {
            return $this->onErrorResponse($result);
        }

        return $this->successResponse(
            __('errors.' . ResponseError::RECORD_WAS_SUCCESSFULLY_UPDATED, locale: $this->language),
            DeliveryManSettingResource::make(data_get($result, 'data'))
        );
    }

    /**
     * Set taxi driver online status.
     *
     * @return JsonResponse
     */
    public function online(): JsonResponse
    {
        $result = $this->service->updateOnline();

        if (!data_get($result, 'status')) {
            return $this->onErrorResponse($result);
        }

        return $this->successResponse(
            __('errors.' . ResponseError::RECORD_WAS_SUCCESSFULLY_CREATED, locale: $this->language),
            DeliveryManSettingResource::make(data_get($result, 'data'))
        );
    }

    /**
     * Get taxi driver booking requests.
     *
     * @return JsonResponse
     */
    public function rideRequests(): JsonResponse
    {
        $user = auth('sanctum')->user();
        $taxiDriver = $user->taxiDriver;

        if (empty($taxiDriver)) {
            return $this->onErrorResponse(['code' => ResponseError::ERROR_404]);
        }

        $requests = \App\Models\Booking::where('taxi_driver_id', $taxiDriver->id)
            ->where('taxi_status', \App\Models\Booking::TAXI_STATUS_REQUESTED)
            ->with(['user', 'service'])
            ->orderBy('created_at', 'desc')
            ->get();

        return $this->successResponse(
            __('errors.' . ResponseError::NO_ERROR, locale: $this->language),
            $requests
        );
    }
}
