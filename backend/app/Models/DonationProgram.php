<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DonationProgram extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'slug',
        'category',
        'description',
        'target_amount',
        'cover_image',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'target_amount' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    public function confirmations(): HasMany
    {
        return $this->hasMany(DonationConfirmation::class);
    }

    public function verifiedConfirmations(): HasMany
    {
        return $this->hasMany(DonationConfirmation::class)->where('status', 'verified');
    }
}