<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AdminCategoryRequest;
use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Models\Transaction;
use App\Models\Budget;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CategoryController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Category::query()->visibleTo($request->user());
        if ($request->filled('type')) {
            $query->where('type', $request->string('type'));
        }

        return CategoryResource::collection($query->orderBy('is_default', 'desc')->orderBy('name')->get());
    }

    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $category = $request->user()->categories()->create($request->validated());

        return (new CategoryResource($category))->response()->setStatusCode(201);
    }

    public function update(UpdateCategoryRequest $request, int $id): CategoryResource
    {
        $category = Category::findOrFail($id);
        $this->authorizePersonal($request, $category);
        $category->update($request->validated());

        return new CategoryResource($category->fresh());
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $category = Category::findOrFail($id);
        $this->authorizePersonal($request, $category);
        if (Transaction::withTrashed()->where('category_id', $category->id)->exists()) {
            return response()->json([
                'message' => 'Cette catégorie est utilisée par une transaction et ne peut pas être supprimée.',
            ], 422);
        }
        if (Budget::where('category_id', $category->id)->exists()) {
            return response()->json([
                'message' => 'Cette catégorie est utilisée par un budget et ne peut pas être supprimée.',
            ], 422);
        }
        $category->delete();

        return response()->json([
            'message' => 'Catégorie supprimée.',
        ]);
    }

    public function adminStore(AdminCategoryRequest $request): JsonResponse
    {
        $category = new Category($request->validated());
        $category->user_id = null;
        $category->is_default = true;
        $category->save();

        return (new CategoryResource($category))->response()->setStatusCode(201);
    }

    public function adminUpdate(AdminCategoryRequest $request, int $id): CategoryResource
    {
        $category = Category::whereNull('user_id')->where('is_default', true)->findOrFail($id);
        $category->update($request->validated());

        return new CategoryResource($category->fresh());
    }

    public function adminDestroy(Request $request, int $id): JsonResponse
    {
        $category = Category::whereNull('user_id')->where('is_default', true)->findOrFail($id);
        if (Transaction::withTrashed()->where('category_id', $category->id)->exists()) {
            return response()->json([
                'message' => 'Cette catégorie est utilisée par une transaction et ne peut pas être supprimée.',
            ], 422);
        }
        if (Budget::where('category_id', $category->id)->exists()) {
            return response()->json([
                'message' => 'Cette catégorie est utilisée par un budget et ne peut pas être supprimée.',
            ], 422);
        }
        $category->delete();

        return response()->json([
            'message' => 'Catégorie par défaut supprimée.',
        ]);
    }

    private function authorizePersonal(Request $request, Category $category): void
    {
        if ($category->user_id === null) {
            abort(403, 'Les catégories par défaut ne peuvent pas être modifiées.');
        }
        if ($category->user_id !== $request->user()->id) {
            abort(404);
        }
    }
}
