<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreEducationalProgramRequest;
use App\Http\Resources\EducationalProgramResource;
use App\Models\EducationalProgram;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class EducationalProgramController extends Controller
{
    public function index(): JsonResponse
    {
        $programs = EducationalProgram::orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar program pendidikan berhasil dimuat.',
            'data' => EducationalProgramResource::collection($programs),
        ]);
    }

    public function store(StoreEducationalProgramRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $validated['slug'] = $this->generateUniqueSlug($validated['name']);

        $program = EducationalProgram::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Program pendidikan berhasil ditambahkan.',
            'data' => new EducationalProgramResource($program),
        ], 201);
    }

    public function update(StoreEducationalProgramRequest $request, EducationalProgram $educationalProgram): JsonResponse
    {
        $validated = $request->validated();

        if ($validated['name'] !== $educationalProgram->name) {
            $validated['slug'] = $this->generateUniqueSlug($validated['name'], $educationalProgram->id);
        }

        $educationalProgram->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Program pendidikan berhasil diperbarui.',
            'data' => new EducationalProgramResource($educationalProgram->fresh()),
        ]);
    }

    public function destroy(EducationalProgram $educationalProgram): JsonResponse
    {
        $educationalProgram->delete();

        return response()->json([
            'success' => true,
            'message' => 'Program pendidikan berhasil dihapus.',
        ]);
    }

    private function generateUniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $baseSlug = Str::slug($name);
        $slug = $baseSlug;
        $counter = 2;

        while (
            EducationalProgram::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}