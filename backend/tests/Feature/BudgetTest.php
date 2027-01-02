<?php

namespace Tests\Feature;

use App\Models\Budget;
use App\Models\Category;
use App\Models\Channel;
use App\Models\Role;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BudgetTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Channel $channel;
    private Category $expense;
    private Category $income;

    protected function setUp(): void
    {
        parent::setUp();
        Role::create(['nom' => 'utilisateur']);
        Role::create(['nom' => 'administrateur']);
        $this->user = User::factory()->create();
        $this->channel = Channel::factory()->for($this->user)->create();
        $this->expense = Category::factory()->create([
            'user_id' => null,
            'name' => 'Alimentation',
            'type' => 'depense',
            'is_default' => true,
        ]);
        $this->income = Category::factory()->create([
            'user_id' => null,
            'name' => 'Salaire',
            'type' => 'revenu',
            'is_default' => true,
        ]);
        Sanctum::actingAs($this->user);
    }

    private function createExpense(string $amount, string $fees = '0', ?string $date = null): Transaction
    {
        return Transaction::factory()->create([
            'user_id' => $this->user->id,
            'channel_id' => $this->channel->id,
            'category_id' => $this->expense->id,
            'type' => 'depense',
            'amount' => $amount,
            'fees' => $fees,
            'status' => 'confirmee',
            'transaction_date' => $date ?? '2027-01-10 12:00:00',
        ]);
    }

    public function test_budget_alerts_follow_spent_thresholds(): void
    {
        $budget = Budget::factory()->create([
            'user_id' => $this->user->id,
            'category_id' => $this->expense->id,
            'monthly_limit' => '50000.00',
            'period_month' => 1,
            'period_year' => 2027,
        ]);
        $service = app(\App\Services\BudgetService::class);

        $this->createExpense('30000');
        $service->recalculate($budget);
        $this->assertSame(0, $budget->alerts()->count());

        $this->createExpense('10000');
        $service->recalculate($budget);
        $this->assertSame('40000.00', $budget->spent);
        $this->assertSame(1, $budget->alerts()->where('level', 'approche')->count());

        $this->createExpense('10000');
        $service->recalculate($budget);
        $this->assertSame(1, $budget->alerts()->where('level', 'approche')->count());
        $this->assertSame(0, $budget->alerts()->where('level', 'depassement')->count());

        $this->createExpense('2000');
        $service->recalculate($budget);
        $this->assertSame(1, $budget->alerts()->where('level', 'depassement')->count());
    }

    public function test_deleting_expense_removes_alerts(): void
    {
        $budget = Budget::factory()->create([
            'user_id' => $this->user->id,
            'category_id' => $this->expense->id,
            'monthly_limit' => '50000.00',
            'period_month' => 1,
            'period_year' => 2027,
        ]);
        $expense = $this->createExpense('30000');
        $service = app(\App\Services\BudgetService::class);
        $service->recalculate($budget);
        $expense->delete();
        $service->recalculateDeletedExpense($this->user->id, $this->expense->id, $expense->transaction_date);
        $this->assertSame(0, $budget->alerts()->count());
    }

    public function test_duplicate_budget_is_rejected(): void
    {
        Budget::factory()->create([
            'user_id' => $this->user->id,
            'category_id' => $this->expense->id,
            'period_month' => 1,
            'period_year' => 2027,
        ]);

        $this->postJson('/api/budgets', [
            'category_id' => $this->expense->id,
            'monthly_limit' => '50000',
            'period_month' => 1,
            'period_year' => 2027,
        ])->assertUnprocessable()->assertJsonValidationErrors('category_id');
    }

    public function test_income_category_is_rejected(): void
    {
        $this->postJson('/api/budgets', [
            'category_id' => $this->income->id,
            'monthly_limit' => '50000',
            'period_month' => 1,
            'period_year' => 2027,
        ])->assertUnprocessable()->assertJsonValidationErrors('category_id');
    }

    public function test_other_month_and_transfer_do_not_count(): void
    {
        $budget = Budget::factory()->create([
            'user_id' => $this->user->id,
            'category_id' => $this->expense->id,
            'monthly_limit' => '50000',
            'period_month' => 1,
            'period_year' => 2027,
        ]);
        $this->createExpense('30000', '0', '2027-02-10 12:00:00');
        Transaction::factory()->create([
            'user_id' => $this->user->id,
            'channel_id' => $this->channel->id,
            'destination_channel_id' => Channel::factory()->for($this->user)->create()->id,
            'category_id' => null,
            'type' => 'transfert',
            'amount' => '30000',
            'fees' => '0',
            'status' => 'confirmee',
            'transaction_date' => '2027-01-10 12:00:00',
        ]);
        app(\App\Services\BudgetService::class)->recalculate($budget);
        $this->assertSame('0.00', $budget->spent);
    }

    public function test_other_users_budget_returns_not_found(): void
    {
        $other = User::factory()->create();
        $budget = Budget::factory()->create([
            'user_id' => $other->id,
            'category_id' => $this->expense->id,
            'period_month' => 1,
            'period_year' => 2027,
        ]);
        $this->putJson("/api/budgets/{$budget->id}", [
            'monthly_limit' => '60000',
        ])->assertNotFound();
    }
}
