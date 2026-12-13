<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PondokProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'tagline',
        'short_description',
        'full_description',
        'history',
        'vision',
        'mission',
        'educational_goals',
        'advantages',
        'facilities',
        'daily_activities',
        'leadership_staff',
        'hero_image',
        'profile_image',
        'address',
        'whatsapp',
        'email',
        'instagram',
        'facebook',
        'google_maps_embed',
        'bank_name',
        'bank_account_number',
        'bank_account_holder',
        'qris_image',
    ];

    protected function casts(): array
    {
        return [
            'mission' => 'array',
            'educational_goals' => 'array',
            'advantages' => 'array',
            'facilities' => 'array',
            'daily_activities' => 'array',
            'leadership_staff' => 'array',
        ];
    }
}