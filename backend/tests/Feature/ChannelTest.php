<?php

namespace Tests\Feature;

use App\Models\Channel;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ChannelTest extends TestCase
{
    use RefreshDatabase;

    public function test_without_token_returns_unauthorized(): void
    {
        $this->getJson('/api/channels')->assertUnauthorized();
    }

    public function test_valid_channel_can_be_created(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/channels', [
            'type' => 'especes',
            'label' => 'Portefeuille',
            'initial_balance' => '1000.50',
        ])->assertCreated()
            ->assertJsonPath('data.type', 'especes')
            ->assertJsonPath('data.label', 'Portefeuille')
            ->assertJsonPath('data.initial_balance', '1000.50')
            ->assertJsonPath('data.balance', '1000.50')
            ->assertJsonPath('data.is_active', true);
    }

    public function test_unknown_type_is_rejected(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/channels', [
            'type' => 'inconnu',
            'label' => 'Portefeuille',
            'initial_balance' => 0,
        ])->assertUnprocessable()->assertJsonValidationErrors('type');
    }

    public function test_duplicate_name_for_same_user_is_rejected(): void
    {
        $user = User::factory()->create();
        Channel::factory()->for($user)->create(['label' => 'Portefeuille']);
        Sanctum::actingAs($user);

        $this->postJson('/api/channels', [
            'type' => 'mtn_momo',
            'label' => 'Portefeuille',
            'initial_balance' => 0,
        ])->assertUnprocessable()->assertJsonValidationErrors('label');
    }

    public function test_same_name_for_another_user_is_allowed(): void
    {
        $firstUser = User::factory()->create();
        $secondUser = User::factory()->create();
        Channel::factory()->for($firstUser)->create(['label' => 'Portefeuille']);
        Sanctum::actingAs($secondUser);

        $this->postJson('/api/channels', [
            'type' => 'orange_money',
            'label' => 'Portefeuille',
            'initial_balance' => 0,
        ])->assertCreated();
    }

    public function test_negative_balance_is_rejected(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/channels', [
            'type' => 'banque',
            'label' => 'Compte',
            'initial_balance' => -1,
        ])->assertUnprocessable()->assertJsonValidationErrors('initial_balance');
    }

    public function test_channel_of_another_user_returns_not_found(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $channel = Channel::factory()->for($owner)->create();
        Sanctum::actingAs($other);

        $this->getJson("/api/channels/{$channel->id}")
            ->assertNotFound();
    }

    public function test_channel_can_be_deactivated(): void
    {
        $user = User::factory()->create();
        $channel = Channel::factory()->for($user)->create();
        Sanctum::actingAs($user);

        $this->patchJson("/api/channels/{$channel->id}/status", [
            'is_active' => false,
        ])->assertOk()->assertJsonPath('data.is_active', false);
    }

    public function test_list_global_balance_sums_active_and_inactive_channels(): void
    {
        $user = User::factory()->create();
        Channel::factory()->for($user)->create([
            'initial_balance' => '100.25',
            'is_active' => true,
        ]);
        Channel::factory()->for($user)->create([
            'initial_balance' => '50.75',
            'is_active' => false,
        ]);
        Channel::factory()->for($user)->create([
            'initial_balance' => '10.00',
            'is_active' => false,
        ]);
        Sanctum::actingAs($user);

        $this->getJson('/api/channels')
            ->assertOk()
            ->assertJsonPath('meta.global_balance', '161.00');
    }

    public function test_channel_can_be_updated_and_own_name_is_allowed(): void
    {
        $user = User::factory()->create();
        $channel = Channel::factory()->for($user)->create([
            'label' => 'Portefeuille',
            'initial_balance' => '50.00',
        ]);
        Sanctum::actingAs($user);

        $this->putJson("/api/channels/{$channel->id}", [
            'type' => 'mtn_momo',
            'label' => 'Portefeuille',
            'initial_balance' => '75.25',
        ])->assertOk()
            ->assertJsonPath('data.type', 'mtn_momo')
            ->assertJsonPath('data.initial_balance', '75.25');
    }
}
