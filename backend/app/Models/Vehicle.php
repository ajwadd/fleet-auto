<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Vehicle extends Model
{
    use HasFactory;

    public const ALLOWED_CATEGORIES = [
        'Citadine',
        'Berline',
        'SUV',
        'Utilitaire',
        'Luxe',
    ];

    /**
     * Explicitly allowlisted attributes to prevent mass-assignment vulnerabilities.
     *
     * @var list<string>
     */
    protected $fillable = [
        'brand',
        'model',
        'category',
        'year',
        'plate_number',
        'price_per_day',
        'mileage',
        'available',
        'image',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'price_per_day' => 'integer',
            'mileage' => 'integer',
            'available' => 'boolean',
        ];
    }
}
