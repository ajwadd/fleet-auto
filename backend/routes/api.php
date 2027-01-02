<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\VehicleController;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'service' => 'FleetAuto Laravel API',
    ]);
});

// Authentication routes (Laravel Sanctum)
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });
});

// Public read-only vehicle catalog
Route::prefix('vehicles')->group(function () {
    Route::get('/', [VehicleController::class, 'index']);
    Route::get('/{vehicle}', [VehicleController::class, 'show'])->whereNumber('vehicle');

    // Protected CRUD write operations (require valid Sanctum Bearer token)
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/', [VehicleController::class, 'store']);
        Route::put('/{vehicle}', [VehicleController::class, 'update'])->whereNumber('vehicle');
        Route::patch('/{vehicle}', [VehicleController::class, 'toggleAvailability'])->whereNumber('vehicle');
        Route::delete('/{vehicle}', [VehicleController::class, 'destroy'])->whereNumber('vehicle');
    });
});
