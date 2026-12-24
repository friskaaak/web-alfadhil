<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class CloudinaryService
{
    public function upload(UploadedFile $file, string $subFolder = 'general'): string
    {
        $cloudName = config('services.cloudinary.cloud_name');
        $apiKey = config('services.cloudinary.api_key');
        $apiSecret = config('services.cloudinary.api_secret');
        $baseFolder = trim((string) config('services.cloudinary.folder', 'al-fadhil'), '/');

        // Fallback lokal agar Laragon tetap jalan jika key Cloudinary belum diisi
        if (!$cloudName || !$apiKey || !$apiSecret) {
            if (app()->isProduction()) {
                throw new RuntimeException('Konfigurasi Cloudinary belum lengkap di environment produksi.');
            }
            return $file->store($subFolder, 'public');
        }

        $folder = "{$baseFolder}/" . trim($subFolder, '/');
        $timestamp = time();
        $signature = sha1("folder={$folder}&timestamp={$timestamp}{$apiSecret}");

        $response = Http::timeout(30)
            ->attach(
                'file',
                file_get_contents($file->getRealPath()),
                $file->getClientOriginalName()
            )
            ->post("https://api.cloudinary.com/v1_1/{$cloudName}/image/upload", [
                'api_key' => $apiKey,
                'timestamp' => $timestamp,
                'folder' => $folder,
                'signature' => $signature,
            ]);

        if (!$response->successful()) {
            throw new RuntimeException(
                'Gagal mengunggah gambar ke Cloudinary: ' . $response->body()
            );
        }

        $url = $response->json('secure_url');
        if (!$url) {
            throw new RuntimeException('Cloudinary tidak mengembalikan secure_url.');
        }

        return $url;
    }

    public function delete(?string $storedPath): void
    {
        if (!$storedPath || !str_contains($storedPath, 'res.cloudinary.com')) {
            return;
        }

        $cloudName = config('services.cloudinary.cloud_name');
        $apiKey = config('services.cloudinary.api_key');
        $apiSecret = config('services.cloudinary.api_secret');

        if (!$cloudName || !$apiKey || !$apiSecret) {
            return;
        }

        if (!preg_match('#/upload/(?:v\d+/)?(.+)\.[a-zA-Z0-9]+$#', $storedPath, $matches)) {
            return;
        }

        $publicId = $matches[1];
        $timestamp = time();
        $signature = sha1("public_id={$publicId}&timestamp={$timestamp}{$apiSecret}");

        Http::timeout(20)->asForm()->post(
            "https://api.cloudinary.com/v1_1/{$cloudName}/image/destroy",
            [
                'public_id' => $publicId,
                'api_key' => $apiKey,
                'timestamp' => $timestamp,
                'signature' => $signature,
            ]
        );
    }
}