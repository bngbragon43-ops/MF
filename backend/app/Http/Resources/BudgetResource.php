<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BudgetResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'category_id' => $this->category_id,
            'category' => $this->whenLoaded('category', fn () => ['id' => $this->category->id, 'name' => $this->category->name, 'type' => $this->category->type]),
            'monthly_limit' => (string) $this->monthly_limit,
            'period_month' => $this->period_month,
            'period_year' => $this->period_year,
            'spent' => (string) $this->spent,
            'remaining' => (string) $this->remaining,
            'percentage' => (float) $this->percentage,
        ];
    }
}
