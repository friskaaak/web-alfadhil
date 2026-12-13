<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_registrations', function (Blueprint $table) {
            $table->id();
            $table->string('registration_code', 30)->unique();
            $table->foreignId('educational_program_id')
                ->nullable()
                ->constrained('educational_programs')
                ->nullOnDelete();
            $table->string('full_name', 150);
            $table->string('birth_place', 100);
            $table->date('birth_date');
            $table->enum('gender', ['L', 'P']);
            $table->text('address');
            $table->string('parent_name', 150);
            $table->string('whatsapp_number', 25);
            $table->string('previous_school', 150);
            $table->text('notes')->nullable();
            $table->enum('status', ['pending', 'reviewed', 'accepted', 'rejected'])
                ->default('pending')
                ->index();
            $table->text('admin_notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_registrations');
    }
};