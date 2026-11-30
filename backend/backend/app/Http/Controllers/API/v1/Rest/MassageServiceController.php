<?php
declare(strict_types=1);

namespace App\Http\Controllers\API\v1\Rest;

use App\Helpers\ResponseError;
use App\Models\Category;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MassageServiceController extends RestBaseController
{
    /**
     * List massage services, optionally filtered by city, with city-specific prices.
     */
    public function index(Request $request): JsonResponse
    {
        $cityId = $request->query('city_id');
        $perPage = (int) $request->query('perPage', 20);

        $category = Category::where('slug', 'massage-services')->first();

        $query = Service::with(['translation', 'shop.translation', 'prices'])
            ->where('status', 'accepted');

        $search = $request->query('search');
        $all = $request->query('all');

        if ($search) {
            // Searching: cover ALL services (spa, taxi, shortlet, massage) by title (ANY word)
            $words = preg_split('/\s+/', trim($search), -1, PREG_SPLIT_NO_EMPTY);
            $query->whereHas('translation', function ($q) use ($words) {
                foreach ($words as $word) {
                    $q->where('title', 'like', "%{$word}%");
                }
            });
        } elseif (!$all && $category) {
            // No search, not "all": only massage services (for the carousel)
            $query->where('category_id', $category->id);
        }

        // Only services that have a price for the selected city (carousel mode, not search)
        if ($cityId && !$search) {
            $query->whereHas('prices', fn ($q) => $q->where('city_id', $cityId));
        }

        $paginator = $query->paginate($perPage);

        $data = array_map(function (Service $s) use ($cityId) {
            $price = (float) $s->price;
            if ($cityId) {
                $cityPrice = $s->prices->firstWhere('city_id', (int) $cityId);
                if ($cityPrice) {
                    $price = (float) $cityPrice->price;
                }
            }

            return [
                'id'          => $s->id,
                'title'       => $s->translation?->title,
                'price'       => $price,
                'img'         => $s->img,
                'interval'    => $s->interval,
                'pricing_unit'=> $s->pricing_unit,
                'shop'        => $s->shop,
            ];
        }, $paginator->items());

        return $this->successResponse(
            __('errors.' . ResponseError::NO_ERROR, locale: $this->language),
            [
                'data'          => $data,
                'current_page'  => $paginator->currentPage(),
                'last_page'     => $paginator->lastPage(),
                'per_page'      => $paginator->perPage(),
                'total'         => $paginator->total(),
                'next_page_url' => $paginator->nextPageUrl(),
                'prev_page_url' => $paginator->previousPageUrl(),
            ]
        );
    }
}