<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class StoreGalleryPhotoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $isCreate = $this->isMethod('post');

        return [
            'gallery_category_id' => ['required', 'integer', 'exists:gallery_categories,id'],
            'title' => ['required', 'string', 'max:180'],
            'description' => ['nullable', 'string', 'max:2000'],
            'event_date' => ['nullable', 'date'],
            'image' => [
                $isCreate ? 'required' : 'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:3072',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'gallery_category_id.required' => 'Kategori galeri wajib dipilih.',
            'title.required' => 'Judul foto kegiatan wajib diisi.',
            'image.required' => 'File foto kegiatan wajib diunggah.',
            'image.max' => 'Ukuran foto galeri maksimal 3 MB.',
        ];
    }
}