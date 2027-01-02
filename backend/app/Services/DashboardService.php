<?php

namespace App\Services;

use App\Models\Alert;
use App\Models\Budget;
use App\Models\Category;
use App\Models\Channel;
use App\Models\Transaction;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardService
{
    public function calculate(User $user, int $month, int $year): array
    {
        $start = Carbon::create($year, $month, 1, 0, 0, 0, 'Africa/Douala')
            ->startOfMonth()->timezone('UTC');
        $end = Carbon::create($year, $month, 1, 0, 0, 0, 'Africa/Douala')
            ->endOfMonth()->timezone('UTC');

        return [
            'balance' => $this->balance($user),
            'totals' => $this->totals($user, $start, $end),
            'by_channel' => $this->byChannel($user, $start, $end),
            'by_category' => $this->byCategory($user, $start, $end),
            'budgets' => $this->budgets($user, $month, $year),
            'alerts' => $this->alerts($user),
            'recent' => $this->recent($user),
        ];
    }

    private function balance(User $user): array
    {
        $channels = $user->channels()
            ->withSum(['transactions as confirmed_revenue_net_sum' => fn ($query) => $query->where('status', 'confirmee')->where('type', 'revenu')], DB::raw('(amount - fees)'))
            ->withSum(['transactions as confirmed_expense_sum' => fn ($query) => $query->where('status', 'confirmee')->where('type', 'depense')], DB::raw('(amount + fees)'))
            ->withSum(['transactions as confirmed_transfer_out_sum' => fn ($query) => $query->where('status', 'confirmee')->where('type', 'transfert')], DB::raw('(amount + fees)'))
            ->withSum(['incomingTransactions as confirmed_transfer_in_sum' => fn ($query) => $query->where('status', 'confirmee')->where('type', 'transfert')], 'amount')
            ->orderBy('created_at')
            ->get();

        $list = $channels->map(fn (Channel $channel) => [
            'id' => $channel->id,
            'label' => $channel->label,
            'type' => $channel->type,
            'balance' => (string) $channel->balance,
            'is_active' => (bool) $channel->is_active,
        ]);
        $global = $channels->sum(fn (Channel $channel) => (float) $channel->balance);

        return [
            'global' => number_format($global, 2, '.', ''),
            'channels' => $list,
        ];
    }

    private function totals(User $user, Carbon $start, Carbon $end): array
    {
        $base = Transaction::where('user_id', $user->id)
            ->where('status', 'confirmee')
            ->whereBetween('transaction_date', [$start, $end]);
        $income = (clone $base)->where('type', 'revenu')->sum('amount');
        $expense = (clone $base)->where('type', 'depense')->sum('amount');
        $fees = (clone $base)->whereIn('type', ['revenu', 'depense', 'transfert'])->sum('fees');
        $expenseWithFees = $expense + $fees;

        return [
            'income' => number_format((float) $income, 2, '.', ''),
            'expenses' => number_format((float) $expenseWithFees, 2, '.', ''),
            'fees' => number_format((float) $fees, 2, '.', ''),
        ];
    }

    private function byChannel(User $user, Carbon $start, Carbon $end): array
    {
        $channels = $user->channels()->get(['id', 'label']);
        $totalExpense = Transaction::where('user_id', $user->id)
            ->where('transactions.status', 'confirmee')
            ->where('transactions.type', 'depense')
            ->whereBetween('transaction_date', [$start, $end])
            ->sum(DB::raw('amount + fees'));

        $rows = Transaction::where('user_id', $user->id)
            ->where('status', 'confirmee')
            ->whereBetween('transaction_date', [$start, $end])
            ->groupBy('channel_id')
            ->selectRaw('channel_id, SUM(CASE WHEN type = "revenu" THEN amount ELSE 0 END) AS income, SUM(CASE WHEN type = "depense" THEN amount ELSE 0 END) AS expenses, SUM(fees) AS fees, COUNT(*) AS operations')
            ->get()
            ->keyBy('channel_id');

        $destinationRows = Transaction::where('user_id', $user->id)
            ->where('status', 'confirmee')
            ->where('type', 'transfert')
            ->whereNotNull('destination_channel_id')
            ->whereBetween('transaction_date', [$start, $end])
            ->groupBy('destination_channel_id')
            ->selectRaw('destination_channel_id, COUNT(*) AS operations')
            ->get()
            ->keyBy('destination_channel_id');

        $result = $channels->map(function (Channel $channel) use ($rows, $destinationRows, $totalExpense) {
            $row = $rows->get($channel->id);
            $destinationOperations = $destinationRows->get($channel->id)?->operations ?? 0;
            $operations = ($row?->operations ?? 0) + $destinationOperations;
            $expense = (float) ($row?->expenses ?? 0);
            $fees = (float) ($row?->fees ?? 0);
            return [
                'channel_id' => $channel->id,
                'label' => $channel->label,
                'income' => number_format((float) ($row?->income ?? 0), 2, '.', ''),
                'expenses' => number_format($expense, 2, '.', ''),
                'fees' => number_format($fees, 2, '.', ''),
                'share' => $totalExpense > 0 ? round(($expense / (float) $totalExpense) * 100, 2) : 0,
                'operations' => (int) $operations,
            ];
        });

        $mostUsed = $result->sortByDesc('operations')->first();
        return [
            'channels' => $result,
            'most_used' => $mostUsed && $mostUsed['operations'] > 0 ? $mostUsed['label'] : null,
        ];
    }

    private function byCategory(User $user, Carbon $start, Carbon $end): array
    {
        return Transaction::where('transactions.user_id', $user->id)
            ->where('transactions.status', 'confirmee')
            ->where('transactions.type', 'depense')
            ->whereBetween('transaction_date', [$start, $end])
            ->join('categories', 'categories.id', '=', 'transactions.category_id')
            ->groupBy('categories.id', 'categories.name')
            ->selectRaw('categories.id, categories.name, SUM(transactions.amount + transactions.fees) AS amount')
            ->orderByDesc('amount')
            ->get()
            ->map(fn ($row) => ['category_id' => $row->id, 'name' => $row->name, 'amount' => number_format((float) $row->amount, 2, '.', '')])
            ->all();
    }

    private function budgets(User $user, int $month, int $year): array
    {
        return $user->budgets()->with('category')
            ->where('period_month', $month)->where('period_year', $year)
            ->get()
            ->map(fn (Budget $budget) => [
                'id' => $budget->id,
                'category' => $budget->category->name,
                'monthly_limit' => (string) $budget->monthly_limit,
                'spent' => (string) $budget->spent,
                'remaining' => (string) $budget->remaining,
                'percentage' => (float) $budget->percentage,
            ])
            ->all();
    }

    private function alerts(User $user): array
    {
        return Alert::whereHas('budget', fn ($query) => $query->where('user_id', $user->id))
            ->where('is_read', false)
            ->latest()->get(['id', 'budget_id', 'level', 'message', 'created_at'])
            ->map(fn (Alert $alert) => ['id' => $alert->id, 'budget_id' => $alert->budget_id, 'level' => $alert->level, 'message' => $alert->message, 'created_at' => $alert->created_at])
            ->all();
    }

    private function recent(User $user): array
    {
        return $user->transactions()->with(['channel', 'destinationChannel', 'category'])
            ->latest('transaction_date')->limit(5)->get()
            ->map(fn (Transaction $transaction) => [
                'id' => $transaction->id,
                'reference' => $transaction->reference,
                'type' => $transaction->type,
                'amount' => (string) $transaction->amount,
                'fees' => (string) $transaction->fees,
                'status' => $transaction->status,
                'transaction_date' => $transaction->transaction_date,
                'channel' => $transaction->channel?->label,
                'destination_channel' => $transaction->destinationChannel?->label,
                'category' => $transaction->category?->name,
            ])
            ->all();
    }
}
