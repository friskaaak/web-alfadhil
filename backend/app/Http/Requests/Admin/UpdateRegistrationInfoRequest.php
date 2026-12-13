<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateRegistrationInfoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:200'],
            'academic_year' => ['required', 'string', 'max:50'],
            'schedule_info' => ['nullable', 'string'],
            'requirements' => ['nullable', 'array'],
            'requirements.*' => ['string', 'max:500'],
            'fee_info' => ['nullable', 'string'],
            'contact_person' => ['nullable', 'string', 'max:150'],
            'is_open' => ['required', 'boolean'],
        ];
    }
}