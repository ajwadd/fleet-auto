<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vehicles', function (Blueprint $table) {
            $table->id();
            $table->string('brand', 100);
            $table->string('model', 100);
            $table->enum('category', ['Citadine', 'Berline', 'SUV', 'Utilitaire', 'Luxe']);
            $table->unsignedSmallInteger('year');
            $table->string('plate_number', 30)->unique();
            $table->unsignedInteger('price_per_day');
            $table->unsignedInteger('mileage')->default(0);
            $table->boolean('available')->default(true);
            $table->string('image', 500);
            $table->timestamps();

            $table->index(['category', 'available']);
            $table->index('price_per_day');
            $table->index('year');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vehicles');
    }
};
