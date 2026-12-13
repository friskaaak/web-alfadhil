<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pondok_profiles', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150)->default('Pondok Pesantren AL-FADHIL');
            $table->string('tagline', 255)->nullable();
            $table->text('short_description')->nullable();
            $table->longText('full_description')->nullable();
            $table->longText('history')->nullable();
            $table->text('vision')->nullable();
            $table->json('mission')->nullable();
            $table->json('educational_goals')->nullable();
            $table->json('advantages')->nullable();
            $table->json('facilities')->nullable();
            $table->json('daily_activities')->nullable();
            $table->json('leadership_staff')->nullable();
            $table->string('hero_image', 255)->nullable();
            $table->string('profile_image', 255)->nullable();
            $table->text('address')->nullable();
            $table->string('whatsapp', 30)->nullable();
            $table->string('email', 150)->nullable();
            $table->string('instagram', 255)->nullable();
            $table->string('facebook', 255)->nullable();
            $table->text('google_maps_embed')->nullable();
            $table->string('bank_name', 100)->nullable();
            $table->string('bank_account_number', 50)->nullable();
            $table->string('bank_account_holder', 150)->nullable();
            $table->string('qris_image', 255)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pondok_profiles');
    }
};