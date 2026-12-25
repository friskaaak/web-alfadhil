<?php

namespace App\Http\Requests\Public;

use Illuminate\Foundation\Http\FormRequest;

class StoreContactMessageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('whatsapp_number') && $this->input('whatsapp_number') !== null) {
            $cleaned = preg_replace('/[\s\-()]+/', '', (string) $this->input('whatsapp_number'));
            $this->merge(['whatsapp_number' => $cleaned]);
        }
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:150'],
            'whatsapp_number' => ['required', 'string', 'max:25', 'regex:/^(\+62|62|0)8[0-9]{7,13}$/'],
            'email' => ['nullable', 'email', 'max:150'],
            'subject' => ['required', 'string', 'max:200'],
            'message' => ['required', 'string', 'min:5', 'max:3000'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama pengirim wajib diisi.',
            'whatsapp_number.required' => 'Nomor WhatsApp wajib diisi.',
            'whatsapp_number.regex' => 'Format nomor WhatsApp tidak valid (contoh: 081234567890).',
            'whatsapp_number.max' => 'Nomor WhatsApp maksimal 25 karakter.',
            'email.email' => 'Format alamat email tidak valid.',
            'subject.required' => 'Subjek pesan wajib diisi.',
            'message.required' => 'Isi pesan wajib ditulis.',
            'message.min' => 'Isi pesan minimal 5 karakter.',
        ];
    }
}