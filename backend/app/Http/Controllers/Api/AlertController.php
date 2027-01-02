<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\AlertResource;
use App\Models\Alert;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AlertController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $alerts = Alert::whereHas('budget', fn ($query) => $query->where('user_id', $request->user()->id))
            ->latest()->get();
        return AlertResource::collection($alerts);
    }

    public function read(Request $request, int $id): AlertResource
    {
        $alert = Alert::whereHas('budget', fn ($query) => $query->where('user_id', $request->user()->id))->findOrFail($id);
        $alert->update(['is_read' => true]);
        return new AlertResource($alert->fresh());
    }
}
