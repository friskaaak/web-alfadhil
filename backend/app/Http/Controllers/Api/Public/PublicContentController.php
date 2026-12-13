<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\DonationProgramResource;
use App\Http\Resources\EducationalProgramResource;
use App\Http\Resources\GalleryCategoryResource;
use App\Http\Resources\GalleryPhotoResource;
use App\Http\Resources\PondokProfileResource;
use App\Http\Resources\RegistrationInfoResource;
use App\Models\DonationProgram;
use App\Models\EducationalProgram;
use App\Models\GalleryCategory;
use App\Models\GalleryPhoto;
use App\Models\PondokProfile;
use App\Models\RegistrationInfo;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicContentController extends Controller
{
    public function pondokProfile(): JsonResponse
    {
        $profile = PondokProfile::first();

        return response()->json([
            'success' => true,
            'message' => 'Profil Pondok Pesantren AL-FADHIL berhasil dimuat.',
            'data' => $profile ? new PondokProfileResource($profile) : null,
        ]);
    }

    public function educationalPrograms(): JsonResponse
    {
        $programs = EducationalProgram::where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar program pendidikan berhasil dimuat.',
            'data' => EducationalProgramResource::collection($programs),
        ]);
    }

    public function registrationInfo(): JsonResponse
    {
        $info = RegistrationInfo::first();

        return response()->json([
            'success' => true,
            'message' => 'Informasi pendaftaran santri baru berhasil dimuat.',
            'data' => $info ? new RegistrationInfoResource($info) : null,
        ]);
    }

    public function donationPrograms(): JsonResponse
    {
        $programs = DonationProgram::where('is_active', true)
            ->withSum('verifiedConfirmations', 'amount')
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar program donasi berhasil dimuat.',
            'data' => DonationProgramResource::collection($programs),
        ]);
    }

    public function galleryCategories(): JsonResponse
    {
        $categories = GalleryCategory::withCount('photos')
            ->orderBy('id')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Kategori galeri acara berhasil dimuat.',
            'data' => GalleryCategoryResource::collection($categories),
        ]);
    }

    public function gallery(Request $request): JsonResponse
    {
        $query = GalleryPhoto::with('category')
            ->orderByDesc('event_date')
            ->orderByDesc('id');

        if ($request->filled('category_id')) {
            $query->where('gallery_category_id', (int) $request->input('category_id'));
        }

        if ($request->filled('limit')) {
            $limit = min(max((int) $request->input('limit'), 1), 24);
            $photos = $query->limit($limit)->get();

            return response()->json([
                'success' => true,
                'message' => 'Dokumentasi galeri terbaru berhasil dimuat.',
                'data' => GalleryPhotoResource::collection($photos),
            ]);
        }

        $perPage = min(max((int) $request->input('per_page', 12), 1), 36);
        $paginated = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Galeri acara berhasil dimuat.',
            'data' => GalleryPhotoResource::collection($paginated->items()),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
        ]);
    }
}