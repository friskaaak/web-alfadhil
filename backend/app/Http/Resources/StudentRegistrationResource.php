<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StudentRegistrationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'registration_code' => $this->registration_code,
            'educational_program_id' => $this->educational_program_id,
            'educational_program' => $this->whenLoaded('educationalProgram', function () {
                return [
                    'id' => $this->educationalProgram->id,
                    'name' => $this->educationalProgram->name,
                    'level' => $this->educationalProgram->level,
                ];
            }),
            'full_name' => $this->full_name,
            'birth_place' => $this->birth_place,
            'birth_date' => $this->birth_date?->format('Y-m-d'),
            'gender' => $this->gender,
            'address' => $this->address,
            'parent_name' => $this->parent_name,
            'whatsapp_number' => $this->whatsapp_number,
            'previous_school' => $this->previous_school,
            'notes' => $this->notes,
            'status' => $this->status,
            'admin_notes' => $this->admin_notes,
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}