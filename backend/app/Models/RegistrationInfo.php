<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RegistrationInfo extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'academic_year',
        'schedule_info',
        'requirements',
        'fee_info',
        'contact_person',
        'is_open',
    ];

    protected function casts(): array
    {
        return [
            'requirements' => 'array',
            'is_open' => 'boolean',
        ];
    }
}