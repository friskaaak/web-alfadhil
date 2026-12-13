<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DonationConfirmationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'donation_program_id' => $this->donation_program_id,
            'program' => $this->whenLoaded('program', function () {
                return [
                    'id' => $this->program->id,
                    'title' => $this->program->title,
                    'category' => $this->program->category,
                ];
            }),
            'donor_name' => $this->donor_name,
            'whatsapp_number' => $this->whatsapp_number,
            'email' => $this->email,
            'amount' => (float) $this->amount,
            'message' => $this->message,
            'transfer_proof' => $this->transfer_proof,
            'status' => $this->status,
            'verifier' => $this->whenLoaded('verifier', function () {
                return [
                    'id' => $this->verifier->id,
                    'name' => $this->verifier->name,
                ];
            }),
            'verified_at' => $this->verified_at?->toISOString(),
            'rejection_reason' => $this->rejection_reason,
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}