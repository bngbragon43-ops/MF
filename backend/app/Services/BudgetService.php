<?php

namespace App\Services;

use App\Models\Alert;
use App\Models\Budget;
use App\Models\Transaction;
use Carbon\Carbon;

class BudgetService
{
    public function recalculate(Budget $budget): void
    {
        $start = Carbon::create($budget->period_year, $budget->period_month, 1, 0, 0, 0, 'Africa/Douala')
            ->startOfMonth()->timezone('UTC');
        $end = Carbon::create($budget->period_year, $budget->period_month, 1, 0, 0, 0, 'Africa/Douala')
            ->endOfMonth()->timezone('UTC');
        $spent = Transaction::where('user_id', $budget->user_id)
            ->where('category_id', $budget->category_id)
            ->where('type', 'depense')
            ->where('status', 'confirmee')
            ->whereBetween('transaction_date', [$start, $end])
            ->get(['amount', 'fees'])
            ->sum(fn ($transaction) => (float) $transaction->amount + (float) $transaction->fees);

        $limit = (float) $budget->monthly_limit;
        $approach = $spent >= $limit * 0.8 && $spent <= $limit;
        $over = $spent > $limit;

        $this->syncAlert($budget, 'approche', $approach, 'Vous avez atteint 80 % de votre budget.');
        $this->syncAlert($budget, 'depassement', $over, 'Votre budget a été dépassé.');
    }

    public function recalculateForTransaction(Transaction $transaction): void
    {
        if ($transaction->type !== 'depense' || $transaction->status !== 'confirmee') return;
        $this->recalculateForExpense($transaction->user_id, $transaction->category_id, $transaction->transaction_date);
    }

    public function recalculateForTransactionChange(Transaction $transaction, ?int $oldCategoryId, ?Carbon $oldDate): void
    {
        $this->recalculateForExpense($transaction->user_id, $oldCategoryId, $oldDate);
        $this->recalculateForTransaction($transaction);
    }

    public function recalculateDeletedExpense(int $userId, ?int $categoryId, ?Carbon $date): void
    {
        $this->recalculateForExpense($userId, $categoryId, $date);
    }

    private function recalculateForExpense(int $userId, ?int $categoryId, ?Carbon $date): void
    {
        if (!$categoryId || !$date) return;
        $localDate = $date->copy()->timezone('Africa/Douala');
        $budgets = Budget::where('user_id', $userId)
            ->where('category_id', $categoryId)
            ->where('period_month', $localDate->month)
            ->where('period_year', $localDate->year)
            ->get();
        foreach ($budgets as $budget) $this->recalculate($budget);
    }

    private function syncAlert(Budget $budget, string $level, bool $shouldExist, string $message): void
    {
        if (!$shouldExist) {
            Alert::where('budget_id', $budget->id)->where('level', $level)->delete();
            return;
        }

        Alert::updateOrCreate(
            ['budget_id' => $budget->id, 'level' => $level],
            ['message' => $message, 'is_read' => false]
        );
    }
}
