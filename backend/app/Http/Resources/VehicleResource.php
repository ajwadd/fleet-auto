<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class VehicleResource extends JsonResource
{
    /**
     * Transform the Vehicle model into the camelCase JSON shape expected by Angular.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'brand' => $this->brand,
            'model' => $this->model,
            'category' => $this->category,
            'year' => $this->year,
            'plateNumber' => $this->plate_number,
            'pricePerDay' => $this->price_per_day,
            'mileage' => $this->mileage,
            'available' => (bool) $this->available,
            'image' => $this->image,
        ];
    }
}
