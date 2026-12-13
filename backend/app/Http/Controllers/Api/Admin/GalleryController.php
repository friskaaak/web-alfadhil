<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreGalleryPhotoRequest;
use App\Http\Resources\GalleryCategoryResource;
use App\Http\Resources\GalleryPhotoResource;
use App\Models\GalleryCategory;
use App\Models\GalleryPhoto;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class GalleryController extends Controller
{
    public function categories(): JsonResponse
    {
        $categories = GalleryCategory::withCount('photos')->orderBy('id')->get();

        return response()->json([
            'success' => true,
            'message' => 'Kategori galeri berhasil dimuat.',
            'data' => GalleryCategoryResource::collection($categories),
        ]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100', 'unique:gallery_categories,name'],
        ], [
            'name.required' => 'Nama kategori galeri wajib diisi.',
            'name.unique' => 'Kategori galeri dengan nama tersebut sudah ada.',
        ]);

        $category = GalleryCategory::create([
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']),
        ]);

        $category->loadCount('photos');

        return response()->json([
            'success' => true,
            'message' => 'Kategori galeri berhasil ditambahkan.',
            'data' => new GalleryCategoryResource($category),
        ], 201);
    }

    public function destroyCategory(GalleryCategory $galleryCategory): JsonResponse
    {
        if ($galleryCategory->photos()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Kategori tidak dapat dihapus karena masih memiliki foto dokumentasi.',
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

        if ($request->filled('category_id')) {
            $query->where('gallery_category_id', (int) $request->input('category_id'));
        }

        $perPage = min(max((int) $request->input('per_page', 16), 1), 50);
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

    public function store(StoreGalleryPhotoRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $imagePath = $request->file('image')->store('gallery', 'public');

        $photo = GalleryPhoto::create([
            'gallery_category_id' => $validated['gallery_category_id'],
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'event_date' => $validated['event_date'] ?? null,
            'image_path' => $imagePath,
        ]);

        $photo->load('category');

        return response()->json([
            'success' => true,
            'message' => 'Foto dokumentasi acara berhasil diunggah ke galeri.',
            'data' => new GalleryPhotoResource($photo),
        ], 201);
    }

    public function update(StoreGalleryPhotoRequest $request, GalleryPhoto $galleryPhoto): JsonResponse
    {
        $validated = $request->validated();

        $updateData = [
            'gallery_category_id' => $validated['gallery_category_id'],
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'event_date' => $validated['event_date'] ?? null,
        ];

        if ($request->hasFile('image')) {
            if ($galleryPhoto->image_path && Storage::disk('public')->exists($galleryPhoto->image_path)) {
                Storage::disk('public')->delete($galleryPhoto->image_path);
            }
            $updateData['image_path'] = $request->file('image')->store('gallery', 'public');
        }

        $galleryPhoto->update($updateData);
        $galleryPhoto->load('category');

        return response()->json([
            'success' => true,
            'message' => 'Informasi foto galeri berhasil diperbarui.',
            'data' => new GalleryPhotoResource($galleryPhoto),
        ]);
    }

    public function destroy(GalleryPhoto $galleryPhoto): JsonResponse
    {
        if ($galleryPhoto->image_path && Storage::disk('public')->exists($galleryPhoto->image_path)) {
            Storage::disk('public')->delete($galleryPhoto->image_path);
        }

        $galleryPhoto->delete();

        return response()->json([
            'success' => true,
            'message' => 'Foto galeri berhasil dihapus.',
        ]);
    }
}