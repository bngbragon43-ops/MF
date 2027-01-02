<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreChannelRequest;
use App\Http\Requests\UpdateChannelRequest;
use App\Http\Resources\ChannelResource;
use App\Models\Channel;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class ChannelController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $channels = $request->user()->channels()
            ->withSum(['transactions as confirmed_revenue_net_sum' => function ($query) {
                $query->where('status', 'confirmee')->where('type', 'revenu');
            }], DB::raw('(amount - fees)'))
            ->withSum(['transactions as confirmed_expense_sum' => function ($query) {
                $query->where('status', 'confirmee')->where('type', 'depense');
            }], DB::raw('(amount + fees)'))
            ->withSum(['transactions as confirmed_transfer_out_sum' => function ($query) {
                $query->where('status', 'confirmee')->where('type', 'transfert');
            }], DB::raw('(amount + fees)'))
            ->withSum(['incomingTransactions as confirmed_transfer_in_sum' => function ($query) {
                $query->where('status', 'confirmee')->where('type', 'transfert');
            }], 'amount')
            ->orderBy('created_at')
            ->get();

        return ChannelResource::collection($channels)->additional([
            'meta' => [
                'global_balance' => $this->globalBalance($channels),
            ],
        ]);
    }

    public function store(StoreChannelRequest $request): JsonResponse
    {
        $channel = $request->user()->channels()->create($request->validated());

        return (new ChannelResource($channel))->response()->setStatusCode(201);
    }

    public function show(Request $request, int $id): ChannelResource
    {
        $channel = $request->user()->channels()->findOrFail($id);

        return new ChannelResource($channel);
    }

    public function update(UpdateChannelRequest $request, int $id): ChannelResource
    {
        $channel = $request->user()->channels()->findOrFail($id);
        $channel->update($request->validated());

        return new ChannelResource($channel->fresh());
    }

    public function status(Request $request, int $id): ChannelResource
    {
        $validated = $request->validate([
            'is_active' => ['required', 'boolean'],
        ], [
            'is_active.required' => 'Le statut du canal est obligatoire.',
            'is_active.boolean' => 'Le statut doit être actif ou désactivé.',
        ]);

        $channel = $request->user()->channels()->findOrFail($id);
        $channel->update($validated);

        return new ChannelResource($channel->fresh());
    }

    private function globalBalance(Collection $channels): string
    {
        $cents = 0;
        foreach ($channels as $channel) {
            $cents += $this->toCents((string) $channel->balance);
        }

        $whole = intdiv($cents, 100);
        $fraction = $cents % 100;

        return sprintf('%d.%02d', $whole, $fraction);
    }

    private function toCents(string $amount): int
    {
        [$whole, $fraction] = array_pad(explode('.', $amount, 2), 2, '00');
        $fraction = str_pad(substr($fraction, 0, 2), 2, '0');

        return ((int) $whole * 100) + (int) $fraction;
    }
}
