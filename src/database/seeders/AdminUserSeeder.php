<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    /** Cuenta de la Dra. La contraseña viene de ADMIN_PASSWORD en .env: nunca en el código (el repo es público). */
    public function run(): void
    {
        $password = env('ADMIN_PASSWORD');
        if (! $password) {
            $this->command?->warn('ADMIN_PASSWORD está vacío en .env: no se crea ni se cambia la cuenta de la Dra.');

            return;
        }

        User::updateOrCreate(
            ['email' => env('ADMIN_EMAIL', 'draisabelpierola@admin.com')],
            [
                'name' => 'Dra. Isabel Piérola',
                'password' => Hash::make($password),
                'role' => 'admin',
            ]
        );
    }
}
