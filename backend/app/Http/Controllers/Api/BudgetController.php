<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBudgetRequest;
use App\Http\Requests\UpdateBudgetRequest;
use App\Http\Resources\BudgetResource;
use App\Models\Budget;
use App\Services\BudgetService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class BudgetController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $month = (int) ($request->integer('month') ?: now()->month);
        $year = (int) ($request->integer('year') ?: now()->year);
        $budgets = $request->user()->budgets()->with('category')
            ->where('period_month', $month)->where('period_year', $year)
            ->orderBy('category_id')->get();
        return BudgetResource::collection($budgets);
    }

    public function store(StoreBudgetRequest $request, BudgetService $service): JsonResponse
    {
        $budget = $request->user()->budgets()->create($request->validated());
        $service->recalculate($budget);
        return (new BudgetResource($budget->load('category')))->response()->setStatusCode(201);
    }

    public function update(UpdateBudgetRequest $request, int $id, BudgetService $service): BudgetResource
    {
        $budget = $request->user()->budgets()->findOrFail($id);
        $budget->update($request->validated());
        $service->recalculate($budget);
        return new BudgetResource($budget->fresh()->load('category'));
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $budget = $request->user()->budgets()->findOrFail($id);
        $budget->delete();
        return response()->json(['message' => 'Budget supprimé.']);
    }
}
