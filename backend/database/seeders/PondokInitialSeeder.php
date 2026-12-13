<?php

namespace Database\Seeders;

use App\Models\GalleryCategory;
use App\Models\PondokProfile;
use App\Models\RegistrationInfo;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class PondokInitialSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Data Singleton Profil Pondok (Placeholder Terstruktur)
        PondokProfile::updateOrCreate(
            ['id' => 1],
            [
                'name' => 'Pondok Pesantren AL-FADHIL',
                'tagline' => 'Menanamkan Ilmu, Membentuk Akhlak, Membangun Generasi Masa Depan.',
                'short_description' => 'Pondok Pesantren AL-FADHIL hadir sebagai tempat menimba ilmu, memperdalam nilai-nilai Islam, dan membentuk generasi yang berilmu, berakhlak mulia, serta bermanfaat bagi masyarakat.',
                'full_description' => "Pondok Pesantren AL-FADHIL merupakan lembaga pendidikan Islam yang berfokus pada pembinaan keilmuan agama, pembelajaran Al-Qur'an, dan pembentukan akhlakul karimah santri.\n\n[Placeholder: Silakan perbarui narasi profil lengkap, sejarah pendirian, serta struktur pengasuh melalui menu Manajemen Profil Pondok di Dashboard Administrator.]",
                'history' => "Berawal dari semangat pengabdian dalam mendidik generasi muda agar berpegang teguh pada nilai-nilai Islam dan berakhlak mulia.\n[Placeholder: Tambahkan catatan tahun dan tonggak sejarah resmi Pondok Pesantren AL-FADHIL melalui Dashboard Administrator.]",
                'vision' => 'Terwujudnya generasi muslim yang berilmu, berakhlak mulia, mandiri, dan bermanfaat bagi agama, bangsa, serta masyarakat.',
                'mission' => [
                    'Menyelenggarakan pendidikan agama Islam dan pembelajaran Al-Qur’an secara terstruktur.',
                    'Membentuk karakter dan akhlakul karimah santri dalam kehidupan sehari-hari.',
                    'Membina kedisiplinan, kemandirian, dan kepedulian sosial santri.',
                    '[Placeholder: Sesuaikan butir misi resmi pondok melalui Dashboard Administrator.]',
                ],
                'educational_goals' => [
                    'Melahirkan santri yang memiliki pemahaman dasar keislaman yang lurus dan diamalkan.',
                    'Membiasakan santri membaca, memahami, dan menjaga adab terhadap Al-Qur’an.',
                    'Menumbuhkan sikap hormat kepada orang tua, guru, dan sesama.',
                ],
                'advantages' => [
                    [
                        'title' => 'Pendidikan Agama Islam',
                        'description' => 'Kajian ilmu syar’i terstruktur sebagai fondasi pemahaman keislaman santri.',
                    ],
                    [
                        'title' => "Pembelajaran Al-Qur'an",
                        'description' => 'Pembinaan tahsin, tilawah, dan tahfidz Al-Qur’an secara bertahap dan terukur.',
                    ],
                    [
                        'title' => 'Pembentukan Akhlak',
                        'description' => 'Penanaman adab kepada guru, orang tua, sesama santri, dan masyarakat.',
                    ],
                    [
                        'title' => 'Kedisiplinan Santri',
                        'description' => 'Pembiasaan tata tertib ibadah, belajar, dan manajemen waktu harian.',
                    ],
                    [
                        'title' => 'Lingkungan Religius',
                        'description' => 'Suasana asrama kondusif yang mendukung pembiasaan amal saleh sehari-hari.',
                    ],
                    [
                        'title' => 'Pengembangan Potensi',
                        'description' => 'Pembinaan keterampilan komunikasi, dakwah, dan kepemimpinan santri.',
                    ],
                ],
                'facilities' => [
                    [
                        'name' => 'Masjid / Mushalla Pondok',
                        'description' => 'Pusat ibadah berjamaah, kajian kitab, dan pembinaan keagamaan santri.',
                    ],
                    [
                        'name' => 'Asrama Santri',
                        'description' => 'Lingkungan tempat tinggal santri yang tertib, bersih, dan terawasi.',
                    ],
                    [
                        'name' => 'Ruang Belajar & Halaqah',
                        'description' => 'Sarana kegiatan belajar mengajar dan setoran hafalan Al-Qur’an.',
                    ],
                ],
                'daily_activities' => [
                    ['time' => '04.00 - 05.30', 'activity' => 'Qiyamul Lail, Shalat Subuh Berjamaah & Halaqah Al-Qur’an'],
                    ['time' => '07.00 - 12.00', 'activity' => 'Kegiatan Belajar Mengajar & Kajian Materi Keislaman'],
                    ['time' => '15.30 - 17.00', 'activity' => 'Shalat Ashar Berjamaah & Pembinaan Tahsin / Muhadatsah'],
                    ['time' => '18.00 - 21.00', 'activity' => 'Shalat Maghrib & Isya Berjamaah, Kajian Kitab & Belajar Mandiri'],
                ],
                'leadership_staff' => [],
                'address' => '[Placeholder Alamat Resmi Pondok Pesantren AL-FADHIL — Perbarui di Dashboard Admin]',
                'whatsapp' => null,
                'email' => null,
                'instagram' => null,
                'facebook' => null,
                'google_maps_embed' => null,
                'bank_name' => '[Rekening Resmi Belum Diatur]',
                'bank_account_number' => '[Silakan Isi di Dashboard Admin]',
                'bank_account_holder' => 'Pondok Pesantren AL-FADHIL',
                'qris_image' => null,
            ]
        );

        // 2. Data Singleton Informasi Pendaftaran Santri Baru (Placeholder)
        RegistrationInfo::updateOrCreate(
            ['id' => 1],
            [
                'title' => 'Penerimaan Santri Baru Pondok Pesantren AL-FADHIL',
                'academic_year' => '2026 / 2027',
                'schedule_info' => "[Placeholder Jadwal Pendaftaran]\nGelombang 1 & 2: Silakan perbarui tanggal resmi pembukaan pendaftaran, tes/wawancara, dan pengumuman melalui Dashboard Administrator.",
                'requirements' => [
                    'Mengisi formulir pendaftaran calon santri (online atau langsung di sekretariat pondok).',
                    'Fotokopi Kartu Keluarga (KK) dan Akta Kelahiran calon santri.',
                    'Fotokopi ijazah terakhir / surat keterangan aktif sekolah asal.',
                    'Pas foto terbaru ukuran 3x4 (latar belakang rapi).',
                    '[Placeholder: Sesuaikan persyaratan berkas resmi di Dashboard Administrator.]',
                ],
                'fee_info' => '[Placeholder Informasi Biaya: Rincian biaya administrasi dan pendidikan resmi akan ditampilkan setelah diperbarui oleh administrator pondok.]',
                'contact_person' => '[Placeholder Kontak Panitia PSB — Perbarui di Dashboard Admin]',
                'is_open' => true,
            ]
        );

        // 3. Kategori Galeri Acara Standar (Sesuai Spesifikasi Bagian 8)
        $categories = [
            'Kegiatan Harian',
            'Pengajian',
            'Acara Keagamaan',
            'Haflah dan Wisuda',
            'Perlombaan',
            'Kegiatan Sosial',
            'Dokumentasi Santri',
        ];

        foreach ($categories as $categoryName) {
            GalleryCategory::updateOrCreate(
                ['slug' => Str::slug($categoryName)],
                ['name' => $categoryName]
            );
        }
    }
}