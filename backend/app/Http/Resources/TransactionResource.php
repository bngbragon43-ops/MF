<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TransactionResource extends JsonResource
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
            'reference' => $this->reference,
            'type' => $this->type,
            'amount' => (string) $this->amount,
            'fees' => (string) $this->fees,
            'description' => $this->description,
            'status' => $this->status,
            'verification_status' => $this->verification_status,
            'external_reference' => $this->external_reference,
            'transaction_date' => $this->transaction_date,
            'channel' => $this->whenLoaded('channel', fn () => ['id' => $this->channel->id, 'label' => $this->channel->label]),
            'destination_channel' => $this->whenLoaded('destinationChannel', fn () => $this->destinationChannel ? ['id' => $this->destinationChannel->id, 'label' => $this->destinationChannel->label] : null),
            'category' => $this->whenLoaded('category', fn () => $this->category ? ['id' => $this->category->id, 'name' => $this->category->name, 'type' => $this->category->type] : null),
            'status_histories' => $this->whenLoaded('statusHistories', fn () => $this->statusHistories->map(fn ($history) => ['old_status' => $history->old_status, 'new_status' => $history->new_status, 'changed_at' => $history->changed_at])->all()),
        ];
    }
}
