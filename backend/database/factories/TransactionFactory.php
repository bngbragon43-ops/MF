<?php

namespace Database\Factories;

use App\Models\Transaction;
use App\Models\User;
use App\Models\Channel;
use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Transaction>
 */
class TransactionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'channel_id' => Channel::factory(),
            'destination_channel_id' => null,
            'category_id' => Category::factory(),
            'reference' => 'TRX-' . fake()->unique()->uuid(),
            'type' => 'revenu',
            'amount' => '100.00',
            'fees' => '0.00',
            'description' => null,
            'status' => 'confirmee',
            'verification_status' => 'en_attente',
            'external_reference' => null,
            'transaction_date' => now(),
        ];
    }
}
