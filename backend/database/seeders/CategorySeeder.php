<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $defaults = [
            'depense' => ['Alimentation', 'Transport', 'Logement', 'Électricité', 'Internet', 'Études', 'Santé', 'Loisirs', 'Frais de transaction'],
            'revenu' => ['Salaire', 'Prime', 'Vente', 'Transfert reçu'],
        ];

        foreach ($defaults as $type => $names) {
            foreach ($names as $name) {
                Category::firstOrCreate([
                    'user_id' => null,
                    'name' => $name,
                    'type' => $type,
                ])
                    ->forceFill(['is_default' => true])
                    ->save();
            }
        }
    }
}
