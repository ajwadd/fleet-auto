<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class VehicleSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();

        $vehicles = [
            [
                'brand' => 'Dacia',
                'model' => 'Duster',
                'category' => 'SUV',
                'year' => 2023,
                'plate_number' => '45821-A-26',
                'price_per_day' => 420,
                'mileage' => 28500,
                'available' => true,
                'image' => 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'brand' => 'Renault',
                'model' => 'Clio 5',
                'category' => 'Citadine',
                'year' => 2024,
                'plate_number' => '78214-B-06',
                'price_per_day' => 280,
                'mileage' => 14200,
                'available' => true,
                'image' => 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'brand' => 'Peugeot',
                'model' => '208',
                'category' => 'Citadine',
                'year' => 2022,
                'plate_number' => '19450-D-01',
                'price_per_day' => 290,
                'mileage' => 41300,
                'available' => false,
                'image' => 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'brand' => 'Volkswagen',
                'model' => 'Passat',
                'category' => 'Berline',
                'year' => 2023,
                'plate_number' => '63210-A-06',
                'price_per_day' => 550,
                'mileage' => 32100,
                'available' => true,
                'image' => 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'brand' => 'Hyundai',
                'model' => 'Tucson',
                'category' => 'SUV',
                'year' => 2024,
                'plate_number' => '88412-E-26',
                'price_per_day' => 620,
                'mileage' => 11500,
                'available' => false,
                'image' => 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'brand' => 'Mercedes-Benz',
                'model' => 'Classe E',
                'category' => 'Luxe',
                'year' => 2024,
                'plate_number' => '99001-A-06',
                'price_per_day' => 1450,
                'mileage' => 9800,
                'available' => true,
                'image' => 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'brand' => 'BMW',
                'model' => 'Série 5',
                'category' => 'Luxe',
                'year' => 2023,
                'plate_number' => '74125-B-01',
                'price_per_day' => 1500,
                'mileage' => 18400,
                'available' => false,
                'image' => 'https://images.unsplash.com/photo-1556189250-72ba954cfc2b?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'brand' => 'Renault',
                'model' => 'Kangoo Express',
                'category' => 'Utilitaire',
                'year' => 2021,
                'plate_number' => '31209-H-06',
                'price_per_day' => 360,
                'mileage' => 67800,
                'available' => true,
                'image' => 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'brand' => 'Toyota',
                'model' => 'Corolla',
                'category' => 'Berline',
                'year' => 2022,
                'plate_number' => '52014-D-26',
                'price_per_day' => 440,
                'mileage' => 48900,
                'available' => true,
                'image' => 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'brand' => 'Dacia',
                'model' => 'Sandero Stepway',
                'category' => 'Citadine',
                'year' => 2023,
                'plate_number' => '28901-A-40',
                'price_per_day' => 260,
                'mileage' => 23400,
                'available' => true,
                'image' => 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'brand' => 'Ford',
                'model' => 'Transit Custom',
                'category' => 'Utilitaire',
                'year' => 2022,
                'plate_number' => '60432-B-06',
                'price_per_day' => 490,
                'mileage' => 54200,
                'available' => false,
                'image' => 'https://images.unsplash.com/photo-1566008885218-90abf9200ddb?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'brand' => 'Audi',
                'model' => 'A4',
                'category' => 'Berline',
                'year' => 2024,
                'plate_number' => '84512-E-01',
                'price_per_day' => 780,
                'mileage' => 15600,
                'available' => true,
                'image' => 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'brand' => 'Range Rover',
                'model' => 'Evoque',
                'category' => 'Luxe',
                'year' => 2025,
                'plate_number' => '10294-A-06',
                'price_per_day' => 1850,
                'mileage' => 4500,
                'available' => true,
                'image' => 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'brand' => 'Kia',
                'model' => 'Sportage',
                'category' => 'SUV',
                'year' => 2023,
                'plate_number' => '41789-D-26',
                'price_per_day' => 580,
                'mileage' => 29100,
                'available' => true,
                'image' => 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80',
            ],
            [
                'brand' => 'Citroën',
                'model' => 'Berlingo',
                'category' => 'Utilitaire',
                'year' => 2023,
                'plate_number' => '55103-B-40',
                'price_per_day' => 390,
                'mileage' => 37600,
                'available' => false,
                'image' => 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=900&q=80',
            ],
        ];

        foreach ($vehicles as $vehicle) {
            DB::table('vehicles')->updateOrInsert(
                ['plate_number' => $vehicle['plate_number']],
                array_merge($vehicle, ['created_at' => $now, 'updated_at' => $now])
            );
        }
    }
}
