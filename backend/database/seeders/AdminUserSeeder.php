<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@alfadhil.ponpes.id'],
            [
                'name' => 'Administrator AL-FADHIL',
                'password' => Hash::make('AdminAlFadhil#2026'),
            ]
        );
    }
}