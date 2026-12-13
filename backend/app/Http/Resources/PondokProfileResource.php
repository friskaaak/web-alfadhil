<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PondokProfileResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'tagline' => $this->tagline,
            'short_description' => $this->short_description,
            'full_description' => $this->full_description,
            'history' => $this->history,
            'vision' => $this->vision,
            'mission' => $this->mission ?? [],
            'educational_goals' => $this->educational_goals ?? [],
            'advantages' => $this->advantages ?? [],
            'facilities' => $this->facilities ?? [],
            'daily_activities' => $this->daily_activities ?? [],
            'leadership_staff' => $this->leadership_staff ?? [],
            'hero_image' => $this->hero_image,
            'profile_image' => $this->profile_image,
            'address' => $this->address,
            'whatsapp' => $this->whatsapp,
            'email' => $this->email,
            'instagram' => $this->instagram,
            'facebook' => $this->facebook,
            'google_maps_embed' => $this->google_maps_embed,
            'bank_name' => $this->bank_name,
            'bank_account_number' => $this->bank_account_number,
            'bank_account_holder' => $this->bank_account_holder,
            'qris_image' => $this->qris_image,
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}