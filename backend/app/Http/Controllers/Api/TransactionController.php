<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTransactionRequest;
use App\Http\Requests\UpdateTransactionRequest;
use App\Http\Resources\TransactionResource;
use App\Models\Transaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use App\Services\BudgetService;

class TransactionController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = $request->user()->transactions()->with(['channel', 'destinationChannel', 'category']);
        if ($request->filled('date_from')) $query->whereDate('transaction_date', '>=', $request->date('date_from'));
        if ($request->filled('date_to')) $query->whereDate('transaction_date', '<=', $request->date('date_to'));
        if ($request->filled('type')) $query->where('type', $request->string('type'));
        if ($request->filled('channel_id')) $query->where('channel_id', $request->integer('channel_id'));
        if ($request->filled('category_id')) $query->where('category_id', $request->integer('category_id'));
        if ($request->filled('status')) $query->where('status', $request->string('status'));

        return TransactionResource::collection($query->latest('transaction_date')->paginate(15));
    }

    public function store(StoreTransactionRequest $request, BudgetService $budgetService): JsonResponse
    {
        $transaction = DB::transaction(function () use ($request, $budgetService) {
            $transaction = new Transaction([
                ...$request->validated(),
                'status' => 'confirmee',
                'verification_status' => 'en_attente',
                'fees' => $request->validated('fees', 0),
            ]);
            $transaction->forceFill([
                'user_id' => $request->user()->id,
                'reference' => 'TRX-' . Str::ulid(),
            ])->save();
            $transaction->statusHistories()->create([
                'old_status' => null,
                'new_status' => 'confirmee',
                'changed_at' => now(),
            ]);
            $budgetService->recalculateForTransaction($transaction);
            return $transaction;
        });

        return (new TransactionResource($transaction->load(['channel', 'destinationChannel', 'category', 'statusHistories'])))->response()->setStatusCode(201);
    }

    public function show(Request $request, int $id): TransactionResource
    {
        $transaction = $request->user()->transactions()->with(['channel', 'destinationChannel', 'category', 'statusHistories'])->findOrFail($id);
        return new TransactionResource($transaction);
    }

    public function update(UpdateTransactionRequest $request, int $id, BudgetService $budgetService): TransactionResource
    {
        $transaction = $request->user()->transactions()->findOrFail($id);
        $oldCategoryId = $transaction->category_id;
        $oldDate = $transaction->transaction_date?->copy();
        DB::transaction(function () use ($request, $transaction) {
            $transaction->update([
                ...$request->validated(),
                'fees' => $request->validated('fees', 0),
            ]);
        });
        $budgetService->recalculateForTransactionChange($transaction->fresh(), $oldCategoryId, $oldDate);
        return new TransactionResource($transaction->fresh()->load(['channel', 'destinationChannel', 'category', 'statusHistories']));
    }

    public function destroy(Request $request, int $id, BudgetService $budgetService): JsonResponse
    {
        $transaction = $request->user()->transactions()->findOrFail($id);
        $oldCategoryId = $transaction->category_id;
        $oldDate = $transaction->transaction_date?->copy();
        $transaction->delete();
        $budgetService->recalculateDeletedExpense($request->user()->id, $oldCategoryId, $oldDate);
        return response()->json(['message' => 'Transaction supprimée.']);
    }
}
