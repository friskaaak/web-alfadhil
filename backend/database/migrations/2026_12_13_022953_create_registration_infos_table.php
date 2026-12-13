<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('registration_infos', function (Blueprint $table) {
            $table->id();
            $table->string('title', 200);
            $table->string('academic_year', 50);
            $table->longText('schedule_info')->nullable();
            $table->json('requirements')->nullable();
            $table->longText('fee_info')->nullable();
            $table->string('contact_person', 150)->nullable();
            $table->boolean('is_open')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('registration_infos');
    }
};