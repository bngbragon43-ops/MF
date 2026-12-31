<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Role;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        foreach (['utilisateur', 'administrateur'] as $nom) {
            Role::firstOrCreate(['nom' => $nom]);
        }

        $this->call(CategorySeeder::class);
    }
}
