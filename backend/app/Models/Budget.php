<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Carbon\Carbon;

class Budget extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_id',
        'monthly_limit',
        'period_month',
        'period_year',
    ];

    protected function casts(): array
    {
        return [
            'monthly_limit' => 'decimal:2',
            'period_month' => 'integer',
            'period_year' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function alerts(): HasMany
    {
        return $this->hasMany(Alert::class);
    }

    public function getSpentAttribute(): string
    {
        $start = Carbon::create($this->period_year, $this->period_month, 1, 0, 0, 0, 'Africa/Douala')
            ->startOfMonth()->timezone('UTC');
        $end = Carbon::create($this->period_year, $this->period_month, 1, 0, 0, 0, 'Africa/Douala')
            ->endOfMonth()->timezone('UTC');
        $sum = Transaction::where('user_id', $this->user_id)
            ->where('category_id', $this->category_id)
            ->where('type', 'depense')
            ->where('status', 'confirmee')
            ->whereBetween('transaction_date', [$start, $end])
            ->get(['amount', 'fees'])
            ->sum(fn ($transaction) => (float) $transaction->amount + (float) $transaction->fees);

        return number_format($sum, 2, '.', '');
    }

    public function getRemainingAttribute(): string
    {
        $remaining = (float) $this->monthly_limit - (float) $this->spent;
        return number_format($remaining, 2, '.', '');
    }

    public function getPercentageAttribute(): float
    {
        if ((float) $this->monthly_limit <= 0) return 0;
        return round(((float) $this->spent / (float) $this->monthly_limit) * 100, 2);
    }
}
