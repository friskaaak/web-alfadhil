<?php

namespace App\Http\Requests\Public;

use Illuminate\Foundation\Http\FormRequest;

class StoreDonationConfirmationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'donation_program_id' => ['required', 'integer', 'exists:donation_programs,id'],
            'donor_name' => ['required', 'string', 'max:150'],
            'whatsapp_number' => ['required', 'string', 'min:9', 'max:25', 'regex:/^[0-9+\-\s]+$/'],
            'email' => ['nullable', 'email', 'max:150'],
            'amount' => ['required', 'numeric', 'min:1000', 'max:1000000000'],
            'message' => ['nullable', 'string', 'max:1000'],
            'transfer_proof' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return [
            'donation_program_id.required' => 'Silakan pilih program donasi tujuan.',
            'donation_program_id.exists' => 'Program donasi tidak valid.',
            'donor_name.required' => 'Nama donatur wajib diisi.',
            'whatsapp_number.required' => 'Nomor WhatsApp donatur wajib diisi.',
            'amount.required' => 'Nominal donasi wajib diisi.',
            'amount.min' => 'Nominal donasi minimal Rp1.000.',
            'transfer_proof.required' => 'Bukti transfer wajib diunggah.',
            'transfer_proof.image' => 'File bukti transfer harus berupa gambar.',
            'transfer_proof.mimes' => 'Format gambar bukti transfer harus JPG, JPEG, PNG, atau WEBP.',
            'transfer_proof.max' => 'Ukuran file bukti transfer maksimal 2 MB.',
        ];
    }
}