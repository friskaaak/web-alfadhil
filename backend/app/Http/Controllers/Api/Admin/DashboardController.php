<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\DonationConfirmationResource;
use App\Http\Resources\StudentRegistrationResource;
use App\Models\ContactMessage;
use App\Models\DonationConfirmation;
use App\Models\DonationProgram;
use App\Models\GalleryPhoto;
use App\Models\StudentRegistration;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $stats = [
            'total_registrations' => StudentRegistration::count(),
            'pending_registrations' => StudentRegistration::where('status', 'pending')->count(),
            'total_donation_programs' => DonationProgram::count(),
            'total_donation_confirmations' => DonationConfirmation::count(),
            'pending_donations' => DonationConfirmation::where('status', 'pending')->count(),
            'verified_donation_amount' => (float) DonationConfirmation::where('status', 'verified')->sum('amount'),
            'total_gallery_photos' => GalleryPhoto::count(),
            'total_messages' => ContactMessage::count(),
            'unread_messages' => ContactMessage::where('is_read', false)->count(),
        ];

        $recentRegistrations = StudentRegistration::with('educationalProgram')
            ->latest()
            ->limit(5)
            ->get();

        $pendingDonations = DonationConfirmation::with('program')
            ->where('status', 'pending')
            ->latest()
            ->limit(5)
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Statistik dashboard berhasil dimuat.',
            'data' => [
                'stats' => $stats,
                'recent_registrations' => StudentRegistrationResource::collection($recentRegistrations),
                'pending_donations' => DonationConfirmationResource::collection($pendingDonations),
            ],
        ]);
    }
}