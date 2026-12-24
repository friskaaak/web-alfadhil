<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Donation; // Sesuaikan jika nama model transaksi donasi Anda berbeda
use App\Models\DonationProgram;
use App\Services\CloudinaryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

class DonationController extends Controller
{
    // === PROGRAM DONASI ===

    public function publicPrograms(): JsonResponse
    {
        $fillable = (new DonationProgram())->getFillable();
        $query = DonationProgram::query();

        if (in_array('is_active', $fillable, true)) {
            $query->where('is_active', true);
        }

        if (in_array('sort_order', $fillable, true)) {
            $query->orderBy('sort_order', 'asc');
        }

        return response()->json([
            'data' => $query->orderBy('id', 'desc')->get(),
        ]);
    }

    public function adminPrograms(Request $request): JsonResponse
    {
        $fillable = (new DonationProgram())->getFillable();
        $query = DonationProgram::query();

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where('title', 'like', "%{$search}%");
        }

        if (in_array('sort_order', $fillable, true)) {
            $query->orderBy('sort_order', 'asc');
        }

        return response()->json([
            'data' => $query->orderBy('id', 'desc')->get(),
        ]);
    }

    public function storeProgram(Request $request, CloudinaryService $cloudinary): JsonResponse
    {
        $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'cover_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ]);

        $model = new DonationProgram();
        $fillable = $model->getFillable();
        $data = $request->only($fillable);
        unset($data['cover_image']);

        if (in_array('is_active', $fillable, true)) {
            $data['is_active'] = $request->has('is_active') ? $request->boolean('is_active') : true;
        }

        if (in_array('slug', $fillable, true) && empty($data['slug'])) {
            $baseSlug = Str::slug($request->input('title'));
            $slug = $baseSlug;
            while (DonationProgram::where('slug', $slug)->exists()) {
                $slug = $baseSlug . '-' . Str::lower(Str::random(4));
            }
            $data['slug'] = $slug;
        }

        $uploadedUrl = null;

        try {
            if ($request->hasFile('cover_image')) {
                $uploadedUrl = $cloudinary->upload($request->file('cover_image'), 'donations/programs');
                $data['cover_image'] = $uploadedUrl;
            }

            $program = DonationProgram::create($data);
        } catch (RuntimeException $e) {
            $this->deleteFile($uploadedUrl, $cloudinary);

            return response()->json([
                'message' => $e->getMessage(),
            ], 500);
        }

        return response()->json([
            'message' => 'Program donasi berhasil ditambahkan.',
            'data' => $program,
        ], 201);
    }

    public function updateProgram(
        Request $request,
        DonationProgram $program,
        CloudinaryService $cloudinary
    ): JsonResponse {
        $rules = [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
        ];
        if ($request->hasFile('cover_image')) {
            $rules['cover_image'] = ['image', 'mimes:jpg,jpeg,png,webp', 'max:3072'];
        }
        $request->validate($rules);

        $fillable = $program->getFillable();
        $data = $request->only($fillable);
        unset($data['cover_image']);

        if (in_array('is_active', $fillable, true) && $request->has('is_active')) {
            $data['is_active'] = $request->boolean('is_active');
        }

        $oldImage = $program->cover_image;
        $uploadedUrl = null;

        try {
            if ($request->hasFile('cover_image')) {
                $uploadedUrl = $cloudinary->upload($request->file('cover_image'), 'donations/programs');
                $data['cover_image'] = $uploadedUrl;
            }

            $program->update($data);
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
            'message' => 'Program donasi berhasil diperbarui.',
            'data' => $program->fresh(),
        ]);
    }

    public function destroyProgram(
        DonationProgram $program,
        CloudinaryService $cloudinary
    ): JsonResponse {
        $oldImage = $program->cover_image;
        $program->delete();
        $this->deleteFile($oldImage, $cloudinary);

        return response()->json([
            'message' => 'Program donasi berhasil dihapus.',
        ]);
    }

    // === TRANSAKSI & BUKTI TRANSFER DONASI ===

    public function submitDonation(Request $request, CloudinaryService $cloudinary): JsonResponse
    {
        $request->validate([
            'donor_name' => ['required', 'string', 'max:150'],
            'amount' => ['required', 'numeric', 'min:1000'],
            // Ubah 'required' menjadi 'nullable' jika bukti transfer bersifat opsional
            'transfer_proof' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ]);

        $model = new Donation();
        $fillable = $model->getFillable();
        $data = $request->only($fillable);
        unset($data['transfer_proof']);

        if (in_array('status', $fillable, true)) {
            $data['status'] = 'pending';
        }

        if (in_array('donation_code', $fillable, true) && empty($data['donation_code'])) {
            $data['donation_code'] = 'DON-' . now()->format('Ymd') . '-' . Str::upper(Str::random(5));
        }

        $uploadedUrl = null;

        try {
            if ($request->hasFile('transfer_proof')) {
                $uploadedUrl = $cloudinary->upload($request->file('transfer_proof'), 'donations/proofs');
                $data['transfer_proof'] = $uploadedUrl;
            }

            $donation = Donation::create($data);
        } catch (RuntimeException $e) {
            $this->deleteFile($uploadedUrl, $cloudinary);

            return response()->json([
                'message' => $e->getMessage(),
            ], 500);
        }

        return response()->json([
            'message' => 'Konfirmasi donasi berhasil dikirim. Menunggu verifikasi bendahara.',
            'data' => $donation,
        ], 201);
    }

    public function adminDonations(Request $request): JsonResponse
    {
        $query = Donation::query();

        if (method_exists(Donation::class, 'program')) {
            $query->with('program');
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('donor_name', 'like', "%{$search}%");
                if (in_array('donation_code', (new Donation())->getFillable(), true)) {
                    $q->orWhere('donation_code', 'like', "%{$search}%");
                }
            });
        }

        return response()->json([
            'data' => $query->orderBy('id', 'desc')->get(),
        ]);
    }

    public function verifyDonation(Request $request, Donation $donation): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:pending,verified,rejected'],
            'admin_notes' => ['nullable', 'string'],
        ]);

        $fillable = $donation->getFillable();
        $oldStatus = $donation->status;
        $newStatus = $validated['status'];

        $updated = DB::transaction(function () use ($donation, $validated, $fillable, $oldStatus, $newStatus) {
            $updateData = ['status' => $newStatus];

            if (in_array('admin_notes', $fillable, true) && array_key_exists('admin_notes', $validated)) {
                $updateData['admin_notes'] = $validated['admin_notes'];
            }

            if (in_array('verified_at', $fillable, true)) {
                $updateData['verified_at'] = $newStatus === 'verified' ? now() : null;
            }

            $donation->update($updateData);

            // Hitung ulang collected_amount program secara aman saat status berubah ke/dari verified
            $programId = $donation->donation_program_id ?? $donation->program_id ?? null;
            if ($oldStatus !== $newStatus && $programId && isset($donation->amount)) {
                $program = DonationProgram::find($programId);
                if ($program && in_array('collected_amount', $program->getFillable(), true)) {
                    $current = (float) ($program->collected_amount ?? 0);
                    $amount = (float) $donation->amount;

                    if ($newStatus === 'verified') {
                        $program->update(['collected_amount' => $current + $amount]);
                    } elseif ($oldStatus === 'verified') {
                        $program->update(['collected_amount' => max(0, $current - $amount)]);
                    }
                }
            }

            return $donation->fresh();
        });

        return response()->json([
            'message' => 'Status donasi berhasil diperbarui.',
            'data' => $updated,
        ]);
    }

    public function destroyDonation(
        Donation $donation,
        CloudinaryService $cloudinary
    ): JsonResponse {
        $oldProof = $donation->transfer_proof;
        $programId = $donation->donation_program_id ?? $donation->program_id ?? null;

        DB::transaction(function () use ($donation, $programId) {
            if ($donation->status === 'verified' && $programId && isset($donation->amount)) {
                $program = DonationProgram::find($programId);
                if ($program && in_array('collected_amount', $program->getFillable(), true)) {
                    $program->update([
                        'collected_amount' => max(0, (float) ($program->collected_amount ?? 0) - (float) $donation->amount),
                    ]);
                }
            }
            $donation->delete();
        });

        $this->deleteFile($oldProof, $cloudinary);

        return response()->json([
            'message' => 'Data donasi berhasil dihapus.',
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