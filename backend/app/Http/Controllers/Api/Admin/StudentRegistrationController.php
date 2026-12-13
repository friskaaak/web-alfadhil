<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\StudentRegistrationResource;
use App\Models\StudentRegistration;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentRegistrationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = StudentRegistration::with('educationalProgram')->latest();

        if ($request->filled('search')) {
            $search = trim($request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                    ->orWhere('registration_code', 'like', "%{$search}%")
                    ->orWhere('parent_name', 'like', "%{$search}%")
                    ->orWhere('previous_school', 'like', "%{$search}%")
                    ->orWhere('whatsapp_number', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('educational_program_id')) {
            $query->where('educational_program_id', (int) $request->input('educational_program_id'));
        }

        $perPage = min(max((int) $request->input('per_page', 15), 1), 50);
        $paginated = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Data pendaftaran calon santri berhasil dimuat.',
            'data' => StudentRegistrationResource::collection($paginated->items()),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
        ]);
    }

    public function show(StudentRegistration $studentRegistration): JsonResponse
    {
        $studentRegistration->load('educationalProgram');

        return response()->json([
            'success' => true,
            'message' => 'Detail pendaftaran calon santri berhasil dimuat.',
            'data' => new StudentRegistrationResource($studentRegistration),
        ]);
    }

    public function updateStatus(Request $request, StudentRegistration $studentRegistration): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:pending,reviewed,accepted,rejected'],
            'admin_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $studentRegistration->update([
            'status' => $validated['status'],
            'admin_notes' => $validated['admin_notes'] ?? $studentRegistration->admin_notes,
        ]);

        $studentRegistration->load('educationalProgram');

        return response()->json([
            'success' => true,
            'message' => 'Status pendaftaran calon santri berhasil diperbarui.',
            'data' => new StudentRegistrationResource($studentRegistration),
        ]);
    }

    public function destroy(StudentRegistration $studentRegistration): JsonResponse
    {
        $studentRegistration->delete();

        return response()->json([
            'success' => true,
            'message' => 'Data pendaftaran calon santri berhasil dihapus.',
        ]);
    }
}