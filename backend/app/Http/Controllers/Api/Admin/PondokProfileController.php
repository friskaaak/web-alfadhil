<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdatePondokProfileRequest;
use App\Http\Resources\PondokProfileResource;
use App\Models\PondokProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PondokProfileController extends Controller
{
    public function show(): JsonResponse
    {
        $profile = PondokProfile::firstOrCreate(
            ['id' => 1],
            ['name' => 'Pondok Pesantren AL-FADHIL']
        );

        return response()->json([
            'success' => true,
            'message' => 'Data profil pondok berhasil dimuat.',
            'data' => new PondokProfileResource($profile),
        ]);
    }

    public function update(UpdatePondokProfileRequest $request): JsonResponse
    {
        $profile = PondokProfile::firstOrCreate(
            ['id' => 1],
            ['name' => 'Pondok Pesantren AL-FADHIL']
        );

        $profile->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Profil Pondok Pesantren AL-FADHIL berhasil diperbarui.',
            'data' => new PondokProfileResource($profile->fresh()),
        ]);
    }

    public function uploadImages(Request $request): JsonResponse
    {
        $request->validate([
            'hero_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
            'profile_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
            'qris_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_qris' => ['nullable', 'boolean'],
        ], [
            'hero_image.max' => 'Ukuran foto utama hero maksimal 3 MB.',
            'profile_image.max' => 'Ukuran foto profil pondok maksimal 3 MB.',
            'qris_image.max' => 'Ukuran gambar QRIS maksimal 2 MB.',
        ]);

        $profile = PondokProfile::firstOrCreate(
            ['id' => 1],
            ['name' => 'Pondok Pesantren AL-FADHIL']
        );

        foreach (['hero_image', 'profile_image', 'qris_image'] as $field) {
            if ($request->hasFile($field)) {
                if ($profile->$field && Storage::disk('public')->exists($profile->$field)) {
                    Storage::disk('public')->delete($profile->$field);
                }
                $profile->$field = $request->file($field)->store('pondok', 'public');
            }
        }

        if ($request->boolean('remove_qris') && $profile->qris_image) {
            if (Storage::disk('public')->exists($profile->qris_image)) {
                Storage::disk('public')->delete($profile->qris_image);
            }
            $profile->qris_image = null;
        }

        $profile->save();

        return response()->json([
            'success' => true,
            'message' => 'Media gambar profil pondok berhasil diperbarui.',
            'data' => new PondokProfileResource($profile->fresh()),
        ]);
    }
}