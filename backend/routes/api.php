<?php

use App\Http\Controllers\Api\Admin\AuthController;
use App\Http\Controllers\Api\Admin\ContactMessageController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\DonationController;
use App\Http\Controllers\Api\Admin\EducationalProgramController;
use App\Http\Controllers\Api\Admin\GalleryController;
use App\Http\Controllers\Api\Admin\PondokProfileController;
use App\Http\Controllers\Api\Admin\RegistrationInfoController;
use App\Http\Controllers\Api\Admin\StudentRegistrationController;
use App\Http\Controllers\Api\Public\PublicContentController;
use App\Http\Controllers\Api\Public\PublicSubmissionController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| ENDPOINT PUBLIK WEBSITE PONDOK PESANTREN AL-FADHIL
|--------------------------------------------------------------------------
*/
Route::middleware('throttle:api')->group(function () {
    Route::get('/pondok-profile', [PublicContentController::class, 'pondokProfile']);
    Route::get('/educational-programs', [PublicContentController::class, 'educationalPrograms']);
    Route::get('/registration-info', [PublicContentController::class, 'registrationInfo']);
    Route::get('/donation-programs', [PublicContentController::class, 'donationPrograms']);
    Route::get('/gallery-categories', [PublicContentController::class, 'galleryCategories']);
    Route::get('/gallery', [PublicContentController::class, 'gallery']);
});

Route::middleware('throttle:submissions')->group(function () {
    Route::post('/student-registrations', [PublicSubmissionController::class, 'storeStudentRegistration']);
    Route::post('/donation-confirmations', [PublicSubmissionController::class, 'storeDonationConfirmation']);
    Route::post('/contact-messages', [PublicSubmissionController::class, 'storeContactMessage']);
    Route::post('/admin/login', [AuthController::class, 'login']);
});

/*
|--------------------------------------------------------------------------
| ENDPOINT ADMINISTRATOR TERPROTEKSI (LARAVEL SANCTUM)
|--------------------------------------------------------------------------
*/
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    // Autentikasi & Akun
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/account', [AuthController::class, 'updateAccount']);

    // Dashboard Overview
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // Profil Pondok
    Route::get('/pondok-profile', [PondokProfileController::class, 'show']);
    Route::put('/pondok-profile', [PondokProfileController::class, 'update']);
    Route::post('/pondok-profile/images', [PondokProfileController::class, 'uploadImages']);

    // Program Pendidikan
    Route::get('/educational-programs', [EducationalProgramController::class, 'index']);
    Route::post('/educational-programs', [EducationalProgramController::class, 'store']);
    Route::put('/educational-programs/{educationalProgram}', [EducationalProgramController::class, 'update']);
    Route::delete('/educational-programs/{educationalProgram}', [EducationalProgramController::class, 'destroy']);

    // Informasi Pendaftaran
    Route::get('/registration-info', [RegistrationInfoController::class, 'show']);
    Route::put('/registration-info', [RegistrationInfoController::class, 'update']);

    // Manajemen Pendaftaran Calon Santri
    Route::get('/student-registrations', [StudentRegistrationController::class, 'index']);
    Route::get('/student-registrations/{studentRegistration}', [StudentRegistrationController::class, 'show']);
    Route::patch('/student-registrations/{studentRegistration}', [StudentRegistrationController::class, 'updateStatus']);
    Route::delete('/student-registrations/{studentRegistration}', [StudentRegistrationController::class, 'destroy']);

    // Manajemen Program & Konfirmasi Donasi
    Route::get('/donation-programs', [DonationController::class, 'programs']);
    Route::post('/donation-programs', [DonationController::class, 'storeProgram']);
    Route::put('/donation-programs/{donationProgram}', [DonationController::class, 'updateProgram']);
    Route::delete('/donation-programs/{donationProgram}', [DonationController::class, 'destroyProgram']);
    Route::get('/donation-confirmations', [DonationController::class, 'confirmations']);
    Route::post('/donation-confirmations/{donationConfirmation}/verify', [DonationController::class, 'verifyConfirmation']);

    // Manajemen Galeri Acara
    Route::get('/gallery-categories', [GalleryController::class, 'categories']);
    Route::post('/gallery-categories', [GalleryController::class, 'storeCategory']);
    Route::delete('/gallery-categories/{galleryCategory}', [GalleryController::class, 'destroyCategory']);
    Route::get('/gallery', [GalleryController::class, 'index']);
    Route::post('/gallery', [GalleryController::class, 'store']);
    Route::put('/gallery/{galleryPhoto}', [GalleryController::class, 'update']);
    Route::delete('/gallery/{galleryPhoto}', [GalleryController::class, 'destroy']);

    // Manajemen Pesan Masuk
    Route::get('/contact-messages', [ContactMessageController::class, 'index']);
    Route::get('/contact-messages/{contactMessage}', [ContactMessageController::class, 'show']);
    Route::patch('/contact-messages/{contactMessage}', [ContactMessageController::class, 'updateReadStatus']);
    Route::delete('/contact-messages/{contactMessage}', [ContactMessageController::class, 'destroy']);
});