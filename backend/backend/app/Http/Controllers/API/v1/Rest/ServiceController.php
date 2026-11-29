<?php
declare(strict_types=1);

namespace App\Http\Controllers\API\v1\Rest;

use App\Helpers\ResponseError;
use App\Http\Requests\FilterParamsRequest;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\ServiceResource;
use App\Models\Category;
use App\Models\Service;
use App\Repositories\CategoryRepository\CategoryRepository;
use App\Repositories\ServiceRepository\ServiceRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ServiceController extends RestBaseController
{
    public function __construct(private ServiceRepository $repository, private CategoryRepository $categoryRepository)
    {
        parent::__construct();
    }

    /**
     * Display a listing of the resource.
     *
     * @param FilterParamsRequest $request
     * @return AnonymousResourceCollection
     */
    public function index(FilterParamsRequest $request): AnonymousResourceCollection
    {
        $models = $this->repository->paginate($request->merge(['has_master' => true])->all());

        return ServiceResource::collection($models);
    }

    /**
     * Display the specified resource.
     *
     * @param Service $service
     * @return JsonResponse
     */
    public function show(Service $service): JsonResponse
    {
        return $this->successResponse(
            __('errors.' . ResponseError::NO_ERROR, locale: $this->language),
            ServiceResource::make($this->repository->show($service))
        );
    }

    /**
     * Get massage types (categories under Spa category).
     *
     * @param FilterParamsRequest $request
     * @return AnonymousResourceCollection
     */
    public function massageTypes(FilterParamsRequest $request): AnonymousResourceCollection
    {
        $spa = Category::where('slug', 'spa')
            ->where('type', Category::MAIN)
            ->first();

        if (!$spa) {
            return CategoryResource::collection(collect());
        }

        $categories = $this->categoryRepository->children($spa->id, $request->all());

        return CategoryResource::collection($categories);
    }

    /**
     * Get massage services offered by providers with filters.
     *
     * @param FilterParamsRequest $request
     * @return AnonymousResourceCollection
     */
    public function massageServices(FilterParamsRequest $request): AnonymousResourceCollection
    {
        // Includes the 'spa' MAIN category itself plus all its child
        // service categories (Swedish, Deep Tissue, Hot Stone, etc.)
        $filter = $request->all();
        unset($filter['category_id']);
        $filter['massage_only'] = true;

        $models = $this->repository->paginate($filter);

        return ServiceResource::collection($models);
    }
}
