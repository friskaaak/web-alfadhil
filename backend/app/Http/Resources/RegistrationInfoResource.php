<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RegistrationInfoResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'academic_year' => $this->academic_year,
            'schedule_info' => $this->schedule_info,
            'requirements' => $this->requirements ?? [],
            'fee_info' => $this->fee_info,
            'contact_person' => $this->contact_person,
            'is_open' => $this->is_open,
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}