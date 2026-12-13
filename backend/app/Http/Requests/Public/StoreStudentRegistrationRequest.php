<?php

namespace App\Http\Requests\Public;

use Illuminate\Foundation\Http\FormRequest;

class StoreStudentRegistrationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'educational_program_id' => ['nullable', 'integer', 'exists:educational_programs,id'],
            'full_name' => ['required', 'string', 'max:150'],
            'birth_place' => ['required', 'string', 'max:100'],
            'birth_date' => ['required', 'date', 'before:today'],
            'gender' => ['required', 'in:L,P'],
            'address' => ['required', 'string', 'max:1000'],
            'parent_name' => ['required', 'string', 'max:150'],
            'whatsapp_number' => ['required', 'string', 'min:9', 'max:25', 'regex:/^[0-9+\-\s]+$/'],
            'previous_school' => ['required', 'string', 'max:150'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'full_name.required' => 'Nama lengkap calon santri wajib diisi.',
            'birth_place.required' => 'Tempat lahir wajib diisi.',
            'birth_date.required' => 'Tanggal lahir wajib diisi.',
            'birth_date.before' => 'Tanggal lahir tidak valid.',
            'gender.in' => 'Jenis kelamin harus Laki-laki (L) atau Perempuan (P).',
            'address.required' => 'Alamat lengkap wajib diisi.',
            'parent_name.required' => 'Nama orang tua/wali wajib diisi.',
            'whatsapp_number.required' => 'Nomor WhatsApp aktif wajib diisi.',
            'whatsapp_number.regex' => 'Format nomor WhatsApp hanya boleh berisi angka.',
            'previous_school.required' => 'Asal sekolah wajib diisi.',
            'educational_program_id.exists' => 'Program pendidikan yang dipilih tidak ditemukan.',
        ];
    }
}