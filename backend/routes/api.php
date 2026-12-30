<?php

use App\Http\Controllers\Api\VehicleController;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'service' => 'FleetAuto Laravel API',
    ]);
});

Route::prefix('vehicles')->group(function () {
    Route::get('/', [VehicleController::class, 'index']);
    Route::get('/{vehicle}', [VehicleController::class, 'show'])->whereNumber('vehicle');
    Route::post('/', [VehicleController::class, 'store']);
    Route::put('/{vehicle}', [VehicleController::class, 'update'])->whereNumber('vehicle');
    Route::patch('/{vehicle}', [VehicleController::class, 'toggleAvailability'])->whereNumber('vehicle');
    Route::delete('/{vehicle}', [VehicleController::class, 'destroy'])->whereNumber('vehicle');
});
