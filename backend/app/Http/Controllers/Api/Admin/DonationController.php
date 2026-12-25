<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\DonationConfirmationResource;
use App\Http\Resources\DonationProgramResource;
use App\Models\DonationConfirmation;
use App\Models\DonationProgram;
use App\Services\CloudinaryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

class DonationController extends Controller
{
    public function programs(Request $request): JsonResponse
    {
        $query = DonationProgram::withSum('verifiedConfirmations', 'amount')
            ->orderByDesc('id');

        if ($request->filled('search')) {
            $search = trim((string) $request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('category', 'like', "%{$search}%");
            });
        }

        if ($request->filled('is_active')) {
            $query->where('is_active', filter_var($request->input('is_active'), FILTER_VALIDATE_BOOLEAN));
        }

        $programs = $query->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar program donasi berhasil dimuat.',
            'data' => DonationProgramResource::collection($programs),
        ]);
    }

    public function storeProgram(Request $request, CloudinaryService $cloudinary): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'target_amount' => ['nullable', 'numeric', 'min:0'],
            'cover_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ], [
            'title.required' => 'Judul program donasi wajib diisi.',
            'category.required' => 'Kategori program donasi wajib diisi.',
            'cover_image.max' => 'Ukuran gambar sampul maksimal 3 MB.',
        ]);

        $baseSlug = Str::slug($validated['title']);
        $slug = $baseSlug !== '' ? $baseSlug : Str::lower(Str::random(6));
        while (DonationProgram::where('slug', $slug)->exists()) {
            $slug = ($baseSlug !== '' ? $baseSlug : 'program') . '-' . Str::lower(Str::random(4));
        }

        $data = [
            'title' => $validated['title'],
            'slug' => $slug,
            'category' => $validated['category'],
            'description' => $validated['description'] ?? null,
            'target_amount' => $validated['target_amount'] ?? null,
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : true,
        ];

        $uploadedUrl = null;

        try {
            if ($request->hasFile('cover_image')) {
                $uploadedUrl = $cloudinary->upload($request->file('cover_image'), 'donations/programs');
                $data['cover_image'] = $uploadedUrl;
            }

            $program = DonationProgram::create($data);
        } catch (Throwable $e) {
            $this->deleteFile($uploadedUrl, $cloudinary);

            return response()->json([
                'success' => false,
                'message' => config('app.debug')
                    ? class_basename($e) . ': ' . $e->getMessage()
                    : 'Gagal menambahkan program donasi.',
            ], 500);
        }

        $program->loadSum('verifiedConfirmations', 'amount');

        return response()->json([
            'success' => true,
            'message' => 'Program donasi berhasil ditambahkan.',
            'data' => new DonationProgramResource($program),
        ], 201);
    }

    public function updateProgram(
        Request $request,
        DonationProgram $donationProgram,
        CloudinaryService $cloudinary
    ): JsonResponse {
        $rules = [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'category' => ['sometimes', 'required', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'target_amount' => ['nullable', 'numeric', 'min:0'],
        ];
        if ($request->hasFile('cover_image')) {
            $rules['cover_image'] = ['image', 'mimes:jpg,jpeg,png,webp', 'max:3072'];
        }
        $validated = $request->validate($rules);

        $data = array_intersect_key(
            $validated,
            array_flip(['title', 'category', 'description', 'target_amount'])
        );

        if ($request->has('is_active')) {
            $data['is_active'] = $request->boolean('is_active');
        }

        $oldImage = $donationProgram->cover_image;
        $uploadedUrl = null;

        try {
            if ($request->hasFile('cover_image')) {
                $uploadedUrl = $cloudinary->upload($request->file('cover_image'), 'donations/programs');
                $data['cover_image'] = $uploadedUrl;
            }

            $donationProgram->update($data);
        } catch (Throwable $e) {
            $this->deleteFile($uploadedUrl, $cloudinary);

            return response()->json([
                'success' => false,
                'message' => config('app.debug')
                    ? class_basename($e) . ': ' . $e->getMessage()
                    : 'Gagal memperbarui program donasi.',
            ], 500);
        }

        if ($uploadedUrl && $oldImage) {
            $this->deleteFile($oldImage, $cloudinary);
        }

        $fresh = $donationProgram->fresh()->loadSum('verifiedConfirmations', 'amount');

        return response()->json([
            'success' => true,
            'message' => 'Program donasi berhasil diperbarui.',
            'data' => new DonationProgramResource($fresh),
        ]);
    }

    public function destroyProgram(
        DonationProgram $donationProgram,
        CloudinaryService $cloudinary
    ): JsonResponse {
        if ($donationProgram->confirmations()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Program donasi tidak dapat dihapus karena sudah memiliki data konfirmasi donasi. Nonaktifkan program sebagai gantinya.',
            ], 422);
        }

        $oldImage = $donationProgram->cover_image;
        $donationProgram->delete();
        $this->deleteFile($oldImage, $cloudinary);

        return response()->json([
            'success' => true,
            'message' => 'Program donasi berhasil dihapus.',
        ]);
    }

    public function confirmations(Request $request): JsonResponse
    {
        $query = DonationConfirmation::with(['program', 'verifier'])->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('donation_program_id')) {
            $query->where('donation_program_id', $request->input('donation_program_id'));
        }

        if ($request->filled('search')) {
            $search = trim((string) $request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('donor_name', 'like', "%{$search}%")
                    ->orWhere('whatsapp_number', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $perPage = min(max((int) $request->input('per_page', 50), 1), 100);
        $paginated = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Daftar konfirmasi donasi berhasil dimuat.',
            'data' => DonationConfirmationResource::collection($paginated->items()),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
        ]);
    }

    public function verifyConfirmation(
        Request $request,
        DonationConfirmation $donationConfirmation
    ): JsonResponse {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:pending,verified,rejected'],
            'rejection_reason' => ['nullable', 'string', 'max:1000'],
        ], [
            'status.required' => 'Status verifikasi wajib dipilih.',
            'status.in' => 'Status verifikasi tidak valid.',
        ]);

        $newStatus = $validated['status'];

        $donationConfirmation->update([
            'status' => $newStatus,
            'verified_by' => in_array($newStatus, ['verified', 'rejected'], true)
                ? $request->user()?->id
                : null,
            'verified_at' => in_array($newStatus, ['verified', 'rejected'], true)
                ? now()
                : null,
            'rejection_reason' => $newStatus === 'rejected'
                ? ($validated['rejection_reason'] ?? null)
                : null,
        ]);

        $fresh = $donationConfirmation->fresh()->load(['program', 'verifier']);

        return response()->json([
            'success' => true,
            'message' => 'Status konfirmasi donasi berhasil diperbarui.',
            'data' => new DonationConfirmationResource($fresh),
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