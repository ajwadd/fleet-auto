<?php

namespace App\Http\Requests;

use App\Models\Vehicle;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreVehicleRequest extends FormRequest
{
    public const PLATE_REGEX = '/^[A-Z0-9]{1,6}-[A-Z0-9]{1,3}-[A-Z0-9]{1,4}$/';

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'brand' => is_string($this->input('brand')) ? trim($this->input('brand')) : $this->input('brand'),
            'model' => is_string($this->input('model')) ? trim($this->input('model')) : $this->input('model'),
            'plateNumber' => is_string($this->input('plateNumber'))
                ? strtoupper(trim($this->input('plateNumber')))
                : $this->input('plateNumber'),
            'image' => is_string($this->input('image')) ? trim($this->input('image')) : $this->input('image'),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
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
                Rule::unique('vehicles', 'plate_number'),
            ],
            'pricePerDay' => ['required', 'integer', 'min:1', 'max:100000'],
            'mileage' => ['required', 'integer', 'min:0', 'max:2000000'],
            'available' => ['sometimes', 'boolean'],
            'image' => ['required', 'string', 'max:500', 'url:http,https'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'category.in' => 'La catégorie doit être parmi : '.implode(', ', Vehicle::ALLOWED_CATEGORIES).'.',
            'year.between' => 'L\'année doit être comprise entre 2000 et 2027.',
            'plateNumber.regex' => 'Format d\'immatriculation invalide (ex: 45821-A-26 ou AB-123-CD).',
            'plateNumber.unique' => 'Ce numéro d\'immatriculation est déjà enregistré.',
            'pricePerDay.min' => 'Le tarif journalier doit être strictement supérieur à 0.',
            'mileage.min' => 'Le kilométrage doit être supérieur ou égal à 0.',
            'image.url' => 'L\'URL de l\'image doit commencer par http:// ou https://.',
        ];
    }

    /**
     * Map validated camelCase payload to snake_case database columns.
     *
     * @return array<string, mixed>
     */
    public function toVehicleAttributes(): array
    {
        $validated = $this->validated();

        return [
            'brand' => $validated['brand'],
            'model' => $validated['model'],
            'category' => $validated['category'],
            'year' => (int) $validated['year'],
            'plate_number' => $validated['plateNumber'],
            'price_per_day' => (int) $validated['pricePerDay'],
            'mileage' => (int) $validated['mileage'],
            'available' => (bool) ($validated['available'] ?? true),
            'image' => $validated['image'],
        ];
    }
}
