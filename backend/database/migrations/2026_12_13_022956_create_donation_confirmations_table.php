<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('donation_confirmations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('donation_program_id')
                ->constrained('donation_programs')
                ->cascadeOnDelete();
            $table->string('donor_name', 150);
            $table->string('whatsapp_number', 25);
            $table->string('email', 150)->nullable();
            $table->decimal('amount', 15, 2);
            $table->text('message')->nullable();
            $table->string('transfer_proof', 255);
            $table->enum('status', ['pending', 'verified', 'rejected'])
                ->default('pending')
                ->index();
            $table->foreignId('verified_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->string('rejection_reason', 255)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('donation_confirmations');
    }
};