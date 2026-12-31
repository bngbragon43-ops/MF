<?php

namespace Database\Factories;

use App\Models\Channel;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Channel>
 */
class ChannelFactory extends Factory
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
            'type' => fake()->randomElement(['especes', 'mtn_momo', 'orange_money', 'banque']),
            'label' => fake()->unique()->words(2, true),
            'initial_balance' => fake()->numberBetween(0, 100000) . '.' . fake()->numerify('##'),
            'is_active' => true,
        ];
    }
}
