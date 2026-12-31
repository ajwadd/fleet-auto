<?php

namespace App\Http\Requests;

use App\Models\Vehicle;
use Illuminate\Validation\Rule;

class UpdateVehicleRequest extends StoreVehicleRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var Vehicle|int|string|null $routeVehicle */
        $routeVehicle = $this->route('vehicle');
        $vehicleId = $routeVehicle instanceof Vehicle ? $routeVehicle->id : $routeVehicle;

        return [
            'brand' => ['required', 'string', 'min:2', 'max:100'],
            'model' => ['required', 'string', 'min:1', 'max:100'],
            'category' => ['required', 'string', Rule::in(Vehicle::ALLOWED_CATEGORIES)],
            'year' => ['required', 'integer', 'between:2000,2027'],
            'plateNumber' => [
                'required',
                'string',
                'max:30',
                'regex:'.self::PLATE_REGEX,
                Rule::unique('vehicles', 'plate_number')->ignore($vehicleId),
            ],
            'pricePerDay' => ['required', 'integer', 'min:1', 'max:100000'],
            'mileage' => ['required', 'integer', 'min:0', 'max:2000000'],
            'available' => ['sometimes', 'boolean'],
            'image' => ['required', 'string', 'max:500', 'url:http,https'],
        ];
    }
}
