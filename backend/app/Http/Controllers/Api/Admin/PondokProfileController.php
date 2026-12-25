<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\PondokProfile;
use App\Services\CloudinaryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Throwable;

class PondokProfileController extends Controller
{
    private const IMAGE_FIELDS = ['hero_image', 'profile_image', 'qris_image'];

    public function show(): JsonResponse
    {
        $profile = PondokProfile::first();

        return response()->json([
            'success' => true,
            'data' => $profile,
        ]);
    }

    public function uploadImages(Request $request, CloudinaryService $cloudinary): JsonResponse
    {
        return $this->update($request, $cloudinary);
    }

    public function update(Request $request, CloudinaryService $cloudinary): JsonResponse
    {
        $imageRules = [];
        foreach (self::IMAGE_FIELDS as $field) {
            if ($request->hasFile($field)) {
                $imageRules[$field] = ['image', 'mimes:jpg,jpeg,png,webp', 'max:3072'];
            }
        }
        if (!empty($imageRules)) {
            $request->validate($imageRules);
        }

        $profile = PondokProfile::first() ?? new PondokProfile();
        $fillable = $profile->getFillable();
        $casts = $profile->getCasts();

        $data = $request->only($fillable);

        foreach (self::IMAGE_FIELDS as $field) {
            unset($data[$field]);
        }

        // Decode otomatis jika field bertipe array/json dikirim sebagai string lewat FormData
        foreach ($data as $key => $value) {
            if (
                is_string($value) &&
                isset($casts[$key]) &&
                in_array($casts[$key], ['array', 'json', 'object'], true)
            ) {
                $decoded = json_decode($value, true);
                if (json_last_error() === JSON_ERROR_NONE) {
                    $data[$key] = $decoded;
                }
            }
        }

        $newUrls = [];
        $oldFilesToDelete = [];

        try {
            foreach (self::IMAGE_FIELDS as $field) {
                if ($request->hasFile($field)) {
                    $newUrls[$field] = $cloudinary->upload($request->file($field), 'profile');
                    if (!empty($profile->$field)) {
                        $oldFilesToDelete[] = $profile->$field;
                    }
                }
            }

            $profile->fill($data);
            foreach ($newUrls as $field => $url) {
                $profile->$field = $url;
            }
            $profile->save();
        } catch (Throwable $e) {
            foreach ($newUrls as $url) {
                try {
                    $this->deleteFile($url, $cloudinary);
                } catch (Throwable) {
                    // Jangan tutupi error utama jika rollback gagal
                }
            }

            return response()->json([
                'success' => false,
                'message' => class_basename($e) . ': ' . $e->getMessage(),
            ], 500);
        }

        foreach ($oldFilesToDelete as $oldPath) {
            try {
                $this->deleteFile($oldPath, $cloudinary);
            } catch (Throwable) {
                // Abaikan gagal hapus foto lama agar simpan foto baru tetap sukses
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Profil pondok berhasil diperbarui.',
            'data' => $profile->fresh(),
        ]);
    }

    private function deleteFile(?string $path, CloudinaryService $cloudinary): void
    {
        if (!$path) {
            return;
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            $cloudinary->delete($path);
            return;
        }

        if (Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }
}