<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Channel;
use App\Models\Role;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_returns_exact_finance_values(): void
    {
        Role::create(['nom' => 'utilisateur']);
        Role::create(['nom' => 'administrateur']);
        $user = User::factory()->create();
        $momo = Channel::factory()->for($user)->create(['label' => 'MoMo', 'initial_balance' => '100000']);
        $orange = Channel::factory()->for($user)->create(['label' => 'OM', 'initial_balance' => '0']);
        $income = Category::factory()->create(['user_id' => null, 'name' => 'Salaire', 'type' => 'revenu', 'is_default' => true]);
        $expense = Category::factory()->create(['user_id' => null, 'name' => 'Transport', 'type' => 'depense', 'is_default' => true]);
        $date = now()->startOfMonth()->addDays(2)->toDateTimeString();
        Transaction::factory()->create(['user_id' => $user->id, 'channel_id' => $momo->id, 'category_id' => $income->id, 'type' => 'revenu', 'amount' => '50000', 'fees' => '0', 'status' => 'confirmee', 'transaction_date' => $date]);
        Transaction::factory()->create(['user_id' => $user->id, 'channel_id' => $momo->id, 'category_id' => $expense->id, 'type' => 'depense', 'amount' => '10000', 'fees' => '100', 'status' => 'confirmee', 'transaction_date' => $date]);
        Transaction::factory()->create(['user_id' => $user->id, 'channel_id' => $momo->id, 'destination_channel_id' => $orange->id, 'category_id' => null, 'type' => 'transfert', 'amount' => '20000', 'fees' => '200', 'status' => 'confirmee', 'transaction_date' => $date]);
        Sanctum::actingAs($user);

        $response = $this->getJson('/api/dashboard?month='.now()->month.'&year='.now()->year)->assertOk();
        $response->assertJsonPath('balance.global', '139700.00')
            ->assertJsonPath('totals.income', '50000.00')
            ->assertJsonPath('totals.expenses', '10300.00')
            ->assertJsonPath('totals.fees', '300.00')
            ->assertJsonPath('by_channel.most_used', 'MoMo');
        $channels = collect($response->json('balance.channels'))->keyBy('label');
        $this->assertSame('119700.00', $channels['MoMo']['balance']);
        $this->assertSame('20000.00', $channels['OM']['balance']);
    }

    public function test_empty_account_returns_zero_values(): void
    {
        Role::create(['nom' => 'utilisateur']);
        Role::create(['nom' => 'administrateur']);
        $user = User::factory()->create();
        Sanctum::actingAs($user);
        $this->getJson('/api/dashboard')->assertOk()
            ->assertJsonPath('balance.global', '0.00')
            ->assertJsonPath('totals.income', '0.00')
            ->assertJsonPath('totals.expenses', '0.00')
            ->assertJsonPath('totals.fees', '0.00')
            ->assertJsonPath('by_channel.most_used', null);
    }

    public function test_without_token_returns_unauthorized(): void
    {
        $this->getJson('/api/dashboard')->assertUnauthorized();
    }

    public function test_invalid_month_returns_422(): void
    {
        Role::create(['nom' => 'utilisateur']);
        Role::create(['nom' => 'administrateur']);
        $user = User::factory()->create();
        Sanctum::actingAs($user);
        $this->getJson('/api/dashboard?month=13')->assertUnprocessable();
    }

    public function test_second_user_data_is_absent(): void
    {
        Role::create(['nom' => 'utilisateur']);
        Role::create(['nom' => 'administrateur']);
        $user = User::factory()->create();
        $other = User::factory()->create();
        Channel::factory()->for($other)->create(['label' => 'Secret']);
        Sanctum::actingAs($user);
        $response = $this->getJson('/api/dashboard')->assertOk();
        $this->assertNotContains('Secret', collect($response->json('balance.channels'))->pluck('label'));
    }
}
