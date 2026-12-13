<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\StoreContactMessageRequest;
use App\Http\Requests\Public\StoreDonationConfirmationRequest;
use App\Http\Requests\Public\StoreStudentRegistrationRequest;
use App\Http\Resources\ContactMessageResource;
use App\Http\Resources\DonationConfirmationResource;
use App\Http\Resources\StudentRegistrationResource;
use App\Models\ContactMessage;
use App\Models\DonationConfirmation;
use App\Models\DonationProgram;
use App\Models\RegistrationInfo;
use App\Models\StudentRegistration;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PublicSubmissionController extends Controller
{
    public function storeStudentRegistration(StoreStudentRegistrationRequest $request): JsonResponse
    {
        $regInfo = RegistrationInfo::first();
        if ($regInfo && !$regInfo->is_open) {
            return response()->json([
                'success' => false,
                'message' => 'Penerimaan santri baru saat ini sedang ditutup oleh pihak pondok.',
            ], 422);
        }

        $validated = $request->validated();

        $registration = DB::transaction(function () use ($validated) {
            $year = now()->format('Y');
            do {
                $randomPart = strtoupper(Str::random(5));
                $code = "PSB-{$year}-{$randomPart}";
            } while (StudentRegistration::where('registration_code', $code)->exists());

            return StudentRegistration::create([
                ...$validated,
                'registration_code' => $code,
                'status' => 'pending',
            ]);
        });

        $registration->load('educationalProgram');

        return response()->json([
            'success' => true,
            'message' => 'Formulir pendaftaran santri berhasil dikirim dan tercatat di sistem.',
            'data' => new StudentRegistrationResource($registration),
        ], 201);
    }

    public function storeDonationConfirmation(StoreDonationConfirmationRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $program = DonationProgram::findOrFail($validated['donation_program_id']);
        if (!$program->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'Program donasi yang dipilih saat ini sudah tidak aktif.',
            ], 422);
        }

        $proofPath = $request->file('transfer_proof')->store('donations', 'public');

        $confirmation = DonationConfirmation::create([
            'donation_program_id' => $validated['donation_program_id'],
            'donor_name' => $validated['donor_name'],
            'whatsapp_number' => $validated['whatsapp_number'],
            'email' => $validated['email'] ?? null,
            'amount' => $validated['amount'],
            'message' => $validated['message'] ?? null,
            'transfer_proof' => $proofPath,
            'status' => 'pending',
        ]);

        $confirmation->load('program');

        return response()->json([
            'success' => true,
            'message' => 'Konfirmasi donasi berhasil dikirim. Status saat ini menunggu verifikasi administrator.',
            'data' => new DonationConfirmationResource($confirmation),
        ], 201);
    }

    public function storeContactMessage(StoreContactMessageRequest $request): JsonResponse
    {
        $message = ContactMessage::create([
            ...$request->validated(),
            'is_read' => false,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Pesan Anda berhasil dikirim kepada pengurus Pondok Pesantren AL-FADHIL.',
            'data' => new ContactMessageResource($message),
        ], 201);
    }
}