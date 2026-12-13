<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePondokProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:150'],
            'tagline' => ['nullable', 'string', 'max:255'],
            'short_description' => ['nullable', 'string', 'max:2000'],
            'full_description' => ['nullable', 'string'],
            'history' => ['nullable', 'string'],
            'vision' => ['nullable', 'string', 'max:2000'],
            'mission' => ['nullable', 'array'],
            'mission.*' => ['string', 'max:500'],
            'educational_goals' => ['nullable', 'array'],
            'educational_goals.*' => ['string', 'max:500'],
            'advantages' => ['nullable', 'array'],
            'advantages.*.title' => ['required_with:advantages', 'string', 'max:150'],
            'advantages.*.description' => ['nullable', 'string', 'max:500'],
            'facilities' => ['nullable', 'array'],
            'facilities.*.name' => ['required_with:facilities', 'string', 'max:150'],
            'facilities.*.description' => ['nullable', 'string', 'max:500'],
            'daily_activities' => ['nullable', 'array'],
            'daily_activities.*.time' => ['required_with:daily_activities', 'string', 'max:80'],
            'daily_activities.*.activity' => ['required_with:daily_activities', 'string', 'max:300'],
            'leadership_staff' => ['nullable', 'array'],
            'leadership_staff.*.name' => ['required_with:leadership_staff', 'string', 'max:150'],
            'leadership_staff.*.role' => ['required_with:leadership_staff', 'string', 'max:150'],
            'leadership_staff.*.bio' => ['nullable', 'string', 'max:500'],
            'address' => ['nullable', 'string', 'max:1000'],
            'whatsapp' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:150'],
            'instagram' => ['nullable', 'string', 'max:255'],
            'facebook' => ['nullable', 'string', 'max:255'],
            'google_maps_embed' => ['nullable', 'string', 'max:2000'],
            'bank_name' => ['nullable', 'string', 'max:100'],
            'bank_account_number' => ['nullable', 'string', 'max:50'],
            'bank_account_holder' => ['nullable', 'string', 'max:150'],
        ];
    }
}