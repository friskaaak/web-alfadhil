<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\GalleryCategoryResource;
use App\Http\Resources\GalleryPhotoResource;
use App\Models\GalleryCategory;
use App\Models\GalleryPhoto;
use App\Services\CloudinaryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

class GalleryController extends Controller
{
    public function categories(): JsonResponse
    {
        $categories = GalleryCategory::withCount('photos')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar kategori galeri berhasil dimuat.',
            'data' => GalleryCategoryResource::collection($categories),
        ]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100', 'unique:gallery_categories,name'],
        ], [
            'name.required' => 'Nama kategori galeri wajib diisi.',
            'name.unique' => 'Nama kategori galeri sudah ada.',
        ]);

        $baseSlug = Str::slug($validated['name']);
        $slug = $baseSlug !== '' ? $baseSlug : Str::lower(Str::random(6));
        while (GalleryCategory::where('slug', $slug)->exists()) {
            $slug = ($baseSlug !== '' ? $baseSlug : 'kategori') . '-' . Str::lower(Str::random(4));
        }

        $category = GalleryCategory::create([
            'name' => trim($validated['name']),
            'slug' => $slug,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Kategori galeri berhasil ditambahkan.',
            'data' => new GalleryCategoryResource($category->loadCount('photos')),
        ], 201);
    }

    public function destroyCategory(GalleryCategory $galleryCategory): JsonResponse
    {
        if ($galleryCategory->photos()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Kategori tidak dapat dihapus karena masih memiliki foto galeri.',
            ], 422);
        }

        $galleryCategory->delete();

        return response()->json([
            'success' => true,
            'message' => 'Kategori galeri berhasil dihapus.',
        ]);
    }

    public function index(Request $request): JsonResponse
    {
        $query = GalleryPhoto::with('category')
            ->orderByDesc('event_date')
            ->orderByDesc('id');

        if ($request->filled('gallery_category_id')) {
            $query->where('gallery_category_id', $request->input('gallery_category_id'));
        } elseif ($request->filled('category_id')) {
            $query->where('gallery_category_id', $request->input('category_id'));
        } elseif ($request->filled('category')) {
            $category = $request->input('category');
            if (is_numeric($category)) {
                $query->where('gallery_category_id', (int) $category);
            } else {
                $query->whereHas('category', function ($q) use ($category) {
                    $q->where('slug', $category);
                });
            }
        }

        if ($request->filled('search')) {
            $search = trim((string) $request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $perPage = min(max((int) $request->input('per_page', 50), 1), 100);
        $paginated = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Daftar foto galeri berhasil dimuat.',
            'data' => GalleryPhotoResource::collection($paginated->items()),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
        ]);
    }

    public function store(Request $request, CloudinaryService $cloudinary): JsonResponse
    {
        $validated = $request->validate([
            'gallery_category_id' => ['required', 'exists:gallery_categories,id'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'event_date' => ['nullable', 'date'],
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ], [
            'gallery_category_id.required' => 'Kategori galeri wajib dipilih.',
            'gallery_category_id.exists' => 'Kategori galeri tidak ditemukan.',
            'title.required' => 'Judul foto galeri wajib diisi.',
            'image.required' => 'File gambar wajib dipilih.',
            'image.max' => 'Ukuran gambar maksimal 3 MB.',
        ]);

        $uploadedUrl = null;

        try {
            $uploadedUrl = $cloudinary->upload($request->file('image'), 'gallery');

            $photo = GalleryPhoto::create([
                'gallery_category_id' => $validated['gallery_category_id'],
                'title' => $validated['title'],
                'description' => $validated['description'] ?? null,
                'event_date' => $validated['event_date'] ?? null,
                'image_path' => $uploadedUrl,
            ]);
        } catch (Throwable $e) {
            $this->deleteFile($uploadedUrl, $cloudinary);

            return response()->json([
                'success' => false,
                'message' => config('app.debug')
                    ? class_basename($e) . ': ' . $e->getMessage()
                    : 'Gagal mengunggah foto galeri.',
            ], 500);
        }

        return response()->json([
            'success' => true,
            'message' => 'Foto galeri berhasil ditambahkan.',
            'data' => new GalleryPhotoResource($photo->load('category')),
        ], 201);
    }

    public function update(
        Request $request,
        GalleryPhoto $galleryPhoto,
        CloudinaryService $cloudinary
    ): JsonResponse {
        $rules = [
            'gallery_category_id' => ['sometimes', 'required', 'exists:gallery_categories,id'],
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'event_date' => ['nullable', 'date'],
        ];
        if ($request->hasFile('image')) {
            $rules['image'] = ['image', 'mimes:jpg,jpeg,png,webp', 'max:3072'];
        }
        $validated = $request->validate($rules);

        $data = array_intersect_key(
            $validated,
            array_flip(['gallery_category_id', 'title', 'description', 'event_date'])
        );

        $oldImage = $galleryPhoto->image_path;
        $uploadedUrl = null;

        try {
            if ($request->hasFile('image')) {
                $uploadedUrl = $cloudinary->upload($request->file('image'), 'gallery');
                $data['image_path'] = $uploadedUrl;
            }

            $galleryPhoto->update($data);
        } catch (Throwable $e) {
            $this->deleteFile($uploadedUrl, $cloudinary);

            return response()->json([
                'success' => false,
                'message' => config('app.debug')
                    ? class_basename($e) . ': ' . $e->getMessage()
                    : 'Gagal memperbarui foto galeri.',
            ], 500);
        }

        if ($uploadedUrl && $oldImage) {
            $this->deleteFile($oldImage, $cloudinary);
        }

        return response()->json([
            'success' => true,
            'message' => 'Foto galeri berhasil diperbarui.',
            'data' => new GalleryPhotoResource($galleryPhoto->fresh()->load('category')),
        ]);
    }

    public function destroy(
        GalleryPhoto $galleryPhoto,
        CloudinaryService $cloudinary
    ): JsonResponse {
        $oldImage = $galleryPhoto->image_path;
        $galleryPhoto->delete();
        $this->deleteFile($oldImage, $cloudinary);

        return response()->json([
            'success' => true,
            'message' => 'Foto galeri berhasil dihapus.',
        ]);
    }

    private function deleteFile(?string $path, CloudinaryService $cloudinary): void
    {
        if (!$path) {
            return;
        }

        try {
            if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
                $cloudinary->delete($path);
                return;
            }

            if (Storage::disk('public')->exists($path)) {
                Storage::disk('public')->delete($path);
            }
        } catch (Throwable) {
            // Jangan gagalkan respons utama jika pembersihan file lama terkendala
        }
    }
}