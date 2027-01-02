<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Channel;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TransactionTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Channel $momo;
    private Channel $orange;
    private Category $income;
    private Category $expense;

    protected function setUp(): void
    {
        parent::setUp();
        Role::create(['nom' => 'utilisateur']);
        Role::create(['nom' => 'administrateur']);
        $this->user = User::factory()->create();
        $this->momo = Channel::factory()->for($this->user)->create([
            'type' => 'mtn_momo',
            'label' => 'MoMo',
            'initial_balance' => '100000.00',
        ]);
        $this->orange = Channel::factory()->for($this->user)->create([
            'type' => 'orange_money',
            'label' => 'OM',
            'initial_balance' => '0.00',
        ]);
        $this->income = Category::factory()->create([
            'user_id' => null,
            'name' => 'Salaire',
            'type' => 'revenu',
            'is_default' => true,
        ]);
        $this->expense = Category::factory()->create([
            'user_id' => null,
            'name' => 'Transport',
            'type' => 'depense',
            'is_default' => true,
        ]);
        Sanctum::actingAs($this->user);
    }

    public function test_without_token_returns_unauthorized(): void
    {
        $this->app->make('auth')->forgetGuards();
        $this->getJson('/api/transactions')->assertUnauthorized();
    }

    public function test_confirmed_operations_update_balances_in_order(): void
    {
        $this->postJson('/api/transactions', [
            'type' => 'revenu',
            'amount' => '50000',
            'fees' => '0',
            'channel_id' => $this->momo->id,
            'category_id' => $this->income->id,
            'transaction_date' => now()->subMinute()->toISOString(),
        ])->assertCreated();

        $this->postJson('/api/transactions', [
            'type' => 'depense',
            'amount' => '10000',
            'fees' => '100',
            'channel_id' => $this->momo->id,
            'category_id' => $this->expense->id,
            'transaction_date' => now()->subMinute()->toISOString(),
        ])->assertCreated();

        $this->postJson('/api/transactions', [
            'type' => 'transfert',
            'amount' => '20000',
            'fees' => '200',
            'channel_id' => $this->momo->id,
            'destination_channel_id' => $this->orange->id,
            'transaction_date' => now()->subMinute()->toISOString(),
        ])->assertCreated();

        $response = $this->getJson('/api/channels')->assertOk();
        $channels = collect($response->json('data'))->keyBy('id');
        $this->assertSame('119700.00', $channels[$this->momo->id]['balance']);
        $this->assertSame('20000.00', $channels[$this->orange->id]['balance']);
        $this->assertSame('139700.00', $response->json('meta.global_balance'));
    }

    public function test_zero_amount_and_wrong_category_type_are_rejected(): void
    {
        $this->postJson('/api/transactions', [
            'type' => 'revenu',
            'amount' => '0',
            'fees' => '0',
            'channel_id' => $this->momo->id,
            'category_id' => $this->income->id,
            'transaction_date' => now()->toISOString(),
        ])->assertUnprocessable()->assertJsonValidationErrors('amount');

        $this->postJson('/api/transactions', [
            'type' => 'revenu',
            'amount' => '100',
            'fees' => '0',
            'channel_id' => $this->momo->id,
            'category_id' => $this->expense->id,
            'transaction_date' => now()->toISOString(),
        ])->assertUnprocessable()->assertJsonValidationErrors('category_id');
    }

    public function test_transfer_to_same_channel_is_rejected(): void
    {
        $this->postJson('/api/transactions', [
            'type' => 'transfert',
            'amount' => '100',
            'fees' => '0',
            'channel_id' => $this->momo->id,
            'destination_channel_id' => $this->momo->id,
            'transaction_date' => now()->toISOString(),
        ])->assertUnprocessable()->assertJsonValidationErrors('destination_channel_id');
    }

    public function test_expense_accepts_null_destination_channel_from_frontend(): void
    {
        $this->postJson('/api/transactions', [
            'type' => 'depense',
            'amount' => '100',
            'fees' => '0',
            'channel_id' => $this->momo->id,
            'category_id' => $this->expense->id,
            'destination_channel_id' => null,
            'transaction_date' => now()->toISOString(),
        ])->assertCreated();
    }

    public function test_transfer_accepts_null_category_from_frontend(): void
    {
        $this->postJson('/api/transactions', [
            'type' => 'transfert',
            'amount' => '100',
            'fees' => '0',
            'channel_id' => $this->momo->id,
            'category_id' => null,
            'destination_channel_id' => $this->orange->id,
            'transaction_date' => now()->toISOString(),
        ])->assertCreated();
    }

    public function test_other_users_channel_returns_422(): void
    {
        $other = User::factory()->create();
        $otherChannel = Channel::factory()->for($other)->create();

        $this->postJson('/api/transactions', [
            'type' => 'revenu',
            'amount' => '100',
            'fees' => '0',
            'channel_id' => $otherChannel->id,
            'category_id' => $this->income->id,
            'transaction_date' => now()->toISOString(),
        ])->assertUnprocessable()->assertJsonValidationErrors('channel_id');
    }

    public function test_pending_or_failed_transaction_does_not_change_balance(): void
    {
        $pending = \App\Models\Transaction::factory()->create([
            'user_id' => $this->user->id,
            'channel_id' => $this->momo->id,
            'category_id' => $this->income->id,
            'type' => 'revenu',
            'amount' => '50000',
            'fees' => '0',
            'status' => 'en_attente',
        ]);
        $failed = \App\Models\Transaction::factory()->create([
            'user_id' => $this->user->id,
            'channel_id' => $this->momo->id,
            'category_id' => $this->income->id,
            'type' => 'revenu',
            'amount' => '50000',
            'fees' => '0',
            'status' => 'echouee',
        ]);

        $response = $this->getJson('/api/channels')->assertOk();
        $momo = collect($response->json('data'))->firstWhere('id', $this->momo->id);
        $this->assertSame('100000.00', $momo['balance']);
        $this->assertNotNull($pending->id);
        $this->assertNotNull($failed->id);
    }

    public function test_update_and_delete_recalculate_balances(): void
    {
        $created = $this->postJson('/api/transactions', [
            'type' => 'revenu',
            'amount' => '50000',
            'fees' => '0',
            'channel_id' => $this->momo->id,
            'category_id' => $this->income->id,
            'transaction_date' => now()->subMinute()->toISOString(),
        ])->assertCreated()->json('data');

        $this->putJson("/api/transactions/{$created['id']}", [
            'type' => 'revenu',
            'amount' => '60000',
            'fees' => '0',
            'channel_id' => $this->momo->id,
            'category_id' => $this->income->id,
            'transaction_date' => now()->subMinute()->toISOString(),
        ])->assertOk();

        $this->deleteJson("/api/transactions/{$created['id']}")->assertOk();
        $response = $this->getJson('/api/channels')->assertOk();
        $momo = collect($response->json('data'))->firstWhere('id', $this->momo->id);
        $this->assertSame('100000.00', $momo['balance']);
    }
}
