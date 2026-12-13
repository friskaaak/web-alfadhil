<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DonationProgramResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $verifiedSum = $this->verified_confirmations_sum_amount ?? 0;

        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'category' => $this->category,
            'description' => $this->description,
            'target_amount' => $this->target_amount !== null ? (float) $this->target_amount : null,
            'verified_amount' => (float) $verifiedSum,
            'cover_image' => $this->cover_image,
            'is_active' => $this->is_active,
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}