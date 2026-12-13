<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateRegistrationInfoRequest;
use App\Http\Resources\RegistrationInfoResource;
use App\Models\RegistrationInfo;
use Illuminate\Http\JsonResponse;

class RegistrationInfoController extends Controller
{
    public function show(): JsonResponse
    {
        $info = RegistrationInfo::firstOrCreate(
            ['id' => 1],
            [
                'title' => 'Penerimaan Santri Baru Pondok Pesantren AL-FADHIL',
                'academic_year' => '2026 / 2027',
                'is_open' => true,
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Informasi pendaftaran berhasil dimuat.',
            'data' => new RegistrationInfoResource($info),
        ]);
    }

    public function update(UpdateRegistrationInfoRequest $request): JsonResponse
    {
        $info = RegistrationInfo::firstOrCreate(
            ['id' => 1],
            [
                'title' => 'Penerimaan Santri Baru Pondok Pesantren AL-FADHIL',
                'academic_year' => '2026 / 2027',
                'is_open' => true,
            ]
        );

        $info->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Informasi pendaftaran santri baru berhasil diperbarui.',
            'data' => new RegistrationInfoResource($info->fresh()),
        ]);
    }
}