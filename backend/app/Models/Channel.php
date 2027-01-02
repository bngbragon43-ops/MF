<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Channel extends Model
{
    use HasFactory;

    protected $fillable = [
        'type',
        'label',
        'initial_balance',
        'is_active',
    ];

    protected $attributes = [
        'is_active' => true,
    ];

    protected function casts(): array
    {
        return [
            'initial_balance' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    public function incomingTransactions(): HasMany
    {
        return $this->hasMany(Transaction::class, 'destination_channel_id');
    }

    public function getBalanceAttribute(): string
    {
        if (!array_key_exists('confirmed_revenue_net_sum', $this->attributes)
            && !array_key_exists('confirmed_expense_sum', $this->attributes)
            && !array_key_exists('confirmed_transfer_out_sum', $this->attributes)
            && !array_key_exists('confirmed_transfer_in_sum', $this->attributes)) {
            return (string) $this->initial_balance;
        }

        $initial = $this->toCents((string) $this->initial_balance);
        $revenue = $this->toCents((string) ($this->attributes['confirmed_revenue_net_sum'] ?? '0'));
        $expense = $this->toCents((string) ($this->attributes['confirmed_expense_sum'] ?? '0'));
        $transferOut = $this->toCents((string) ($this->attributes['confirmed_transfer_out_sum'] ?? '0'));
        $transferIn = $this->toCents((string) ($this->attributes['confirmed_transfer_in_sum'] ?? '0'));
        $cents = $initial + $revenue - $expense - $transferOut + $transferIn;

        $sign = $cents < 0 ? '-' : '';
        $absolute = abs($cents);
        return $sign . sprintf('%d.%02d', intdiv($absolute, 100), $absolute % 100);
    }

    private function toCents(string $amount): int
    {
        $negative = str_starts_with($amount, '-');
        $amount = ltrim($amount, '-');
        [$whole, $fraction] = array_pad(explode('.', $amount, 2), 2, '00');
        $fraction = str_pad(substr($fraction, 0, 2), 2, '0');
        $cents = ((int) $whole * 100) + (int) $fraction;

        return $negative ? -$cents : $cents;
    }
}
