<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\GalleryPhoto;
use App\Services\CloudinaryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class GalleryController extends Controller
{
    public function publicIndex(Request $request): JsonResponse
    {
        $fillable = (new GalleryPhoto())->getFillable();
        $query = GalleryPhoto::query();

        if (in_array('is_active', $fillable, true)) {
            $query->where('is_active', true);
        }

        if ($request->filled('category') && in_array('category', $fillable, true)) {
            $query->where('category', $request->input('category'));
        }

        if (in_array('sort_order', $fillable, true)) {
            $query->orderBy('sort_order', 'asc');
        }

        return response()->json([
            'data' => $query->orderBy('id', 'desc')->get(),
        ]);
    }

    public function adminIndex(Request $request): JsonResponse
    {
        $fillable = (new GalleryPhoto())->getFillable();
        $query = GalleryPhoto::query();

        if ($request->filled('search') && in_array('title', $fillable, true)) {
            $search = $request->input('search');
            $query->where('title', 'like', "%{$search}%");
        }

        if ($request->filled('category') && in_array('category', $fillable, true)) {
            $query->where('category', $request->input('category'));
        }

        if (in_array('sort_order', $fillable, true)) {
            $query->orderBy('sort_order', 'asc');
        }

        return response()->json([
            'data' => $query->orderBy('id', 'desc')->get(),
        ]);
    }

    public function store(Request $request, CloudinaryService $cloudinary): JsonResponse
    {
        $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ]);

        $fillable = (new GalleryPhoto())->getFillable();
        $data = $request->only($fillable);
        unset($data['image_path']);

        if (in_array('is_active', $fillable, true)) {
            $data['is_active'] = $request->has('is_active') ? $request->boolean('is_active') : true;
        }

        $uploadedUrl = null;

        try {
            $uploadedUrl = $cloudinary->upload($request->file('image'), 'gallery');
            $data['image_path'] = $uploadedUrl;

            $photo = GalleryPhoto::create($data);
        } catch (RuntimeException $e) {
            $this->deleteFile($uploadedUrl, $cloudinary);

            return response()->json([
                'message' => $e->getMessage(),
            ], 500);
        }

        return response()->json([
            'message' => 'Foto galeri berhasil ditambahkan.',
            'data' => $photo,
        ], 201);
    }

    public function update(
        Request $request,
        GalleryPhoto $photo,
        CloudinaryService $cloudinary
    ): JsonResponse {
        $rules = [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
        ];
        if ($request->hasFile('image')) {
            $rules['image'] = ['image', 'mimes:jpg,jpeg,png,webp', 'max:3072'];
        }
        $request->validate($rules);

        $fillable = $photo->getFillable();
        $data = $request->only($fillable);
        unset($data['image_path']);

        if (in_array('is_active', $fillable, true) && $request->has('is_active')) {
            $data['is_active'] = $request->boolean('is_active');
        }

        $oldImage = $photo->image_path;
        $uploadedUrl = null;

        try {
            if ($request->hasFile('image')) {
                $uploadedUrl = $cloudinary->upload($request->file('image'), 'gallery');
                $data['image_path'] = $uploadedUrl;
            }

            $photo->update($data);
        } catch (RuntimeException $e) {
            $this->deleteFile($uploadedUrl, $cloudinary);

            return response()->json([
                'message' => $e->getMessage(),
            ], 500);
        }

        if ($uploadedUrl && $oldImage) {
            $this->deleteFile($oldImage, $cloudinary);
        }

        return response()->json([
            'message' => 'Foto galeri berhasil diperbarui.',
            'data' => $photo->fresh(),
        ]);
    }

    public function destroy(
        GalleryPhoto $photo,
        CloudinaryService $cloudinary
    ): JsonResponse {
        $oldImage = $photo->image_path;
        $photo->delete();
        $this->deleteFile($oldImage, $cloudinary);

        return response()->json([
            'message' => 'Foto galeri berhasil dihapus.',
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