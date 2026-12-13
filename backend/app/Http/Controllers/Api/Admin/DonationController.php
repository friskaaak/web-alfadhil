<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreDonationProgramRequest;
use App\Http\Resources\DonationConfirmationResource;
use App\Http\Resources\DonationProgramResource;
use App\Models\DonationConfirmation;
use App\Models\DonationProgram;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DonationController extends Controller
{
    public function programs(): JsonResponse
    {
        $programs = DonationProgram::withSum('verifiedConfirmations', 'amount')
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar program donasi berhasil dimuat.',
            'data' => DonationProgramResource::collection($programs),
        ]);
    }

    public function storeProgram(StoreDonationProgramRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $validated['slug'] = $this->generateUniqueSlug($validated['title']);

        if ($request->hasFile('cover_image')) {
            $validated['cover_image'] = $request->file('cover_image')->store('donations/programs', 'public');
        }

        $program = DonationProgram::create($validated);
        $program->loadSum('verifiedConfirmations', 'amount');

        return response()->json([
            'success' => true,
            'message' => 'Program donasi berhasil ditambahkan.',
            'data' => new DonationProgramResource($program),
        ], 201);
    }

    public function updateProgram(StoreDonationProgramRequest $request, DonationProgram $donationProgram): JsonResponse
    {
        $validated = $request->validated();

        if ($validated['title'] !== $donationProgram->title) {
            $validated['slug'] = $this->generateUniqueSlug($validated['title'], $donationProgram->id);
        }

        if ($request->hasFile('cover_image')) {
            if ($donationProgram->cover_image && Storage::disk('public')->exists($donationProgram->cover_image)) {
                Storage::disk('public')->delete($donationProgram->cover_image);
            }
            $validated['cover_image'] = $request->file('cover_image')->store('donations/programs', 'public');
        }

        $donationProgram->update($validated);
        $donationProgram->loadSum('verifiedConfirmations', 'amount');

        return response()->json([
            'success' => true,
            'message' => 'Program donasi berhasil diperbarui.',
            'data' => new DonationProgramResource($donationProgram),
        ]);
    }

    public function destroyProgram(DonationProgram $donationProgram): JsonResponse
    {
        if ($donationProgram->cover_image && Storage::disk('public')->exists($donationProgram->cover_image)) {
            Storage::disk('public')->delete($donationProgram->cover_image);
        }

        $donationProgram->delete();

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
            $query->where('donation_program_id', (int) $request->input('donation_program_id'));
        }

        if ($request->filled('search')) {
            $search = trim($request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('donor_name', 'like', "%{$search}%")
                    ->orWhere('whatsapp_number', 'like', "%{$search}%");
            });
        }

        $perPage = min(max((int) $request->input('per_page', 15), 1), 50);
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

    public function verifyConfirmation(Request $request, DonationConfirmation $donationConfirmation): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:verified,rejected,pending'],
            'rejection_reason' => ['nullable', 'required_if:status,rejected', 'string', 'max:255'],
        ], [
            'rejection_reason.required_if' => 'Alasan penolakan wajib diisi jika donasi ditolak.',
        ]);

        $status = $validated['status'];

        $donationConfirmation->update([
            'status' => $status,
            'verified_by' => in_array($status, ['verified', 'rejected'], true) ? $request->user()->id : null,
            'verified_at' => in_array($status, ['verified', 'rejected'], true) ? now() : null,
            'rejection_reason' => $status === 'rejected' ? $validated['rejection_reason'] : null,
        ]);

        $donationConfirmation->load(['program', 'verifier']);

        return response()->json([
            'success' => true,
            'message' => $status === 'verified'
                ? 'Konfirmasi donasi telah diverifikasi dan dihitung dalam total dana program.'
                : 'Status konfirmasi donasi berhasil diperbarui.',
            'data' => new DonationConfirmationResource($donationConfirmation),
        ]);
    }

    private function generateUniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $baseSlug = Str::slug($title);
        $slug = $baseSlug;
        $counter = 2;

        while (
            DonationProgram::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}