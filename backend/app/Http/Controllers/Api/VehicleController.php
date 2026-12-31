<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreVehicleRequest;
use App\Http\Requests\ToggleAvailabilityRequest;
use App\Http\Requests\UpdateVehicleRequest;
use App\Http\Resources\VehicleResource;
use App\Models\Vehicle;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class VehicleController extends Controller
{
    private const SORTABLE_COLUMNS = [
        'pricePerDay' => 'price_per_day',
        'year' => 'year',
        'id' => 'id',
    ];

    public function index(Request $request): JsonResponse
    {
        $query = Vehicle::query();

        // Dynamic search (brand, model, plate_number) with escaped LIKE wildcards
        $search = trim((string) $request->query('q', ''));
        if ($search !== '') {
            $escaped = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $search);
            $like = "%{$escaped}%";
            $query->where(function ($builder) use ($like) {
                $builder
                    ->where('brand', 'like', $like)
                    ->orWhere('model', 'like', $like)
                    ->orWhere('plate_number', 'like', $like);
            });
        }

        // Category filter (strict allowlist)
        $category = (string) $request->query('category', '');
        if ($category !== '' && in_array($category, Vehicle::ALLOWED_CATEGORIES, true)) {
            $query->where('category', $category);
        }

        // Availability filter
        $available = $request->query('available');
        if ($available === 'true' || $available === '1') {
            $query->where('available', true);
        } elseif ($available === 'false' || $available === '0') {
            $query->where('available', false);
        }

        // Safe allowlisted sorting
        $sortKey = (string) $request->query('_sort', 'id');
        $sortColumn = self::SORTABLE_COLUMNS[$sortKey] ?? 'id';
        $sortOrder = strtolower((string) $request->query('_order', 'asc')) === 'desc'
            ? 'desc'
            : 'asc';
        $query->orderBy($sortColumn, $sortOrder);

        $total = (clone $query)->count();

        // Server-side pagination (_page & _limit) with bounded limit to prevent abuse
        if ($request->filled('_page') || $request->filled('_limit')) {
            $page = max(1, (int) $request->query('_page', 1));
            $limit = min(100, max(1, (int) $request->query('_limit', 6)));
            $vehicles = $query->forPage($page, $limit)->get();
        } else {
            $vehicles = $query->get();
        }

        return response()
            ->json(VehicleResource::collection($vehicles)->resolve())
            ->header('X-Total-Count', (string) $total);
    }

    public function show(Vehicle $vehicle): JsonResponse
    {
        return response()->json((new VehicleResource($vehicle))->resolve());
    }

    public function store(StoreVehicleRequest $request): JsonResponse
    {
        $vehicle = Vehicle::create($request->toVehicleAttributes());

        return response()->json((new VehicleResource($vehicle))->resolve(), 201);
    }

    public function update(UpdateVehicleRequest $request, Vehicle $vehicle): JsonResponse
    {
        $vehicle->update($request->toVehicleAttributes());

        return response()->json((new VehicleResource($vehicle->fresh()))->resolve());
    }

    public function toggleAvailability(ToggleAvailabilityRequest $request, Vehicle $vehicle): JsonResponse
    {
        $validated = $request->validated();
        $available = array_key_exists('available', $validated)
            ? (bool) $validated['available']
            : ! $vehicle->available;

        $vehicle->update(['available' => $available]);

        return response()->json((new VehicleResource($vehicle->fresh()))->resolve());
    }

    public function destroy(Vehicle $vehicle): Response
    {
        $vehicle->delete();

        return response()->noContent();
    }
}
